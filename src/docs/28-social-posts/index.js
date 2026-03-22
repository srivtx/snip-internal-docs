import puppeteer from 'puppeteer';
import { program } from 'commander';

program
  .command('post <text>')
  .option('-a, --author <name>', 'Author name')
  .option('-h, --handle <handle>', 'Social handle')
  .option('--bg <theme>', 'Background theme', 'ocean')
  .action(async (text, opts) => {
    const html = `
      <html>
        <head>
          <style>
            body { 
              margin: 0; 
              display: flex; 
              align-items: center; 
              justify-content: center; 
              height: 100vh; 
              background: linear-gradient(135deg, #1e3a8a, #3b82f6); /* Ocean */
              font-family: system-ui, sans-serif;
            }
            .card {
              background: #030303;
              padding: 40px;
              border-radius: 16px;
              color: white;
              font-size: 24px;
              max-width: 600px;
              box-shadow: 0 20px 40px rgba(0,0,0,0.5);
              border: 1px solid rgba(255,255,255,0.1);
            }
            .author {
              display: flex;
              align-items: center;
              gap: 16px;
              margin-top: 32px;
            }
            .avatar {
              width: 48px;
              height: 48px;
              border-radius: 50%;
              background: #333;
            }
            .name { font-weight: bold; font-size: 18px; }
            .handle { color: #888; font-size: 16px; }
          </style>
        </head>
        <body>
          <div class="card">
            <div class="text">${text}</div>
            ${opts.author ? `
            <div class="author">
              <div class="avatar"></div>
              <div>
                <div class="name">${opts.author}</div>
                <div class="handle">${opts.handle || ''}</div>
              </div>
            </div>
            ` : ''}
          </div>
        </body>
      </html>
    `;

    console.log('Rendering social post...');
    const browser = await puppeteer.launch();
    const page = await browser.newPage();
    await page.setViewport({ width: 1200, height: 630, deviceScaleFactor: 2 });
    await page.setContent(html);
    await page.screenshot({ path: 'post.png' });
    await browser.close();
    console.log('Saved to post.png!');
  });

program.parse();
