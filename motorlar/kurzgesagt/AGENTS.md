# AGENTS.md

This repository is a skill for making 16:9 explainer films in the flat-vector style (plain Canvas 2D + puppeteer frame capture, no framework).

Before doing anything, read `SKILL.md` and follow it step by step. It holds the whole workflow, the rules and the known pitfalls.
Then read `STIL_KITABI.md` and the reports in `analiz/` (above all `analiz/gorsel.md` for the picture and `analiz/script.md` for the hook).

- The sample story is `stories/durmuyorsun/` (finished video: `ornek/durmuyorsun.mp4`). Copy it to start a new story.
- New stories go in `stories/<name>/`. The user gives the topic and the text, or asks you to write the text; later they bring the voice lines.
- Setup: `cd engine && npm install`, `pip install -r requirements.txt`, ffmpeg and Google Chrome (or set `CHROME_PATH`).
- Never draw the reference channel's characters (birds, ducks) or its logo; build your own figures with `engine/src/figure.js`.
- Reply to the user in their language (usually Turkish).
