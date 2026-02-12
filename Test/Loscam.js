const puppeteer = require("puppeteer");

let browser;
let page;
let docketNum = null;

async function waitLoader() {
  try {
    await page.waitForSelector("#loader", { hidden: true, timeout: 20000 });
  } catch {}
}

async function clickByText(selector, text) {
  const elements = await page.$$(selector);
  for (const el of elements) {
    const value = await page.evaluate(e => e.innerText.trim(), el);
    if (value === text) {
      await el.click();
      return;
    }
  }
  throw `Text "${text}" not found`;
}

(async () => {

  browser = await puppeteer.launch({
    headless: false,
    defaultViewport: null,
    slowMo: 30
  });

  page = await browser.newPage();

  /* ================= LOGIN ================= */

  await page.goto("https://v7dev.loscamonline.com", { waitUntil: "networkidle2" });

  await page.type("#username", "npw.dev2@loscam.au");
  await page.locator(".c264f040d>button").click();
  await page.click(".button.button-primary");
  await page.type("#input60", "T9ya^8,M0R4v^,9");
  await page.click(".o-form-button-bar>.button.button.button-primarycls");

  await page.waitForFunction(() =>
    document.body.innerText.includes("Transaction screens")
  );

  console.log("Login Successful");

  /* ================= NAVIGATION ================= */

  await waitLoader();
  await page.goto("https://v7dev.loscamonline.com/transactionsScreens");

  await clickByText("a span", "DEV3 DC TO DC DISPATCH OFF");

  /* ================= CREATE DOCKET ================= */

  await clickByText("button", "Manual Entry");

  // Reference
  await page.type("#transaction_reference", "abc");

  /* Sending Account Dropdown */
  await waitLoader();
  await page.click("(//div[@class='ng-input'])[1]");

  await clickByText(".ng-option", "DARFIELD FOUR SQUARE SUPERMARKET 245 - DARFIELD 244");

  /* Receiving Account */
  await waitLoader();
  await page.click("#transaction_receiving_account");

  await clickByText(".ng-option", "D3 AUSTRALIA PTY LTD - D3");

  /* Quantity */
  await page.type("input[type='number']", "4");
  await page.type("#transaction_spaces", "abc");

  /* DATE PICKER */

  await page.click("#transaction_transaction_date");
  await page.click(".owl-dt-control-period-button");

  const targetYear = "2060";

  while (true) {
    const years = await page.$$eval(
      ".owl-dt-calendar-body td",
      els => els.map(e => e.getAttribute("aria-label"))
    );

    if (years.includes(targetYear)) {
      await page.click(`td[aria-label="${targetYear}"]`);
      break;
    } else {
      await page.click("button[aria-label*='Next']");
    }
  }

  await clickByText(".owl-dt-calendar-body span", "Feb");
  await clickByText(".owl-dt-calendar-cell-content", "15");

  /* Hire Profile */
  await waitLoader();
  await page.click("(//div[@class='ng-input'])[3]");
  await clickByText("div", "1_Loscam_EOM");

  /* Email + Submit */
  await page.type("#transaction_email", "abc@gmail.com");
  await page.click(".submit-btn.button-primary");

  /* CAPTURE DOCKET NUMBER */
  await page.waitForFunction(() =>
    document.body.innerText.includes("created successfully")
  );

  const bodyText = await page.evaluate(() => document.body.innerText);

  const match = bodyText.match(/Docket\s(LO\d+)\screated successfully/);

  if (!match) throw "Docket number not captured";

  docketNum = match[1];

  console.log("Captured Docket:", docketNum);

  /* ================= SEARCH DOCKET ================= */

  await waitLoader();
  await clickByText("a span", "DEV3 DC TO DC DISPATCH OFF");

  await clickByText("a", "Filters");

  // Print selected filters
  const filters = await page.$$eval("input[type='checkbox'][id^='filter']", boxes =>
    boxes.map(b => ({
      id: b.id,
      selected: b.checked
    }))
  );

  console.log("Selected Filters:");
  for (const f of filters.filter(x => x.selected)) console.log(f.id);

  console.log("Unselected Filters:");
  for (const f of filters.filter(x => !x.selected)) console.log(f.id);

  // close filter
  await page.click(".close-icon");

  // search docket
  await page.type("#search", docketNum);
  await page.click("input[id*='confirmed']");
  await clickByText("a", "Search");

  /* Validate status */
  await page.waitForSelector("td[data-label*='Status']");
  const status = await page.$eval("td[data-label*='Status']", el => el.innerText.trim());

  if (status !== "Confirmed") throw "Status not confirmed";

  console.log("Status Confirmed");

  /* Open docket */
  await page.click("button[value='Next']");
  await waitLoader();

  /* Validate accounts */
  const sendingAccount = await page.$eval(
    "ng-select[id*='transaction_sending_account'] .ng-value-label",
    el => el.innerText.trim()
  );

  const receivingAccount = await page.$eval(
    "ng-select[id*='transaction_receiving_account'] .ng-value-label",
    el => el.innerText.trim()
  );

  console.log("Sending:", sendingAccount);
  console.log("Receiving:", receivingAccount);

  await browser.close();

})();
