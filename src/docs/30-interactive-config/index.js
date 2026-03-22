import { intro, outro, text, select, spinner } from '@clack/prompts';
import pc from 'picocolors';
import fs from 'fs';
import path from 'path';
import os from 'os';
import { program } from 'commander';

const CONFIG_PATH = path.join(os.homedir(), '.sniprc.json');

async function runSetup() {
  console.clear();
  intro(pc.bgBlue(pc.white(' ✂️ SNIP CONFIGURATION ')));

  const author = await text({
    message: 'What is your author name?',
    placeholder: 'e.g. Satoshi Nakamoto',
    validate(value) {
      if (value.length === 0) return 'Name is required!';
    },
  });

  const handle = await text({
    message: 'What is your social handle?',
    placeholder: 'e.g. @satoshi',
  });

  const theme = await select({
    message: 'Pick your default background theme.',
    options: [
      { value: 'ocean', label: 'Ocean (Blue gradients)' },
      { value: 'neon', label: 'Neon (Pink & Purple)' },
      { value: 'midnight', label: 'Midnight (Dark Gray)' },
    ],
  });

  const s = spinner();
  s.start('Saving configuration...');
  
  const config = { author, handle, theme };
  fs.writeFileSync(CONFIG_PATH, JSON.stringify(config, null, 2));

  setTimeout(() => {
    s.stop('Configuration saved! ✨');
    outro(`Defaults updated. Try: ${pc.cyan('node index.js post "Hello World"')}`);
  }, 1000);
}

function loadConfig() {
  if (fs.existsSync(CONFIG_PATH)) {
    return JSON.parse(fs.readFileSync(CONFIG_PATH, 'utf8'));
  }
  return {};
}

program
  .option('--init', 'Run the setup wizard')
  
program
  .command('post <text>')
  .action((text) => {
    const config = loadConfig();
    console.log(pc.green('Generating post with bounds:'));
    console.log('Text  :', text);
    console.log('Author:', config.author || 'None');
    console.log('Handle:', config.handle || 'None');
    console.log('Theme :', config.theme || 'ocean');
  });

program.parse();

const options = program.opts();
if (options.init) {
  runSetup();
}
