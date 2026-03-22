import puppeteer from 'puppeteer';
import { PuppeteerScreenRecorder } from 'puppeteer-screen-recorder';
import ffmpegStatic from 'ffmpeg-static';
import fs from 'fs';
import path from 'path';

// Standalone tutorial for Step 26: Cinematic Code Videos
// How to capture a smoothly scrolling video of a code block.

async function generateCodeVideo(html, outputPath) {
    const browser = await puppeteer.launch({ headless: true });
    const page = await browser.newPage();
    
    // Set a high-res retina-style viewport
    await page.setViewport({ width: 1280, height: 720, deviceScaleFactor: 2 });
    await page.setContent(html);

    // Initialize the screen recorder
    const recorder = new PuppeteerScreenRecorder(page, {
        ffmpeg_Path: ffmpegStatic,
        fps: 60,
        videoFrame: { width: 1280, height: 720 }
    });

    console.log(`  Recording code video...`);
    await recorder.start(outputPath);

    // Inject the scrolling script into the browser
    await page.evaluate(async () => {
        const scrollDuration = 5000; // 5 seconds
        const startTime = performance.now();
        
        // Calculate how much we can actually scroll
        const totalToScroll = document.documentElement.scrollHeight - window.innerHeight;
        
        if (totalToScroll > 0) {
            await new Promise(resolve => {
                function step(currentTime) {
                    const elapsed = currentTime - startTime;
                    const progress = Math.min(elapsed / scrollDuration, 1);
                    
                    // Simple Sine Easing
                    const ease = -(Math.cos(Math.PI * progress) - 1) / 2;
                    
                    window.scrollTo(0, totalToScroll * ease);

                    if (progress < 1) {
                        window.requestAnimationFrame(step);
                    } else {
                        resolve();
                    }
                }
                window.requestAnimationFrame(step);
            });
        }
        // Wait for a few frames at the end
        await new Promise(r => setTimeout(r, 1000));
    });

    await recorder.stop();
    await browser.close();
    console.log(`  Done! Video saved to ${outputPath}`);
}

// Example usage:
const sampleHTML = `
<body style="margin:0; background: linear-gradient(45deg, #1a1a2e, #16213e); color: white; font-family: monospace; padding: 50px;">
    <div style="font-size: 24px; line-height: 1.5;">
        ${Array(100).fill(0).map((_, i) => `Line ${i + 1}: console.log("Hello from Step 26!");`).join('<br>')}
    </div>
</body>
`;

const output = path.join(process.cwd(), 'code-tour.mp4');
generateCodeVideo(sampleHTML, output);
