# 🐑 Farouk — فاروق

A website for selling sheep for Eid al-Adha in Algeria. Buyers can pay in **interest-free installments** and **reserve** their sheep online.
The site is in Arabic and French.

## What it does
- **Sheep catalogue**: filter by breed (Ouled Djellal, Rembi, Hamra, Sidaoun, D'man, Berbère), by price and by availability. Each sheep shows its weight, age and price, and whether it is available, reserved or sold.
- **Installment calculator**: no interest, a minimum down payment of 30%, and a full schedule of monthly payments that all finish before Eid.
- **Reservation form**: name, phone (checked as an Algerian number), wilaya (all 58), delivery or pickup, and how the deposit is paid (BaridiMob / CCP / cash). Each order gets a number like `FRK-XXXXXX`.
- **Orders arrive on WhatsApp**: when the form is sent, WhatsApp opens with the full order already written, addressed to your number.
- **"My orders"**: buyers can see the orders they sent from their phone and send them again.
- Countdown to Eid, FAQ, contact buttons and a floating WhatsApp button. Works well on phones.

## Customise (no coding needed)
| File | What to change |
|------|----------------|
| `js/config.js` | Your **WhatsApp number**, phone, date of Eid, minimum down payment, number of months, delivery prices, home wilaya |
| `js/data.js` | Your **sheep**: add or remove them, change prices, mark them `reserved` / `sold`, add real photos (`photo: "assets/sheep-101.jpg"`) |
| `js/i18n.js` | All texts in Arabic and French |

### Optional: save every order to a Google Sheet
Set `orderEndpoint` in `js/config.js` to the URL of a Google Apps Script web app (or a service like Formspree). Every order is then also sent there as JSON.

## Put it online (free)
**GitHub Pages:** Settings → Pages → Source: *Deploy from a branch* → `main` / root.
GitHub Pages only works on private repositories with a paid GitHub plan. You can make the repository public, or use **Netlify** or **Cloudflare Pages**: connect the repository there, and no build step is needed.

## Run locally
Open `index.html` in a browser. Nothing to install.
