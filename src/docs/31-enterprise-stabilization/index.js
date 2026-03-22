import puppeteer from 'puppeteer';
import { PuppeteerScreenRecorder } from 'puppeteer-screen-recorder';
import ffmpegStatic from 'ffmpeg-static';
import path from 'path';

// Standalone tutorial for Step 31: Enterprise Stabilization
// How to handle "smooth scroll" conflicts and lazy-loaded assets.

async function stabilizeAndRecord(url, outputPath) {
    const browser = await puppeteer.launch({ headless: true });
    const page = await browser.newPage();
    await page.setViewport({ width: 1280, height: 720, deviceScaleFactor: 2 });

    console.log(`  Navigating to ${url}...`);
    await page.goto(url, { waitUntil: 'networkidle2' });

    // ── STABILIZATION ENGINE ──
    console.log(`  Stabilizing page (overriding CSS and pre-loading assets)...`);
    
    await page.evaluate(async () => {
        // 1. Force Disable Smooth Scrolling
        // Many sites use scroll-behavior: smooth, which fighting our 60fps script.
        const style = document.createElement('style');
        style.innerHTML = `
            * { scroll-behavior: auto !important; }
            html, body { scroll-behavior: auto !important; }
        `;
        document.head.appendChild(style);

        // 2. Pre-flight "Warmup" (Trigger Lazy Loading)
        // We teleport to the bottom to force <img> tags and observers to load.
        window.scrollTo(0, document.documentElement.scrollHeight);
        await new Promise(r => setTimeout(r, 1500));
        
        // Snap back to top
        window.scrollTo(0, 0);
        await new Promise(r => setTimeout(r, 1000));
    });

    const recorder = new PuppeteerScreenRecorder(page, {
        ffmpeg_Path: ffmpegStatic,
        fps: 60,
        videoFrame: { width: 1280, height: 720 }
    });

    console.log(`  Recording stabilized tour...`);
    await recorder.start(outputPath);

    // Dynamic Scrolling Logic
    await page.evaluate(async () => {
        const duration = 8000;
        const start = performance.now();
        const distance = document.documentElement.scrollHeight - window.innerHeight;

        await new Promise(resolve => {
            function step(now) {
                const elapsed = now - start;
                const progress = Math.min(elapsed / duration, 1);
                
                // 10-80-10 Piecewise Linear Lease
                const p = progress;
                const ease = p < 0.1 ? (p * p * 50) / 9 : p > 0.9 ? 1 - ((1 - p) * (1 - p) * 50) / 9 : (p * 10 / 9) - (1 / 18);
                
                window.scrollTo(0, distance * ease);
                if (progress < 1) requestAnimationFrame(step);
                else resolve();
            }
            requestAnimationFrame(step);
        });
        await new Promise(r => setTimeout(r, 1000));
    });

    await recorder.stop();
    await browser.close();
    console.log(`  Done! Stabilized video saved to ${outputPath}`);
}

const targetURL = 'https://srivtx.tech';
const output = path.join(process.cwd(), 'stabilized-tour.mp4');
stabilizeAndRecord(targetURL, output);
