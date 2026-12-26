/** Picks 'Light', 'Dark' or 'System' with the header's theme button, which goes round the three. */
export async function pickTheme(page, label) {
  const button = page.locator('header button[aria-label^="Theme:"]');
  for (let i = 0; i < 3 && !(await button.getAttribute('aria-label')).startsWith('Theme: ' + label); i++) {
    await button.click();
    await page.waitForTimeout(60);
  }
}
