# NoxaPrompt

A browser-based AI-art prompt builder with prompt history, favorites, advanced presets, and a prompt comparison tool.

## Frontend
Open `index.html` in a browser or deploy the repository to Vercel. The frontend uses `style.css` and `script.js`.

## API
The Express API runs on the hosting platform's `PORT` environment variable (or port 3000 locally).

```bash
npm install
npm start
```

Set `ALLOWED_ORIGINS` to a comma-separated list of frontend origins when cross-origin requests are needed. The production frontend origin is `https://noxaprompt.vercel.app`.

## Saved prompts
Prompt history and favorites are stored locally in the browser. Existing data saved under the previous `novaHistory` and `novaFavorites` keys is migrated to the NoxaPrompt keys on first load.

## Development
Do not commit `node_modules` or environment files.