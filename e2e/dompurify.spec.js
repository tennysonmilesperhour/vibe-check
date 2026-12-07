import { test, expect } from '@playwright/test';

test('template expressions stay removed after sanitized HTML is reparsed', async ({ page }) => {
  await page.addScriptTag({ path: 'node_modules/dompurify/dist/purify.js' });
  const result = await page.evaluate(() => {
    const payloads = [
      '<form><div>{</form><form>{7*7}</form>}',
      '<b><i>}<x></x>}{</i>{7*7}</b>}',
      '<p>{{7*7}}</p>',
    ];
    const reparsed = payloads.map((html) => {
      const host = document.createElement('div');
      host.innerHTML = window.DOMPurify.sanitize(html, { SAFE_FOR_TEMPLATES: true });
      return host.textContent;
    });
    return { reparsed, safe: window.DOMPurify.sanitize('<p><strong>Safe text</strong></p>') };
  });
  for (const text of result.reparsed) expect(text).not.toContain('{{');
  expect(result.safe).toBe('<p><strong>Safe text</strong></p>');
});
