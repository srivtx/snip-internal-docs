import puppeteer from 'puppeteer';
import path from 'path';
import fs from 'fs';

// Standalone tutorial for Step 25: Open Graph (OG) Images
// How to generate striking social share cards with tiered typography.

async function createOGImage(title, description, outputPath) {
    const browser = await puppeteer.launch({ headless: true });
    const page = await browser.newPage();
    
    // OG Images are typically 1200x630
    await page.setViewport({ width: 1200, height: 630, deviceScaleFactor: 2 });

    const html = `
    <!DOCTYPE html>
    <html>
    <head>
        <style>
            body {
                margin: 0; padding: 0; width: 1200px; height: 630px;
                background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
                display: flex; flex-direction: column; align-items: center; justify-content: center;
                font-family: 'Inter', sans-serif; color: white; text-align: center;
            }
            .container {
                padding: 60px; background: rgba(0,0,0,0.2); border-radius: 30px;
                border: 1px solid rgba(255,255,255,0.1); backdrop-filter: blur(20px);
                max-width: 900px;
            }
            h1 { font-size: 72px; margin: 0 0 20px 0; letter-spacing: -2px; line-height: 1.1; }
            p { font-size: 32px; margin: 0; opacity: 0.8; font-weight: 300; }
            .badge {
                position: absolute; top: 40px; left: 40px; font-weight: 900;
                font-size: 24px; letter-spacing: 4px; color: rgba(255,255,255,0.5);
            }
        </style>
    </head>
    <body>
        <div class="badge">SNIP TOOL</div>
        <div class="container">
            <h1>${title}</h1>
            <p>${description}</p>
        </div>
    </body>
    </html>
    `;

    await page.setContent(html);
    const buffer = await page.screenshot({ type: 'png' });
    fs.writeFileSync(outputPath, buffer);
    
    await browser.close();
    console.log(`  Done! OG image saved to ${outputPath}`);
}

const title = 'Step 25: Open Graph Images';
const desc = 'Programmatically generating social media cards for blog posts.';
const output = path.join(process.cwd(), 'og-card.png');

createOGImage(title, desc, output);
