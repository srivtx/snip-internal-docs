# Step 31: Enterprise Stabilization (The Smooth-Scroll Wars)

Recording a basic website is easy, but recording a complex, real-world portfolio or enterprise landing page is hard. This step adds a dedicated **Stabilization Engine** to handle erratic layout shifts and conflicting browser behaviors.

## What you'll learn
- Resolving the "Stutter" bug caused by CSS `scroll-behavior: smooth`.
- Using "Pre-flight Sweeps" to eliminate lazy-loading layout shifts.
- Cleaning up technical log noise for a better user experience.

## The Problem: The "Smooth Scroll" Stutter

Modern websites often have `scroll-behavior: smooth` in their CSS. When our recording engine tells the browser to scroll exactly 1 pixel for a frame, the website tries to "smoothly" animate to that pixel.

**The Conflict:** If we are recording at 60fps, we send 60 scroll commands per second. The browser's animation queue gets overwhelmed by the "smooth" requests, causing the website to stutter, drop frames, and then suddenly "flash" or jump way down the page to catch up.

## The Discovery: Full Page Stabilization

To get a perfect recording, we must "freeze" the website's own animation logic and force all assets to load *before* we hit the record button.

---

## Step-by-Step Implementation

### 1. The CSS Overwrite
We inject a global `<style>` tag that forces `scroll-behavior: auto !important` on every element. This ensures the browser instantly snaps to the exact position we command.

```js
const style = document.createElement('style');
style.innerHTML = `* { scroll-behavior: auto !important; }`;
document.head.appendChild(style);
```

### 2. The Pre-flight "Sweep"
To prevent the page from jumping when images lazy-load, we perform a "Sweep":
1.  Teleport to the **bottom** to trigger all `IntersectionObserver` entries and `<img>` tags.
2.  Wait for the network to settle.
3.  Teleport back to the **top** to start the video.

```js
// Force-load all assets
window.scrollTo(0, document.documentElement.scrollHeight);
await new Promise(r => setTimeout(r, 1500));
window.scrollTo(0, 0);
```

### 3. Log Suppression
Chromium and FFmpeg generate a lot of technical warnings (like "Network Error") that don't actually affect the video. We hush these during the recording phase.

```js
const originalWrite = process.stderr.write;
process.stderr.write = () => {}; // Mute
/* ... record ... */
process.stderr.write = originalWrite; // Unmute
```

This ensures your users see a clean terminal and a perfect, artifact-free video recording.

