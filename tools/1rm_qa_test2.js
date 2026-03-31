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

  await page.goto('http://localhost:8080/1rm-calculator.html');
  await page.waitForLoadState('networkidle');
  console.log('=== TEST 1: Page loaded ===');
  
  // 2. Zero values
  await page.evaluate(() => { document.getElementById('squat').value = '0'; });
  await page.click('button:has-text("Calculate 1RM")');
  await page.waitForTimeout(500);
  const zeroResultsVisible = await page.locator('#results.visible').isVisible();
  const zeroCardText = await page.locator('.lift-result-card:first-child').textContent();
  console.log('=== TEST 2: Zero values ===');
  console.log('Results visible:', zeroResultsVisible);
  console.log('First card text:', zeroCardText.trim().substring(0, 50));
  
  // 3. Negative numbers - HTML number inputs should reject but let's see
  await page.evaluate(() => { document.getElementById('squat').value = '-100'; });
  await page.click('button:has-text("Calculate 1RM")');
  await page.waitForTimeout(500);
  const negValue = await page.evaluate(() => document.getElementById('squat').value);
  console.log('=== TEST 3: Negative numbers ===');
  console.log('Negative value in field:', negValue);
  
  // 4. Decimals
  await page.evaluate(() => { document.getElementById('squat').value = '225.5'; });
  await page.evaluate(() => { document.getElementById('bench').value = '185.5'; });
  await page.click('button:has-text("Calculate 1RM")');
  await page.waitForTimeout(1000);
  const firstCard = await page.locator('.lift-result-card:first-child').textContent();
  console.log('=== TEST 4: Decimals ===');
  console.log('First card with decimal input:', firstCard.trim().substring(0, 50));
  
  // 5. Large numbers
  await page.evaluate(() => { document.getElementById('squat').value = '9999'; });
  await page.evaluate(() => { document.getElementById('bench').value = '8888'; });
  await page.evaluate(() => { document.getElementById('deadlift').value = '7777'; });
  await page.click('button:has-text("Calculate 1RM")');
  await page.waitForTimeout(1000);
  const largeCard = await page.locator('.lift-result-card:first-child').textContent();
  console.log('=== TEST 5: Large numbers ===');
  console.log('Squat card with 9999:', largeCard.trim().substring(0, 60));
  
  // 6. lbs/kg toggle
  await page.evaluate(() => { document.getElementById('squat').value = '315'; });
  await page.click('button:has-text("Calculate 1RM")');
  await page.waitForTimeout(500);
  const lbsText = await page.locator('.lift-result-card:first-child').textContent();
  console.log('=== TEST 6: Unit toggle ===');
  console.log('LBS text:', lbsText.trim().substring(0, 40));
  
  await page.click('.unit-btn[data-unit="kg"]');
  await page.waitForTimeout(1000);
  const kgText = await page.locator('.lift-result-card:first-child').textContent();
  const unitTag = await page.locator('#unit-squat').textContent();
  console.log('KG text after toggle:', kgText.trim().substring(0, 40));
  console.log('Unit tag:', unitTag.trim());
  
  // 7. Percentage table check
  const tableRows = await page.locator('#pct-body tr').count();
  const pct100 = await page.locator('#pct-body tr:first-child td:nth-child(2)').textContent();
  const pct50 = await page.locator('#pct-body tr:last-child td:nth-child(2)').textContent();
  console.log('=== TEST 7: Percentage table ===');
  console.log('Table rows:', tableRows);
  console.log('100% row:', pct100.trim());
  console.log('50% row:', pct50.trim());
  
  // 8. Mobile view
  await page.setViewportSize({ width: 375, height: 812 });
  await page.waitForTimeout(300);
  const mobileHeader = await page.locator('header').isVisible();
  const mobileSquatInput = await page.locator('#squat').isVisible();
  console.log('=== TEST 8: Mobile view ===');
  console.log('Header at 375px:', mobileHeader);
  console.log('Squat input at 375px:', mobileSquatInput);
  
  // 9. CTA link
  const ctaHref = await page.locator('.cta-btn').getAttribute('href');
  console.log('=== TEST 9: CTA link ===');
  console.log('CTA href:', ctaHref);
  
  // 10. Console errors
  console.log('=== TEST 10: Console errors ===');
  console.log('Errors:', errors.length === 0 ? 'NONE' : errors.join(', '));
  
  // 11. Clear button
  await page.evaluate(() => { window.scrollTo = () => {}; }); // mock scroll
  await page.click('button:has-text("Clear")');
  await page.waitForTimeout(300);
  const visibleAfterClear = await page.locator('#results.visible').isVisible();
  console.log('=== TEST 11: Clear button ===');
  console.log('Results visible after clear:', visibleAfterClear);
  
  // 12. Enter key
  await page.evaluate(() => { document.getElementById('squat').value = '225'; });
  await page.locator('#squat').press('Enter');
  await page.waitForTimeout(500);
  const visibleAfterEnter = await page.locator('#results.visible').isVisible();
  console.log('=== TEST 12: Enter key ===');
  console.log('Results visible after Enter:', visibleAfterEnter);
  
  // 13. Math check - 315 * 5 reps -> expected 1RM ~361
  await page.evaluate(() => { document.getElementById('squat').value = '315'; });
  await page.click('button:has-text("Calculate 1RM")');
  await page.waitForTimeout(500);
  const mathCheck = await page.locator('.lift-result-card:first-child').textContent();
  console.log('=== TEST 13: Math check (315x5 = ~361) ===');
  console.log('Card text:', mathCheck.trim().substring(0, 50));
  
  await browser.close();
  console.log('\n=== ALL TESTS COMPLETE ===');
})();
