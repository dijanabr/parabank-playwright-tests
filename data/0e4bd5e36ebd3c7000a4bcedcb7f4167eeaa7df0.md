# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: bugs/knownIssues.spec.ts >> BUG-02: transfer with a negative amount should be rejected
- Location: tests/bugs/knownIssues.spec.ts:22:1

# Error details

```
Test timeout of 60000ms exceeded while setting up "registeredUser".
```

```
Error: locator.click: Test timeout of 60000ms exceeded.
Call log:
  - waiting for locator('#leftPanel').getByRole('link', { name: 'Register', exact: true })

```

# Page snapshot

```yaml
- generic [ref=e3]:
  - banner [ref=e4]:
    - heading "Error 1015" [level=1] [ref=e5]
    - generic [ref=e6]: "Ray ID: a65b894d68ebc65e •"
    - generic [ref=e7]: 2026-12-06 13:11:25 UTC
    - heading "You are being rate limited" [level=2] [ref=e8]
  - generic [ref=e10]:
    - heading "What happened?" [level=2] [ref=e11]
    - paragraph [ref=e12]: The owner of this website (parabank.parasoft.com) has banned you temporarily from accessing this website.
    - paragraph [ref=e13]:
      - text: Please see
      - link "this troubleshooting page" [ref=e14] [cursor=pointer]:
        - /url: https://developers.cloudflare.com/support/troubleshooting/http-status-codes/cloudflare-1xxx-errors/error-1015/
      - text: for more details.
  - generic [ref=e16]:
    - text: Was this page helpful?
    - button "Yes" [ref=e17] [cursor=pointer]
    - button "No" [ref=e18] [cursor=pointer]
  - paragraph [ref=e20]:
    - generic [ref=e21]:
      - text: "Cloudflare Ray ID:"
      - strong [ref=e22]: a65b894d68ebc65e
    - text: •
    - generic [ref=e23]:
      - text: "Your IP:"
      - button "Click to reveal" [ref=e24] [cursor=pointer]
      - text: •
    - generic [ref=e25]:
      - text: Performance & security by
      - link "Cloudflare" [ref=e26] [cursor=pointer]:
        - /url: https://www.cloudflare.com/5xx-error-landing
```

# Test source

```ts
  1  | import { Locator, Page } from '@playwright/test';
  2  | 
  3  | export default class BasePage {
  4  |     public page: Page;
  5  |     public pageTitle: Locator;
  6  | 
  7  |     constructor(page: Page) {
  8  |         this.page = page;
  9  |         this.pageTitle = page.locator('#rightPanel').getByRole('heading').first();
  10 |     }
  11 | 
  12 |     public async navigateTo(url: string) {
  13 |         await this.page.goto(url);
  14 |     }
  15 | 
  16 |     public async reloadPage() {
  17 |         await this.page.reload();
  18 |     }
  19 | 
  20 |     public async clickElement(element: Locator) {
> 21 |         await element.click();
     |                       ^ Error: locator.click: Test timeout of 60000ms exceeded.
  22 |     }
  23 | 
  24 |     public async fillValue(element: Locator, value: string) {
  25 |         await element.fill(value);
  26 |     }
  27 | 
  28 |     public async openMenuLink(name: string) {
  29 |         await this.clickElement(this.page.locator('#leftPanel').getByRole('link', { name, exact: true }));
  30 |     }
  31 | }
  32 | 
```