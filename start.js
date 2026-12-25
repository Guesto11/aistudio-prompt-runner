import fs from 'fs';
import { appendFile } from 'node:fs';
import { chromium, devices } from 'playwright';
import { parseArgs } from 'node:util';
import { type } from 'node:os';

const __dirname = import.meta.dirname;
const url = 'https://aistudio.google.com/prompts/new_chat';
const selector = 'ms-prompt-box textarea';


//launchPersistentContext is used to
//run chromium and save the user's profile (cookies and stuff) in browser_profile

const context = await chromium.launchPersistentContext('browser_profile', {
  channel: 'chrome',
  //LIST OF ALL CHROME ARGS : https://peter.sh/experiments/chromium-command-line-switches/
  args: ['--disable-blink-features=AutomationControlled', '--enable-automation'], //disables automation detection when log in google
  headless: false, //runs the browser in a visible ui
});

const page = context.pages()[0]; //pages() returns all opened tabs that belongs in the context
await page.goto(url);

function isLoggedIn(){
    const host = new URL(page.url()).hostname;
    
    if (host === new URL(url).hostname) {
        return true
    } else {
        return false
    }
}

if (isLoggedIn() === false){
    console.log('please log in in order to continue');
    console.log('waiting for user to log in..');
    await page.waitForURL(`https://aistudio.google.com/**`, {timeout: 5*60*1000}); //stops the program if the user isn't logged in after 5 minutes
}

console.log('User logged in')

async function loadPrompts() {
    const prompts = fs.readFileSync('prompts.txt', {encoding: 'utf-8'})
    const lines = prompts.split('\r\n')

    const promptlist = []; //finished or final prompts
    let building = '' //the prompt thats being built right now


    //The weird /^\d+ thingy is called regex and im still new to it
    lines.forEach((line) => {

        //Asks does this line start with a number and a dot? meaning is it a new prompt?
        if (/^\d+\./.test(line)) {

            //check for empty line
            if (building.trim() !== ''){
                promptlist.push(building.trim())
            }

            building = line.replace(/^\d+\./, '') + '\n'
        } else {
            //the line doesnt start with a number and dot, which means its part of the same prompt
            building += line + '\n'
        }
    })
    
    if (building.trim() !== ''){
        promptlist.push(building.trim())
    }

    return promptlist;
} 

loadPrompts();


async function sleep(ms) {
    return new Promise((resolve) => {
        setTimeout(() => {
            resolve()
        }, ms)
    })
}

function getWaitTime(){
  // parseArgs looks at what is typed in the terminal (like --wait 45)
  // and gives back an object. I only want the "values" part of it,
  // so { values } picks that out
  const { values } = parseArgs({
    options: {
      // "wait" is an option that comes in as text
      // if I don't type --wait, it uses '60'
      wait: { type: 'string', default: '60' },
    },
  });

  //parseInt() because waitTime accepts int
  return parseInt(values.wait);
}



async function promptInsert(prompt){
    await page.locator('.cdk-textarea-autosize').fill(prompt);
    await page.keyboard.press('Control+Enter');
}

async function promptInsertLoop(){
    const prompts = await loadPrompts();
    const waitTime = getWaitTime();
    
    //Loop for position
    for (let i = 0; i < prompts.length; i++) {
        console.log(`Inserting prompt... ${i + 1}/${prompts.length}`)
        await promptInsert(prompts[i])

        for (let w = waitTime; w > 0; w--){
            process.stdout.write(`\rWaiting ${w}s`);
            await sleep(1000);
        }
    }
}
await promptInsertLoop();

