#!/usr/bin/env python3
"""
Generate the easytesting Listening recordings with a neural text-to-speech model (Kokoro, via sherpa-onnx).

Each speaker in the script gets a distinct, real voice model (British and American, male and female) — no pitch-shifted
copies. The generator adds exam-style announcements, soft chimes, natural pauses, level matching and a trace of room tone.

Usage:  python scripts/generate_audio.py [--model-dir DIR] [--out DIR] [--parts 1 2 3 4] [--wav]
Needs:  pip install sherpa-onnx==1.12.40 numpy soundfile      (scripts/generate-audio.ps1 does this for you on Windows)
"""
import argparse, hashlib, json, os, random, re, shutil, subprocess, sys, tempfile
import numpy as np
import soundfile as sf

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SR = 24000
VOICE_IDS = {  # Kokoro English v0.19 speakers
    'af': 0, 'af_bella': 1, 'af_nicole': 2, 'af_sarah': 3, 'af_sky': 4,
    'am_adam': 5, 'am_michael': 6, 'bf_emma': 7, 'bf_isabella': 8, 'bm_george': 9, 'bm_lewis': 10,
}
# Speaking rate per role (1.0 = model default). Slightly slower than default sounds closer to exam recordings.
# Warm, friendly delivery: a touch slower for the announcer so it sounds calm and welcoming.
SPEED = {'ANNOUNCER': 0.94, 'PRIYA': 0.95, 'TOM': 0.96, 'GRACE': 0.94, 'TUTOR': 0.94, 'AMINA': 0.97, 'JACK': 0.98, 'LECTURER': 0.93}
DEFAULT_SPEED = 0.96


def load_scripts():
    tmp = os.path.join(tempfile.gettempdir(), 'easytesting-scripts.json')
    subprocess.run(['node', os.path.join(ROOT, 'scripts', 'export-listening-scripts.mjs'), tmp], check=True)
    with open(tmp, encoding='utf-8') as f:
        return json.load(f)['parts']


def spoken_text(text):
    text = re.sub(r'\{[^|}]*\|([^}]*)\}', r'\1', text)                      # {shown|spoken}
    text = re.sub(r'\b([A-Z])((?:-[A-Z])+)\b', lambda m: ', '.join(m.group(0).split('-')) + ',', text)  # W-H-I-T -> W, H, I, T,
    text = re.sub(r',(?=[.?!,])', '', text)                                   # no comma before punctuation
    text = re.sub(r'\bHmm+\b[.,]?', 'Well,', text)                            # the model cannot say "hmm"
    text = re.sub(r'\bDr\b\.?', 'Doctor', text)
    text = re.sub(r'easytesting', 'easy testing', text, flags=re.I)         # brand name
    text = re.sub(r'\bIELTS\b', 'I E L T S', text)                            # said letter by letter, as announcers do
    text = text.replace('£', ' pounds ').replace('&', ' and ')
    text = re.sub(r'\s+', ' ', text).strip()
    return text


def split_sentences(text):
    parts = re.split(r'(?<=[.!?])\s+', text)
    out = []
    for p in parts:
        while len(p) > 230:  # keep model inputs short and stable
            cut = p.rfind(', ', 0, 230)
            cut = cut if cut > 60 else 230
            out.append(p[:cut + 1].strip())
            p = p[cut + 1:].strip()
        if p:
            out.append(p)
    return out


def silence(seconds):
    return np.zeros(int(SR * seconds), dtype=np.float32)


def chime():
    """A soft two-note tone, like the signal between sections of a real recording."""
    out = []
    for freq, dur in ((660.0, 0.28), (880.0, 0.55)):
        t = np.arange(int(SR * dur)) / SR
        env = np.exp(-4.2 * t) * np.minimum(1.0, t * 80)
        tone = np.sin(2 * np.pi * freq * t) + 0.25 * np.sin(2 * np.pi * freq * 2 * t)
        out.append((tone * env * 0.16).astype(np.float32))
    return np.concatenate([silence(0.25)] + out + [silence(0.7)])


def level(audio, target_rms=0.085):
    if not len(audio):
        return audio
    rms = float(np.sqrt(np.mean(audio ** 2))) or 1e-6
    audio = audio * min(target_rms / rms, 4.0)
    return np.clip(audio, -0.97, 0.97).astype(np.float32)


def fade(audio, ms=12):
    n = min(int(SR * ms / 1000), len(audio) // 2)
    if n:
        ramp = np.linspace(0, 1, n, dtype=np.float32)
        audio[:n] *= ramp
        audio[-n:] *= ramp[::-1]
    return audio


def room_tone(n, seed):
    """Very quiet band-limited noise so silences between lines feel like a real room, not digital zero."""
    rng = np.random.default_rng(seed)
    noise = rng.standard_normal(n).astype(np.float32)
    kernel = np.ones(24, dtype=np.float32) / 24
    noise = np.convolve(noise, kernel, mode='same')
    return noise * 0.0035


def build_tts(model_dir):
    import sherpa_onnx
    d = os.path.abspath(model_dir) + os.sep
    for name in ('model.onnx', 'voices.bin', 'tokens.txt', 'espeak-ng-data'):
        if not os.path.exists(d + name):
            sys.exit(f"Voice model file missing: {d + name}\nRun scripts/generate-audio.ps1 (Windows) or see README → Audio.")
    kokoro = sherpa_onnx.OfflineTtsKokoroModelConfig(model=d + 'model.onnx', voices=d + 'voices.bin', tokens=d + 'tokens.txt',
                                                      data_dir=d + 'espeak-ng-data', lang='en-us')
    cfg = sherpa_onnx.OfflineTtsConfig(model=sherpa_onnx.OfflineTtsModelConfig(kokoro=kokoro, num_threads=max(1, (os.cpu_count() or 2) - 1), provider='cpu'))
    return sherpa_onnx.OfflineTts(cfg)


def synth(tts, cache_dir, voice, speed, text):
    key = hashlib.sha1(f'{voice}|{speed:.3f}|{text}'.encode()).hexdigest()
    path = os.path.join(cache_dir, key + '.npy')
    if os.path.exists(path):
        return np.load(path)
    result = tts.generate(text, sid=VOICE_IDS[voice], speed=speed)
    audio = np.asarray(result.samples, dtype=np.float32)
    if result.sample_rate != SR:
        raise RuntimeError('Unexpected sample rate %s' % result.sample_rate)
    if not len(audio):
        raise RuntimeError(f'The voice model could not read this line: {text!r}')
    np.save(path, audio)
    return audio


def render_part(tts, cache_dir, part, index):
    rng = random.Random(1000 + index)
    voices = part['voices']
    pieces, last_speaker = [], None
    for raw in part['script'].splitlines():
        line = raw.strip()
        if not line:
            continue
        m = re.fullmatch(r'\[\[pause:(\d+)\]\]', line)
        if m:
            pieces.append(silence(int(m.group(1))))
            last_speaker = None
            continue
        if line == '[[chime]]':
            pieces.append(chime())
            last_speaker = None
            continue
        sm = re.match(r'^([A-Z]+):\s*(.*)$', line)
        if not sm:
            raise ValueError(f'Line has no speaker: {line!r}')
        speaker, body = sm.group(1), sm.group(2)
        chime_first = body.startswith('[[chime]]')
        body = body.replace('[[chime]]', '').strip()
        if chime_first:
            pieces.append(chime())
            last_speaker = None
        voice = voices[speaker]
        base = SPEED.get(speaker, DEFAULT_SPEED)
        if last_speaker is not None:  # natural turn-taking gap
            pieces.append(silence(rng.uniform(0.38, 0.72) if speaker != last_speaker else rng.uniform(0.5, 0.8)))
        for sentence in split_sentences(spoken_text(body)):
            speed = base * rng.uniform(0.975, 1.03)
            clip = fade(level(synth(tts, cache_dir, voice, round(speed, 3), sentence)))
            pieces.append(clip)
            pieces.append(silence(rng.uniform(0.14, 0.28)))
        last_speaker = speaker
        print(f'  part {index + 1}: {speaker:<9} {sum(len(p) for p in pieces) / SR / 60:5.1f} min', flush=True)
    audio = np.concatenate(pieces)
    audio = audio + room_tone(len(audio), 7 + index)
    peak = float(np.max(np.abs(audio))) or 1.0
    return (audio / peak * 0.89).astype(np.float32)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--model-dir', default=os.path.join(ROOT, 'tools', 'voices', 'kokoro-en-v0_19'))
    ap.add_argument('--out', default=os.path.join(ROOT, 'server', 'audio'))
    ap.add_argument('--parts', type=int, nargs='*', default=[1, 2, 3, 4])
    ap.add_argument('--wav', action='store_true', help='keep WAV instead of encoding MP3')
    ap.add_argument('--bitrate', default='64k')
    args = ap.parse_args()
    os.makedirs(args.out, exist_ok=True)
    cache_dir = os.path.join(ROOT, 'tools', '.tts-cache')
    os.makedirs(cache_dir, exist_ok=True)
    parts = load_scripts()
    tts = build_tts(args.model_dir)
    ffmpeg = None if args.wav else shutil.which('ffmpeg')
    total = 0.0
    for n in args.parts:
        audio = render_part(tts, cache_dir, parts[n - 1], n - 1)
        minutes = len(audio) / SR / 60
        total += minutes
        base = os.path.join(args.out, f'listening-part-{n:02d}')
        sf.write(base + '.wav', audio, SR, subtype='PCM_16')
        if ffmpeg:
            subprocess.run([ffmpeg, '-y', '-loglevel', 'error', '-i', base + '.wav', '-ac', '1', '-codec:a', 'libmp3lame', '-b:a', args.bitrate, base + '.mp3'], check=True)
            os.remove(base + '.wav')
            print(f'Created {os.path.basename(base)}.mp3  ({minutes:.2f} min)', flush=True)
        else:
            print(f'Created {os.path.basename(base)}.wav  ({minutes:.2f} min) — install ffmpeg to get smaller MP3 files', flush=True)
    # Remember which script each recording was made from, so the server can warn when audio is out of date.
    manifest_path = os.path.join(args.out, 'audio-manifest.json')
    try:
        with open(manifest_path, encoding='utf-8') as f:
            manifest = json.load(f)
    except (OSError, ValueError):
        manifest = {}
    for n in args.parts:
        manifest[str(n)] = hashlib.sha256(parts[n - 1]['script'].encode('utf-8')).hexdigest()[:16]
    with open(manifest_path, 'w', encoding='utf-8') as f:
        json.dump(manifest, f, indent=1)
    print(f'Total this run: {total:.2f} minutes')


if __name__ == '__main__':
    main()
