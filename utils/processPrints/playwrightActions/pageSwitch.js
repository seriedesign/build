import fs from 'fs';

export default async function pageSwitch(playwright, url, script) {

  // Update desktop
  await playwright.page['desktop'].goto(url, { timeout: 60000 });
  await playwright.page['desktop'].evaluate(() => {
    const header = document.querySelector('header');
    if (header) header.style.position = 'relative';
  });

  // Update mobile
  await playwright.page['mobile'].goto(url, { timeout: 60000 });
  await playwright.page['mobile'].evaluate(() => {
    const header = document.querySelector('header');
    if (header) header.style.position = 'relative';
  });

  // Run script
  if (script) {
    const s = fs.readFileSync(script, 'utf8');
    await playwright.page['desktop'].evaluate(new Function(s));
    await playwright.page['mobile'].evaluate(new Function(s));
  }

  console.log(`🐰 ${url}`);
}