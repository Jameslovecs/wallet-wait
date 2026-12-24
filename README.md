# Wallet, Wait! / 钱包请等等

[Open the app](https://jameslovecs.github.io/wallet-wait/)

A quick check before buying clothes, eating out or making another discretionary purchase. English is the default. Choose 中文 for Simplified Chinese. Select a currency and enter both amounts in that currency. Changing currency only changes labels.

## Run locally

Clone this repository and run the following command from its root.

```sh
python3 -m http.server 8000 --bind 127.0.0.1
```

Open http://127.0.0.1:8000/ in a browser. No build, accounts, API keys or server database are required.

## Scoring

Use spending money remaining after bills and essentials. Multiply the fraction of that budget left after purchase by 50 and round to the nearest integer, with a floor of zero. Need adds 0, 15 or 30. Expected wears, meal occasion or time spent considering the purchase adds 0, 10 or 20 from left to right. A purchase above budget caps the total at 29, including when the budget is zero.

75 or more suggests buying, 50–74 suggests pausing, and lower scores suggest waiting. These are subjective prompts for discretionary purchases. The app does not track actual spending or subtract earlier checks from the budget.

## Privacy

Language, currency and up to 50 checks including amounts are stored in browser local storage on this origin. Delete individual entries in History or clear site data. Avoid shared browsers for private amounts. The X link opens a draft with category, score, verdict and site URL. It omits the amounts. No analytics.

## Browser tests

With Node.js and Google Chrome installed, run the local server above, then in another terminal run

```sh
npm install --no-save --package-lock=false playwright-core
node tests/browser.cjs http://127.0.0.1:8000/
```

## Publish

Use GitHub Pages in Settings → Pages. Select Deploy from a branch, main and / (root). Push changes to main to redeploy. All published source is public. Keep credentials and personal data out of the repository.
