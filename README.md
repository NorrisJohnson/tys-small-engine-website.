# Ty's Small Engine Repair

Flask business website with a browser-based small engine diagnosis game.

## Render settings
- Runtime: Python 3
- Build command: `pip install -r requirements.txt`
- Start command: `gunicorn app:app --bind 0.0.0.0:$PORT`

Upload `app.py`, `requirements.txt`, and the `templates` folder to the root of the GitHub repository linked to Render. Commit to `main`. Do not upload this ZIP without extracting it.

## Local run
`pip install -r requirements.txt` then `python app.py`.

Before launch: add your real contact information, service details, and a working contact form. The game is educational and does not replace hands-on diagnosis.
