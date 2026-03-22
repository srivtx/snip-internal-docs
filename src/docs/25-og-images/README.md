# Step 25: Open Graph (OG) Images

Standard snapshots are fixed to the code dimensions. But for social media, you often need a specific aspect ratio (1200x630) that looks great when shared on X, LinkedIn, or Slack. This step adds a dedicated OG Image generator.

## What you'll learn
- Generating images with fixed "Social Media" aspect ratios.
- Using CSS Flexbox for perfect center-alignment of titles.
- Layering typography for a professional "Hero" look.

## Run it

First, make sure we have the required libraries:

```bash
npm install puppeteer
```

Then run the standalone generator:

```bash
node index.js
```

---

## Step-by-Step Implementation

### 1. The OG Viewport
Open Graph images have a standard recommended size of **1200x630**. We set our Puppeteer viewport to these exact dimensions.

```js
await page.setViewport({ width: 1200, height: 630 });
```

### 2. Centering with Flexbox
To make sure the title always stays in the middle regardless of its length, we use a Flexbox container that spans the entire viewport.

```css
body {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
}
```

### 3. Glassmorphism Design
To give it a "premium" feel, we wrap the text in a semi-transparent container with a `backdrop-filter: blur`. This makes the text pop against any gradient background.

```css
.container {
    background: rgba(0,0,0,0.2);
    backdrop-filter: blur(20px);
    border: 1px solid rgba(255,255,255,0.1);
}
```

This turns simple text strings into professional marketing assets instantly!

