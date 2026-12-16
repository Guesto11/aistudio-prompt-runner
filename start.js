import fs from 'fs';
import { appendFile } from 'node:fs';
import { chromium, devices } from 'playwright';

const __dirname = import.meta.dirname;
const url = 'https://aistudio.google.com/prompts/new_chat';


//launchPersistentContext is used to
//run chromium and save the user's profile (cookies and stuff) in browser_profile

const context = await chromium.launchPersistentContext('browser_profile', {
  channel: 'chrome',
  //LIST OF ALL CHROME ARGS : https://peter.sh/experiments/chromium-command-line-switches/
  args: ['--disable-blink-features=AutomationControlled', '--enable-automation'], //disables automation detection when log in google
  headless: false, //runs the browser in a visible ui
  baseURL: url
});


const page = context.pages()[0]; //pages() returns all opened tabs that belongs in the context
await page.goto(url);

await page.waitForTimeout(30000);

// appendFile('prompt.txt', 'test', (err) => {
//   if (err) throw err;
//   console.log('The 'prompts' were appended to prompt.txt!');
// });
