# Step 28: Social Media Posts

In this step, we learn how to generate beautiful text-based social media posts (for X/Twitter and LinkedIn), with author attributions, avatars, and custom backgrounds.

## Concept

Instead of passing a file or clipboard data as code, the user provides a raw string and flags for `--author`, `--handle`, and an optional `--profile` picture. The renderer wraps this text in a sleek social card layout.

## Run this step

```bash
node index.js post "Just shipped the new rendering engine! 🚀" --author "Zen" --handle "@zen" --bg neon
```

## How it works
1. We parse the `post <text>` argument.
2. We detect author/handle flags.
3. We inject a different HTML layout (a social card instead of a code terminal window).
4. Puppeteer takes a screenshot of the social card layout and saves it as a PNG.
