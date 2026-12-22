# AGENTS.md

This repository is a skill for making 16:9 money-story films in a paper-puppet style (three.js + Canvas 2D, puppeteer frame
capture, no framework).

Before doing anything, read `SKILL.md` and follow it step by step. It holds the workflow, the file contracts and the known
pitfalls. Then read `STIL_KITABI.md`, the style book: every rule there comes with its measured number (`olcumler/README.md`).

- Start a new story by copying `stories/_sablon/` to `stories/<name>/`.
- Borrow sets, puppets and motion from the sample film `stories/laleden-yapay-zekaya/`. Its finished video is
  `ornek/laleden-yapay-zekaya.mp4`.
- The user gives the topic, and maybe the text. Check every number, date and quote against sources before writing. The user
  brings the voice lines later.
- Setup:
  - `cd engine && npm install`
  - `pip install -r requirements.txt`
  - ffmpeg with the `rubberband` filter
  - Google Chrome, or set `CHROME_PATH`
- Never draw the reference channel's characters, maps, chart designs, green chip glow, name or slogan (`STIL_KITABI.md`,
  "Asla alma"). The stills in `referans-kareler/` are for looking at, never for tracing or for an image generator.
- Look at your frames (in `engine/`: `node render.mjs <name> --stills=...`) before you call a shot done.
- Reply to the user in their language (usually Turkish).
