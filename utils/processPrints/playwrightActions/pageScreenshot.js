import typeStart from "./typeStart.js";
import typeEnd from "./typeEnd.js";
import handleNewsletter from "./handleNewsletter.js";

export default async function pageScreenshot(playwright, mdConfig, mdFile, mdPath, storePath) {

  // Get markdown rules
  const mdRules = 
    mdConfig.includes('## ')
      ? mdConfig.split('## ')[0]
      : mdConfig.includes('# ')
        ? mdConfig.split('# ')[0]
        : '{}'
  if (!mdRules.includes('{') || !mdRules.includes('}')) return;

  // Format markdown rules to JSON
  const rules = mdRules
    .replace(/"/g, `'`)
    .replace(/`/g, '"')
    .replace(/(\w+):/g, '"$1":');

  // Parse rules to config
  const config = JSON.parse(rules);

  // Set config device
  config.device =
    await playwright.page['mobile'].locator(config.selector).count() || (config.type && config.type == 'cart')
      ? 'mobile'
      : 'desktop'

  // Handle newsletter
  await handleNewsletter(playwright, config);

  // Event type start
  if (config.type)
    await typeStart(playwright, config);

  // Screenshot
  await playwright
    .page[config.device]
    .locator(config.selector)
    .first()
    .screenshot({
      path: `${storePath}/assets/images/prints/${mdPath}/${mdFile.split('.')[0]}.png`
    });

  // Event type end
  if (config.type)
    await typeEnd(playwright, config);

  console.log(`📷 ${mdPath}/${mdFile.split('.')[0]}.png`);
}