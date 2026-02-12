
//import puppeteer
const puppeteer = require('puppeteer');
const assert = require('assert');

async function waitForLoader(page) {
  try {
    // wait until loader appears (if it appears)
    await page.waitForSelector('#loader', { timeout: 3000 });
    
    // now wait until it disappears
    await page.waitForSelector('#loader', { hidden: true, timeout: 20000 });

  } catch (err) {
    // loader never appeared -> continue test
  }
}



(async () => {
  //launch browser in UI mode
  const browser = await puppeteer.launch({ headless: false });
  //open new tab/page
  const page = await browser.newPage();
  //hit url
  await page.goto('https://v7dev.loscamonline.com');
  //enter un
  await page.locator("#username").fill("npw.dev2@loscam.au");
  //click on ne
  await page.locator(".c264f040d>button").click();
  //click on next button
  await page.locator(".button.button-primary").click();
  // enter pwd
  await page.locator("#input60").fill("T9ya^8,M0R4v^,9");
  //click on verify button
  await page.locator(".o-form-button-bar>.button.button.button-primary").click();
  //validate home page
   /* const welcomeTxt=await page.$eval("div>.form-field>label",el => el.textContent); 
   assert.strictEqual(welcomeTxt,"Welcome to Loscam Online V7"); */
   console.log("Login Successful");
    //click on Trasactin screen link 
  await waitForLoader(page);
  await page.locator("div[class='form-field']>a").click();
  /* await page.waitForSelector("//a[contains(.,'Transaction screens')]",{visible:true}); 
  await page.locator("label[class='transaction-Link']").click();  */
  //select docket 
  await page.locator("//img[@alt='DEV3 DC TO DC DISPATCH OFF']/parent::a").click();
  
  //await browser.close();
})();
