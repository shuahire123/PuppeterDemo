const puppeteer = require("puppeteer");
const assert = require("assert");

(async () => {
  const browser = await puppeteer.launch({
    headless: false,
    defaultViewport: null,
    args: ["--start-maximized"],
    slowMo: 10
  });

  const page = await browser.newPage();

  await page.goto("https://niim-rebuild.newpathstudio.com.au/", {
    waitUntil: "networkidle2",
  });

  await page.waitForSelector(".nav-item.search-lg");
  await page.click(".nav-item.search-lg");

  await page.waitForSelector("input[placeholder='Search...']");
  await page.type("input[placeholder='Search...']", "donate");

  await page.click(".btn.btn-secondary-3.w-d-full.search-btn");

  await page.waitForSelector(".search-result-text");

  const results = await page.$$(".search-result-text");
  console.log("Total:", results.length);

  for (let i = 0; i < results.length; i++) {
    const text = await page.evaluate((el) => el.innerText.trim(), results[i]);
    console.log("Text =", "[" + text + "]");

    if (text === "Donate") {
      await results[i].evaluate((el) => el.scrollIntoView({ block: "center" }));

      const previousUrl = page.url();

      await results[i].click();

      // Wait until URL changes (instead of waitForNavigation)
      await page.waitForFunction(
        (url) => window.location.href !== url,
        {},
        previousUrl,
      );

      console.log("Matched and clicked");
      break;
    }
  }

  const donateHeadingSelector = ".hero-title.flx-full.column.rg-d16>h2";

  await page.waitForSelector(donateHeadingSelector, { visible: true });

  const donateText = await page.$eval(donateHeadingSelector, (el) =>
    el.innerText.trim(),
  );

  assert.strictEqual(donateText, "Donate Now");
  console.log("Donate page opened successfully");

  await page.waitForSelector("span[class='wpf_price_option_name']");
  //scroll to the options
  await page.$eval("span[class='wpf_price_option_name']", (el) =>
    el.scrollIntoView({ block: "center" }),
  );

  const options = await page.$$("span[class='wpf_price_option_name']");
  console.log("Total options:", options.length);
 /*  console.log(
    "Options text:",
    await Promise.all(
      options.map((el) => page.evaluate((e) => e.innerText.trim(), el)),
    ),
  ); */

  for (let i = 0; i < options.length; i++) {
    const optionText = await page.evaluate(
      (el) => el.innerText.trim(),
      options[i],
    );

    if (optionText === "$100") {
      await options[i].click();
      console.log(`Option ${optionText} selected`);
      break;
    }
  }
  //select checkbox for i would like to recurring donation
  await page.click("input[name='donation_is_recurring']");
  console.log("Recurring donation selected");
  //select bill my every repetition store all the options using all and then using for loop to find and click on the optio
  const billingOptions = await page.waitForSelector$$(".wpf_donation_interval_button>label");
  console.log(
    "Billing options:",
    await Promise.all(
      billingOptions.map((el) => page.evaluate((e) => e.innerText.trim(), el)),
    ),
  );
for (let i = 0; i < billingOptions.length; i++) {

    const billingText = await page.evaluate(
        el => el.innerText.trim(),
        billingOptions[i]
    );

    if (billingText.toLowerCase() === "week") {

        // go to parent and click
        await page.locator(`//div[@class='wpf_donation_interval_button'])[${i + 1}]/input`).click();

        console.log(`Billing option ${billingText} selected`);
        break;
    }
}

})();
