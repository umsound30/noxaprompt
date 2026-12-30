# NovaPrompt

A browser-based AI-art prompt builder with prompt history, favorites, advanced presets, and a prompt comparison tool.

## Frontend
Open `index.html` in a browser or deploy the repository as a static site. The frontend uses `style.css` and `script.js`.

## Optional API
The Express API is started with:

```bash
npm install
npm start
```

It listens on the hosting platform's `PORT` environment variable (or port 3000 locally). Set `ALLOWED_ORIGINS` to a comma-separated list of frontend origins when cross-origin requests are needed.

## Notes
- Do not commit `node_modules` or environment files.
- Prompt history and favorites are stored locally in the browser.
