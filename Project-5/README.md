# Project 05 — Goods & Co. Mini E-Commerce App

A responsive mini shop with a product catalogue, interactive shopping cart and demonstration-only checkout preview.

## Features
- Eight made-up products stored as JavaScript objects in an array.
- Product cards generated dynamically from the data array.
- Add to bag, increase/decrease quantity, and remove items.
- Live item count, line totals, subtotal, delivery fee and grand total.
- Cart state saved in localStorage and restored after reload.
- Native dialog modal showing an order summary.
- INR currency formatting using `toLocaleString('en-IN', { style: 'currency', currency: 'INR' })`.
- Delivery fee is ₹40 when subtotal is below ₹500; delivery is free at ₹500 or above.
- Responsive layout for desktop and mobile.

## Files
- `index.html` — page structure and checkout dialog
- `style.css` — responsive shop, cart and modal styling
- `script.js` — product data, dynamic rendering and cart state
- `README.md` — project information

## Run locally
Open `index.html` with VS Code Live Server, or use any local static web server.

## Checkout note
This is a learning and portfolio demonstration only. It does not collect payment details, process payments or place real orders.

## How totals are calculated
The subtotal is calculated with `reduce()` by multiplying each product's numeric price by its quantity. A ₹40 delivery fee is added when the subtotal is greater than ₹0 and less than ₹500. Orders with a subtotal of ₹500 or more receive free delivery.