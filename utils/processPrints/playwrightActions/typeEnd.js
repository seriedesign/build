export default async function eventEnd(playwright, config) {
  await playwright.page[config.device].evaluate((config) => {

    const element = document.querySelector(config.selector);
  
    if (config.type == 'class') {
      element.classList.remove(config.class);
    }

    if (config.type == 'hover') {
      element.style.opacity = '0';
      element.style.visibility = 'hidden';
    }

    if (config.type == 'filters') {
      element.style.display = 'none';
    }
  
    if (config.type == 'newsletter') {
      element.style.display = 'none';
    }
  
    if (config.type == 'cart') {
      element.style.display = 'none';
    }
  
  }, config);
  await new Promise(resolve => setTimeout(resolve, 1000));
}