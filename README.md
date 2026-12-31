# Friend AI 🤖

A mobile-friendly AI companion starter with an emoji avatar, conversation coaching, English practice, study help, saved chat history, and a hybrid architecture.

## Included now
- Responsive mobile and desktop interface
- Friendly chat, conversation coach, English practice, study helper, and Creator Studio modes
- Shortcuts to external creator tools such as Canva, Clipchamp, and CapCut; each service has its own free/paid limits
- Hindi, Hinglish, English, and auto language settings
- Local chat history with a clear-history control
- Offline demo replies when the AI service is not configured
- Progressive Web App manifest and service worker
- Cloudflare Pages Function endpoint for optional hosted AI

## Run the demo
Open `index.html` in a browser or use a static web host. The offline demo works without an API key. For the hosted AI endpoint, deploy this project to Cloudflare Pages and configure the AI binding below.

## Creator tools
Creator Studio can draft original video hooks, scripts, shot lists, captions, titles, descriptions, and thumbnail concepts. The sidebar links to external editing services; these are not bundled into Friend AI and their free features, account rules, and pricing are controlled by each provider.

## Enable hosted AI (optional)
1. Create a Cloudflare account and a Pages project connected to this GitHub repository.
2. Set the build command to blank and the build output directory to `/` (the repository root).
3. In the Pages project settings, add a **Workers AI** binding named exactly `AI`.
4. Redeploy. The app checks `/api/health`; when the binding is available, chat requests use the server-side AI endpoint.
5. Check Cloudflare's current Workers AI model availability, free allocation, and usage limits before enabling it. Availability and quotas can change.

The model is configured as `@cf/google/gemma-4-26b-a4b-it` in `functions/api/chat.js`. Check Cloudflare's model catalogue and pricing before use; model availability and charges can change. Workers AI usage is not guaranteed to be free or unlimited.

## Privacy and security
- No provider API key is stored in browser JavaScript or committed to this repository.
- Recent chat messages are saved in this browser's local storage. Use **Settings → Clear chat history** to remove them from this browser.
- When hosted AI is enabled, the messages you send are transmitted to that AI service to generate a reply. Review the provider's current privacy terms.
- Do not enter passwords, private addresses, financial details, or other sensitive information.
- Friend AI is software, not a human friend, therapist, or emergency service.

## Project files
- `index.html` — app layout
- `styles.css` — responsive theme
- `app.js` — chat, settings, local fallback
- `functions/api/chat.js` — server-side AI endpoint
- `functions/api/health.js` — AI connection check
- `manifest.webmanifest`, `sw.js`, `icon.svg` — installable app support
