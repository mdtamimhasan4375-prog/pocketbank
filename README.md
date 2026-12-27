# PocketBank — Mobile Banking

Website #133 in the professional websites pipeline. Original fictional brand:
a mobile-first bank for Bangladesh with Current, Savings (6.75%) and Student
accounts.

## Pages
- `index.html` — hero with live phone preview (balance hide/show), services,
  savings growth calculator, reviews, security, FAQ, newsletter
- `dashboard.html` — the app: total balance + 3 accounts, money in/out KPIs,
  spending insights, notifications; Send & request (saved people, favourites,
  fees, confirm modal, PB reference, own-account moves, request pay/decline);
  Bills & recharge (due bills, 5 bill categories, any-operator recharge);
  Cards (freeze, online/ATM/contactless switches, daily-limit slider, PIN
  change, report lost + replacement); Savings goals (create/add/withdraw/
  delete); Activity (search/filter/sort, detail modal with repeat, CSV
  statement, print); Settings (profile, password, preferences, reset, logout)
- `products.html` — 3 accounts with sort + deposit growth calculator table
- `cards.html` — Debit / Virtual / Platinum cards, apply adds the card to the app
- `fees.html` — 18 fees & limits, searchable and filterable
- `about.html`, `faq.html`, `contact.html`
- `login.html`, `signup.html`, `forgot.html` (6-digit reset code)

## Front-end behaviour
Static HTML/CSS/JS, GitHub Pages compatible, phone-responsive, dark/light
theme. Accounts, balances, transactions, contacts, cards, goals, requests,
bills and notifications persist per user in `localStorage`. Passwords are
stored only as salted hashes and never sent anywhere.

Design: royal blue + lime on sky, phone-first rounded cards — distinct from
the emerald/coral SendSwift and dark-terminal MarketPulse. Photography: 15
free-license Pexels photos in `images/` (see `images/SOURCES.md`), visually
audited, no hotlinking.
