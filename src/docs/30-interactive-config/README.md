# Step 30: Interactive CLI Configuration

In this step, we learn how to create a beautiful, interactive CLI setup wizard using `@clack/prompts`. This allows users to configure their defaults (like author name, handle, and theme) without memorizing CLI flags.

## Concept

When the user runs `node index.js --init`, we launch a multi-step interactive prompt. We then save their answers to a local JSON file (`~/.sniprc.json`), which gets loaded on subsequent runs to populate the default options.

## Dependencies

```bash
npm install @clack/prompts picocolors
```

## Run this step

```bash
# Run the interactive setup wizard
node index.js --init

# Run a post (it will use the saved defaults)
node index.js post "Hello World"
```
