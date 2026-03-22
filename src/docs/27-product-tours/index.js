import puppeteer from 'puppeteer';
import { PuppeteerScreenRecorder } from 'puppeteer-screen-recorder';
import ffmpegStatic from 'ffmpeg-static';
import fs from 'fs';
import path from 'path';

// Standalone tutorial for Step 27: Website Product Tours
// How to sandbox a live website inside a MacOS-style window and record it.

async function captureProductVideo(url, outputPath) {
    // 1. Launch browser with special flags to bypass security for our iframe
    const browser = await puppeteer.launch({ 
        headless: true,
        args: [
            '--no-sandbox', 
            '--disable-web-security', // CRITICAL: This allows us to scroll inside an cross-origin iframe
            '--disable-features=IsolateOrigins,site-per-process' // Ensures the iframe is reachable
        ]
    });
    
    const page = await browser.newPage();
    await page.setViewport({ width: 1280, height: 720, deviceScaleFactor: 2 });

    // 2. We don't load the URL directly. Instead, we setup an isolated HTML shell with a mockup window.
    const hostname = new URL(url).hostname;
    const shellHTML = `
        <!DOCTYPE html>
        <html>
        <head>
            <style>
                body {
                    margin: 0; padding: 0; width: 100vw; height: 100vh;
                    background: linear-gradient(135deg, #121212, #242424);
                    display: flex; align-items: center; justify-content: center;
                    overflow: hidden; font-family: sans-serif;
                }
                #mockup-window {
                    width: 1100px; height: 600px;
                    border-radius: 12px; box-shadow: 0 50px 100px rgba(0,0,0,0.5);
                    display: flex; flex-direction: column; overflow: hidden;
                    border: 1px solid rgba(255,255,255,0.1); background: #000;
                }
                #mockup-bar {
                    height: 40px; background: #1a1a1a; display: flex; align-items: center;
                    padding: 0 15px; gap: 8px; border-bottom: 1px solid rgba(0,0,0,0.3);
                }
                .dot { width: 12px; height: 12px; border-radius: 50%; opacity: 0.8; }
                .d-red { background: #ff5f57; }
                .d-yel { background: #febc2e; }
                .d-grn { background: #28c840; }
                #mockup-title { flex: 1; text-align: center; font-size: 11px; color: #fff; opacity: 0.5; padding-right: 40px; }
                iframe { flex: 1; border: none; background: white; }
            </style>
        </head>
        <body>
            <div id="mockup-window">
                <div id="mockup-bar">
                    <div class="dot d-red"></div>
                    <div class="dot d-yel"></div>
                    <div class="dot d-grn"></div>
                    <div id="mockup-title">${hostname}</div>
                </div>
                <iframe id="target-frame" src="${url}"></iframe>
            </div>
        </body>
        </html>
    `;
    
    // 3. Render the shell to the browser
    await page.setContent(shellHTML);
    
    // 4. Wait for the iframe to load
    const frameHandle = await page.waitForSelector('#target-frame');
    const frame = await frameHandle.contentFrame();
    
    // Give it some time to paint the website
    await new Promise(r => setTimeout(r, 4000));

    // 5. Start the recorder
    const recorder = new PuppeteerScreenRecorder(page, {
        ffmpeg_Path: ffmpegStatic,
        fps: 60,
        videoFrame: { width: 1280, height: 720 }
    });

    console.log(`  Recording product tour for ${url}...`);
    await recorder.start(outputPath);

    // 6. Drive the scroll INSIDE THE IFRAME
    await frame.evaluate(async () => {
        const scrollDuration = 10000; // 10 seconds
        const startTime = performance.now();
        const totalToScroll = document.documentElement.scrollHeight - window.innerHeight;
        
        if (totalToScroll > 0) {
            await new Promise(resolve => {
                function step(currentTime) {
                    const elapsed = currentTime - startTime;
                    const progress = Math.min(elapsed / scrollDuration, 1);
                    
                    // Piecewise Linear Cruise (10% accelerate, 80% linear, 10% decelerate)
                    const p = progress;
                    const ease = p < 0.1 ? (p * p * 50) / 9 : p > 0.9 ? 1 - ((1 - p) * (1 - p) * 50) / 9 : (p * 10 / 9) - (1 / 18);
                    
                    window.scrollTo(0, totalToScroll * ease);
                    if (progress < 1) window.requestAnimationFrame(step);
                    else resolve();
                }
                window.requestAnimationFrame(step);
            });
        }
        await new Promise(r => setTimeout(r, 2000));
    });

    await recorder.stop();
    await browser.close();
    console.log(`  Done! Product tour saved to ${outputPath}`);
}

const targetURL = 'https://google.com';
const output = path.join(process.cwd(), 'product-tour.mp4');
captureProductVideo(targetURL, output);
