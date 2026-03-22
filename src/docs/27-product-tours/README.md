# Step 27: Website Product Tours (The Iframe Evolution)

Standard screenshots are good, but a cinematic video tour is how you truly showcase a product. This step adds the ability to generate a professional video "walkthrough" of any live website.

## What you'll learn
- The "Intuition" behind isolated browser sandboxing.
- Why DOM-wrapping breaks `position: sticky` and `position: fixed`.
- Bypassing CORS to programmatically drive an iframe's scroll.

## The Problem: The "Sticky Header" Bug

In Step 26, we recorded simple code blocks by just scrolling the `window`. For professional product tours, we want to wrap the website in a **MacOS Window Mockup**.

Our first instinct (Step 27a) was to wrap the website's `<body>` in a styled `div`:
```html
<div class="mockup-frame">
   <!-- Website content here -->
</div>
```

**The Failure:** Because the website is now inside a `div`, any elements with `position: fixed` (like navbars) will now position themselves relative to the *browser window*, not the *mockup frame*. They will "leak" or float outside the mockup, looking broken.

## The Discovery: The Iframe Sandbox

To fix this, we need a **New Viewing Context**. An `<iframe>` is the only way to tell the browser: "The edges of this mockup window are now the real viewport edges for this website."

---

## Step-by-Step Implementation

### 1. Launch with Security Disabled
To reach inside an `iframe` from another domain, we must launch Chromium with `--disable-web-security`. This is the "Key" that lets our recorder drive the website.

```js
const browser = await puppeteer.launch({
    args: ['--disable-web-security', '--disable-features=IsolateOrigins,site-per-process']
});
```

### 2. Inject the Sandbox Shell
We load a custom HTML "Shell" that contains our mockup frame and an `<iframe>`.

```js
const shellHTML = `
    <div id="mockup-window">
        <!-- The website is safely isolated here -->
        <iframe id="target-frame" src="${url}"></iframe>
    </div>
`;
```

### 3. Drive the Iframe Scroll
We use `frame.evaluate` instead of `page.evaluate`. This ensures the scroll commands stay relative to the website's isolated context.

```js
const frameHandle = await page.waitForSelector('#target-frame');
const frame = await frameHandle.contentFrame();
await frame.evaluate(async () => { /* scroll logic */ });
```

### 4. 10-80-10 Linear Cruise
We avoid standard "jerky" easing. We use a **Linear Cruise** pattern: 10% smooth start -> 80% constant reading speed -> 10% smooth stop.

This turns any URL into an enterprise-grade video production while keeping the code clean and isolated.


