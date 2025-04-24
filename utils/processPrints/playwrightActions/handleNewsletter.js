export default async function handleNewsletter(playwright, config) {
  await playwright.page[config.device].evaluate((config) => {

    const newsletter = document.querySelector('#component-popup-newsletter-root');
    if (newsletter)
      newsletter.style.display =
        config.type == 'newsletter'
          ? 'flex'
          : 'none'

  }, config);
}