# HIDDEN LABEL — Telegram Mini App starter

A bilingual (RU/PL), luxury black-and-gold Telegram Mini App starter for **lawful, age-appropriate products**.
It includes a catalog, product detail, cart, Telegram profile display, and a protected admin API for product management.

## Requirements
- Node.js 20+
- A Telegram bot created with `@BotFather`
- HTTPS hosting for the Mini App URL
- A private server-side `BOT_TOKEN`
- Set `ADMIN_TELEGRAM_IDS` to your own Telegram numeric user ID(s)

## Run locally
```bash
cp .env.example .env
npm install
npm run dev
```
Open `http://localhost:3000` in a browser for UI preview. Telegram identity verification requires opening it from Telegram.

## Configure Telegram
1. Create a bot with `@BotFather`.
2. Set its Web App URL to your deployed HTTPS URL using BotFather's menu/button configuration.
3. Set `WEBAPP_URL` and `BOT_TOKEN` in the server environment.
4. Never paste the bot token into frontend code or public chats.

## Deploy
Deploy this Node app to a host that supports Node.js. Configure the environment variables and HTTPS.
The app serves the frontend and API from the same origin.

## Admin
The admin API checks Telegram `initData` server-side and allows only IDs in `ADMIN_TELEGRAM_IDS`.
For the first test, open the app in Telegram using an account whose numeric ID is listed there.
The admin UI is intentionally simple: add/edit/delete product records.

## Important
- This is a starter, not a payment processor or legal compliance package.
- It does not include payment collection, shipping integrations, or regulated-product workflows.
- Only list products that may lawfully be offered to your intended customers. Follow local consumer, tax, privacy, and product-safety rules.
- Telegram `initData` is validated on the server. Do not trust client-supplied user IDs.
