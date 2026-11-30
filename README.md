# easytesting

Private IELTS Academic **Listening** and **Reading** practice site. React (JavaScript) front end, Express (Node.js) back end, local SQLite database. Footer: **Created by Easywalker**.

## Run on Windows

Requirements: **Node.js 22.13 or newer** (it uses Node's built-in SQLite).

```powershell
npm install
npm run dev
```

Open the **Local** address Vite prints (normally http://localhost:5173). The API listens on http://localhost:4000. On first start the database `server/data/easytesting.sqlite` is created with the starter exams. No database server or `.env` file is required.

## Passwords

| What | Value |
|---|---|
| Candidate website password | `1234` |
| Administrator page | `/admin/login` |
| Administrator username / password | `admin` / `admin123` |

Change all of them in **Admin → Website settings** before sharing the site. Administrator sign-in is separate from candidate access.

## The exam screens

- **Listening** — four original parts, 40 questions, about **25 minutes of recordings**, 40-minute test window. All ten questions of a part are on one page (notes forms with blanks in the text, multiple choice, matching). Part tabs, question numbers and previous/next are in a fixed bottom bar; answered numbers are shaded. *Submit Answers* (*Finish* in practice) appears only once all 40 questions are answered; when time runs out in a mock, answers are submitted automatically.
  - **Mock**: press *Start test* (the timer starts then). Each recording plays once; there is no pause, replay or seeking, and the next part starts automatically with the exam-style announcements, chimes and preview/check pauses. Answer keys and explanations are not sent to the browser.
  - **Practice**: *Play / Pause / Stop*, back and forward 10 seconds, replay, seek, speed control, transcript, *Check answers* with explanations.
  - Each part gives **20 seconds** (Part 4: 30 seconds) to read the questions, and **15 seconds** to check answers when the part ends.
- **Crossing answers out** — every multiple-choice option, True/False/Not Given and Yes/No/Not Given choice, and every box of options for matching questions has a small check box. Tick it to cross the answer out (and tick it again to bring it back). Crossed-out answers are remembered with the attempt.
- **Exam colours and highlighting** — four screen colour themes (White, Cream, Dark, High contrast) are chosen with the coloured dots in the exam header and remembered. In both Listening and Reading you can select text (instructions, notes, questions, passage) to highlight it in four colours; click a highlight to change or remove it. Highlights are saved with the attempt.
- **Reading** — three original Academic passages, 40 questions, 60-minute mock. Passage 1: True/False/Not Given and gap filling. Passage 2: matching headings and Yes/No/Not Given. Passage 3: note completion, short answers and multiple choice. Passage on the left, questions on the right (tabs on phones). **Select text** to highlight it in four colours (or Alt+1…4); click a highlight to change its colour or remove it; *Clear highlights* removes a passage's highlights. Highlights and private notes are saved to the attempt and survive a reload.
- Time up: answers entered so far are saved and marked automatically; blank answers are incorrect. Attempts whose browser was closed are marked by the server after the time has expired.
- Band scores are **practice estimates**, not official IELTS results.
- While a timed exam is open the website menu and footer are hidden.

## Sessions and errors

Sessions are stored in SQLite, so they survive a server restart. If a candidate's session has ended they are returned to the password page with a clear message and come back to where they were. A running exam uses its own attempt key, so it keeps working even if the site session ends. If the API is not running, the site shows step-by-step start instructions.

## Audio (voices)

The shipped recordings in `server/audio/` were generated with the **Kokoro** neural voice model (Apache-2.0) through **sherpa-onnx**. Every speaker is a different real voice model (British and American, male and female) — nothing is a pitch-shifted copy. Scripts live in `server/src/content/listening-part*.js` (`SPEAKER: line`, `[[pause:N]]`, `[[chime]]`, and `{shown|spoken}` for different transcript/audio wording).

**After updating the scripts you must regenerate the audio** (`npm run audio`). The server prints a warning at start-up when the recordings no longer match the scripts.

To regenerate after editing a script (needs Python 3.9+ and ~320 MB for the model on first run):

```powershell
npm run audio          # or: .\scripts\generate-audio.ps1
```

Install **ffmpeg** (`winget install Gyan.FFmpeg`) so MP3 files are written; otherwise large WAV files are produced. Optional quality check: `python scripts/check_pronunciation.py --whisper-dir <sherpa-onnx whisper base.en folder>` transcribes the audio and lists words the recogniser could not recover.

**Limitations.** These are very good synthetic voices, not human actors: intonation is natural but not identical to a live recording, and unusual names may need a `{Name|spelling}` hint. To use human or other recordings, open **Admin → Listening exam → part** and upload an audio file; uploads are stored in `server/uploads/` and are never overwritten by the generator.

## Data safety and upgrading

Keep `server/data/easytesting.sqlite` and `server/uploads/` — they hold candidates, settings, edits and uploaded audio. Unzipping a new version over the old folder does not delete them. On start, an old database is upgraded in place: unedited starter content is refreshed; if you edited a Listening question/script or uploaded your own recording, that exam is left exactly as it is and the new starter Listening test is added beside it.

## Troubleshooting

- **"The easytesting server is not running"** — run `npm run dev` from the folder that contains `package.json` and wait for `easytesting API listening`.
- **Port in use** — close the other program, or set `PORT` for the API and use the address Vite prints.
- **No sound / "Press to continue the recording"** — the browser blocked autoplay; press the button. Check the volume slider and system output.
- **Forgot the admin password** — there is no recovery page. Back up `server/data/`, then (only if you accept losing records) delete `server/data/easytesting.sqlite` so it is recreated with the default passwords above.
- **`node:sqlite` errors** — update Node.js to 22.13 or newer.
