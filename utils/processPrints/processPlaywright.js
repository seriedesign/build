import { chromium, devices } from 'playwright';

export default async function processPlaywright() {
  const printsPlaywright = {}
  
  const browser = await chromium.launch()

  const context = {
    desktop: await browser.newContext({
      ...devices['Desktop Chrome'],
      viewport: { 
        width: 1366,
        height: 720
      }
    }),
    mobile: await browser.newContext({
      ...devices['iPhone 12'],
      viewport: {
        width: 375,
        height: 812
      }
    })
  }

  const page = {
    desktop: await context.desktop.newPage(),
    mobile: await context.mobile.newPage()
  }

  printsPlaywright.browser = browser
  printsPlaywright.context = context
  printsPlaywright.page = page
  
  return printsPlaywright
}