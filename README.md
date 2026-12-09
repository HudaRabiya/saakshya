# Sakshya – Your Evidence. Your Privacy. Your Voice.

Sakshya is a privacy-first, browser-only web app that helps people organise digital evidence of online harassment, fake profiles, scams or threats.

**Live demo:** https://hudarabiya.github.io/saakshya/

## What it does
1. **Add your files** – screenshots, photos, chats or videos.
2. **SHA-256 fingerprint** – each file gets a unique fingerprint, made inside the browser, so you can later check if the file was changed.
3. **Incident form** – what happened, when, which platform, which accounts.
4. **Evidence report** – one clean page you can print or save as PDF.
5. **Complaint draft** – a ready letter you can edit and copy.

## Privacy
- Files never leave your device. Nothing is uploaded.
- No login, no account, no database, no server.
- Works fully in the browser using the Web Crypto API.

## Important
- This tool is **not legal advice**.
- The report is **not legally valid, certified or tamper-proof**.
- Times come from the device clock and are **not verified**.
- Any police station or portal details must be checked by the user (**Not verified**).
- All demo data used in this project is fictional.

## Tech
HTML, CSS, plain JavaScript, Web Crypto API (SHA-256). Hosted on GitHub Pages.

## Files
- `index.html` – page layout
- `style.css` – cyber safety design
- `print.css` – clean printed report
- `hash.js` – SHA-256 fingerprint
- `app.js` – buttons and report
- `templates.js` – complaint draft
- `FACTS.md` – facts and sources

Built for Spectrum Hackathon, Dec 2026.