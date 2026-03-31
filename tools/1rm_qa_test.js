const { chromium } = require('playwright');

(async () => {
  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext();
  const page = await context.newPage();
  
  const errors = [];
  page.on('console', msg => {
    if (msg.type() === 'error') errors.push(msg.text());
  });
  page.on('pageerror', err => errors.push('PAGE ERROR: ' + err.message));

  // 1. Load page
  await page.goto('http://localhost:8080/1rm-calculator.html');
  await page.waitForLoadState('networkidle');
  console.log('=== TEST 1: Page loaded ===');
  
  // 2. Test with zero values
  await page.evaluate(() => { document.getElementById('squat').value = '0'; });
  await page.evaluate(() => { document.getElementById('bench').value = '0'; });
  await page.click('button:has-text("Calculate 1RM")');
  await page.waitForTimeout(500);
  const zeroResultsVisible = await page.locator('#results.visible').isVisible();
  const zeroSquatCard = await page.locator('#card-1rm-squat').textContent();
  console.log('=== TEST 2: Zero values ===');
  console.log('Results visible after zero:', zeroResultsVisible);
  console.log('Squat card with 0:', zeroSquatCard.trim());
  
  // 3. Test with negative numbers
  await page.evaluate(() => { document.getElementById('squat').value = '-100'; });
  await page.click('button:has-text("Calculate 1RM")');
  await page.waitForTimeout(500);
  const negValue = await page.evaluate(() => document.getElementById('squat').value);
  const negResults = await page.locator('#results.visible').isVisible();
  const negSquatCard = await page.locator('#card-1rm-squat').textContent();
  console.log('=== TEST 3: Negative numbers ===');
  console.log('Negative squat value accepted:', negValue);
  console.log('Results visible with negative:', negResults);
  console.log('Squat card with -100:', negSquatCard.trim());
  
  // 4. Test with letters (using keyboard)
  await page.evaluate(() => { document.getElementById('squat').value = ''; });
  await page.click('#squat');
  await page.keyboard.type('abc');
  await page.waitForTimeout(200);
  const letterValue = await page.evaluate(() => document.getElementById('squat').value);
  console.log('=== TEST 4: Letters ===');
  console.log('Letter value in field after typing abc:', JSON.stringify(letterValue));
  
  // 5. Test with decimals
  await page.evaluate(() => { document.getElementById('squat').value = '225.5'; });
  await page.evaluate(() => { document.getElementById('bench').value = '185.5'; });
  await page.click('button:has-text("Calculate 1RM")');
  await page.waitForTimeout(1000);
  const decSquatCard = await page.locator('#card-1rm-squat').textContent();
  console.log('=== TEST 5: Decimals ===');
  console.log('Squat card with 225.5:', decSquatCard.trim());
  
  // 6. Test with extremely large numbers
  await page.evaluate(() => { document.getElementById('squat').value = '9999'; });
  await page.evaluate(() => { document.getElementById('bench').value = '8888'; });
  await page.evaluate(() => { document.getElementById('deadlift').value = '7777'; });
  await page.evaluate(() => { document.getElementById('ohp').value = '5555'; });
  await page.evaluate(() => { document.getElementById('row').value = '4444'; });
  await page.click('button:has-text("Calculate 1RM")');
  await page.waitForTimeout(1000);
  const largeSquatCard = await page.locator('#card-1rm-squat').textContent();
  console.log('=== TEST 6: Large numbers ===');
  console.log('Squat card with 9999:', largeSquatCard.trim());
  
  // 7. lbs/kg toggle test
  await page.evaluate(() => { document.getElementById('squat').value = '315'; });
  await page.click('button:has-text("Calculate 1RM")');
  await page.waitForTimeout(500);
  
  const lbsValue = await page.locator('#card-1rm-squat').textContent();
  console.log('=== TEST 7: Unit toggle ===');
  console.log('Value in lbs:', lbsValue.trim());
  
  await page.click('.unit-btn[data-unit="kg"]');
  await page.waitForTimeout(1000);
  const kgValue = await page.locator('#card-1rm-squat').textContent();
  console.log('Value in kg after toggle:', kgValue.trim());
  
  // Check if unit labels changed
  const unitTag = await page.locator('#unit-squat').textContent();
  console.log('Unit tag after toggle:', unitTag.trim());
  
  await page.click('.unit-btn[data-unit="lbs"]');
  await page.waitForTimeout(500);
  const backToLbs = await page.locator('#card-1rm-squat').textContent();
  console.log('Back to lbs:', backToLbs.trim());
  
  // 8. Check percentage table values
  await page.evaluate(() => { document.getElementById('squat').value = '315'; });
  await page.click('button:has-text("Calculate 1RM")');
  await page.waitForTimeout(500);
  const tableRows = await page.locator('#pct-body tr').count();
  console.log('=== TEST 8: Percentage table ===');
  console.log('Table rows count:', tableRows);
  
  // Check 100% row equals 1RM
  const firstRow = await page.locator('#pct-body tr:first-child td:nth-child(2)').textContent();
  console.log('100% row weight:', firstRow.trim());
  
  // Check 50% row
  const lastRow = await page.locator('#pct-body tr:last-child td:nth-child(2)').textContent();
  console.log('50% row weight:', lastRow.trim());
  
  // 9. Mobile view
  await page.setViewportSize({ width: 375, height: 812 });
  await page.waitForTimeout(300);
  const mobileVisible = await page.locator('header').isVisible();
  const mobileInput = await page.locator('#squat').isVisible();
  console.log('=== TEST 9: Mobile view ===');
  console.log('Header visible at 375px:', mobileVisible);
  console.log('Squat input visible at 375px:', mobileInput);
  
  // 10. CTA link
  const ctaLink = await page.locator('.cta-btn').getAttribute('href');
  console.log('=== TEST 10: CTA link ===');
  console.log('CTA href:', ctaLink);
  
  // 11. Console errors
  console.log('=== TEST 11: Console errors ===');
  console.log('Console errors:', errors.length === 0 ? 'NONE' : errors);
  
  // Extra: Clear button
  await page.click('button:has-text("Clear")');
  await page.waitForTimeout(300);
  const resultsAfterClear = await page.locator('#results.visible').isVisible();
  const squatAfterClear = await page.evaluate(() => document.getElementById('squat').value);
  console.log('=== EXTRA: Clear button ===');
  console.log('Results visible after clear:', resultsAfterClear);
  console.log('Squat value after clear:', squatAfterClear);
  
  // Extra: Enter key
  await page.evaluate(() => { document.getElementById('squat').value = '225'; });
  await page.locator('#squat').press('Enter');
  await page.waitForTimeout(500);
  const resultsAfterEnter = await page.locator('#results.visible').isVisible();
  console.log('=== EXTRA: Enter key ===');
  console.log('Results after Enter key:', resultsAfterEnter);
  
  // Extra: Verify 315lb -> 1RM calculation manually
  // Epley: 315 * (1 + 5/30) = 315 * 1.167 = 367.5
  // Brzycki: 315 * 36/(37-5) = 315 * 36/32 = 354.375
  // Lombardi: 315 * 5^0.1 = 315 * 1.1487 = 361.8
  // Average = (367.5 + 354.375 + 361.8) / 3 = 361.225
  console.log('=== EXTRA: Math verification ===');
  console.log('Expected 1RM for 315x5: ~361.2');
  const calc1RM = await page.locator('#card-1rm-squat').textContent();
  console.log('Actual displayed:', calc1RM.trim());
  
  await browser.close();
  console.log('\n=== ALL TESTS COMPLETE ===');
})();
