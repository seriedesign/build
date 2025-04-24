export default async function eventStart(playwright, config) {
  await playwright.page[config.device].evaluate(async (config) => {

    const element = document.querySelector(config.selector);
    if (element) element.style.transition = '0s';

    let button = false;
    if (config.button) 
      button = document.querySelector(config.button);

    if (config.type == 'class') {
      element.classList.add(config.class);
    }
    
    if (config.type == 'hover') {
      element.style.opacity = '1';
      element.style.visibility = 'visible';
    }

    if (config.type == 'filters') {
      if (element)
        element.style.display = 'initial';
      if (button)
        button.click();
    }
    
    if (config.type == 'newsletter') {
      window.dispatchEvent(new Event('mousemove'));
      window.dispatchEvent(new Event('scroll'));

      if (element)
        element.style.display = 'initial';
    }
  
    if (config.type == 'cart') {      
      await fetch('/carrinho/adicionar', {
        method: 'POST',
        headers: {
          'Accept': 'application/json, text/javascript, */*; q=0.0',
          'Content-Type': 'application/x-www-form-urlencoded; charset=UTF-8',
        },
        body: `sku=${config.variant}&quantity=1`,
      });
      
      if (element)
        element.style.display = 'initial';
      if (button)
        button.click();
    }
  
  }, config);
  await new Promise(resolve => setTimeout(resolve, 1000));
}