#!/usr/bin/env python3
"""
Optional quality check: transcribe each generated recording with an offline Whisper model and compare it with the script.
Words the recogniser cannot recover usually point to a mispronounced word. Prints a word-error rate and the differences.

  python scripts/check_pronunciation.py --whisper-dir path/to/sherpa-onnx-whisper-base.en [--parts 1 2 3 4]
  (model: https://github.com/k2-fsa/sherpa-onnx/releases/tag/asr-models  ->  sherpa-onnx-whisper-base.en.tar.bz2)
"""
import argparse, difflib, os, re, subprocess, sys, tempfile
import numpy as np, soundfile as sf
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import generate_audio as g

NUM = {str(i): w for i, w in enumerate('zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen twenty'.split())}

def words(text):
    text = text.lower().replace('£', ' pounds ').replace('-', ' ')
    text = re.sub(r'(\d+)(st|nd|rd|th)\b', r'\1', text)
    text = re.sub(r'[^a-z0-9 ]', ' ', text)
    out = []
    for w in text.split():
        out.append(NUM.get(w, w))
    return out

def script_words(script):
    lines = []
    for raw in script.splitlines():
        line = raw.strip()
        if not line or re.fullmatch(r'\[\[(pause:\d+|chime)\]\]', line):
            continue
        body = re.sub(r'^[A-Z]+:\s*', '', line).replace('[[chime]]', '')
        lines.append(g.spoken_text(body))
    return words(' '.join(lines))

def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--whisper-dir', required=True)
    ap.add_argument('--audio', default=os.path.join(g.ROOT, 'server', 'audio'))
    ap.add_argument('--parts', type=int, nargs='*', default=[1, 2, 3, 4])
    args = ap.parse_args()
    import sherpa_onnx
    d = os.path.abspath(args.whisper_dir) + os.sep
    rec = sherpa_onnx.OfflineRecognizer.from_whisper(encoder=d + 'base.en-encoder.int8.onnx', decoder=d + 'base.en-decoder.int8.onnx', tokens=d + 'base.en-tokens.txt', num_threads=2, language='en', task='transcribe')
    parts = g.load_scripts()
    for n in args.parts:
        wav = os.path.join(tempfile.gettempdir(), f'check-{n}.wav')
        subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', os.path.join(args.audio, f'listening-part-{n:02d}.mp3'), '-ar', '16000', '-ac', '1', wav], check=True)
        x, sr = sf.read(wav, dtype='float32')
        heard, step = [], 20 * sr
        for i in range(0, len(x), step):
            chunk = x[i:i + step]
            if np.max(np.abs(chunk)) < 0.02:  # silence between sections
                continue
            s = rec.create_stream(); s.accept_waveform(sr, chunk); rec.decode_stream(s); heard.append(s.result.text)
        ref, hyp = script_words(parts[n - 1]['script']), words(' '.join(heard))
        sm = difflib.SequenceMatcher(None, ref, hyp, autojunk=False)
        errors = sum(max(i2 - i1, j2 - j1) for tag, i1, i2, j1, j2 in sm.get_opcodes() if tag != 'equal')
        print(f'\nPart {n}: {len(ref)} script words, estimated word error rate {errors / len(ref) * 100:.1f}%')
        for tag, i1, i2, j1, j2 in sm.get_opcodes():
            if tag != 'equal':
                print(f'   expected: {" ".join(ref[max(0, i1 - 3):i2 + 2])!r:60} heard: {" ".join(hyp[max(0, j1 - 3):j2 + 2])!r}')

if __name__ == '__main__':
    main()
