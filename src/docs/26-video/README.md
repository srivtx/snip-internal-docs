# Step 26: Cinematic Code Videos (The Scroll Engine)

Sometimes an image isn't enough to capture a large piece of code. This step adds the ability to generate **MP4 videos** of your code snippets, creating an engaging, smoothly scrolling animation.

## What you'll learn
- Capturing a frame-stream from a headless Puppeteer browser.
- Why `setInterval` is "choppy" for high-fps video.
- Using `window.requestAnimationFrame` for buttery-smooth motion.

## The Problem: The "Choppy" Scroll

In early experiments, we tried to scroll the page using a simple `setInterval` loop:
```js
setInterval(() => window.scrollBy(0, 5), 16); // ~60fps
```
**The Failure:** JavaScript intervals are not guaranteed to sync with the browser's refresh rate. This results in "micro-stutters" or "jitter" in the video where the scroll jumps ahead or lags behind the recorded frames.

## The Discovery: RequestAnimationFrame

To get a cinematic result, we must hook into the browser's own paint cycle. `requestAnimationFrame` (rAF) only fires when the browser is ready to draw the next frame, ensuring every pixel movement is perfectly aligned with the recorded video.

---

## Step-by-Step Implementation

### 1. Initialize the Recorder
We use `puppeteer-screen-recorder` which hooks into Chromium's internal frame stream and pipes it into FFmpeg.

```js
const recorder = new PuppeteerScreenRecorder(page, {
    ffmpeg_Path: ffmpegStatic,
    fps: 60
});
await recorder.start('output.mp4');
```

### 2. The rAF Scroll Loop
We inject a script that uses a recursive `requestAnimationFrame` call. We calculate the scroll position based on how much time has passed since the start.

```js
function step(currentTime) {
    const elapsed = currentTime - startTime;
    const progress = Math.min(elapsed / duration, 1);
    
    // Smooth Sine Easing
    const ease = -(Math.cos(Math.PI * progress) - 1) / 2;
    window.scrollTo(0, totalScroll * ease);

    if (progress < 1) window.requestAnimationFrame(step);
}
```

### 3. Smooth Easing
Instead of a constant "robotic" speed, we apply a **Sine Ease-In-Out**. This mimics a physical camera move—starting slowly, accelerating to a cruise, and gliding to a stop.

This creates a highly professional, cinematic presentation of your code that feels expensive and polished!


