# Project 04 — Live Weather Dashboard

A responsive weather dashboard that searches for a city and displays current weather conditions with a five-day forecast.

## Features
- City lookup using the Open-Meteo Geocoding API.
- Live weather data using the Open-Meteo Forecast API.
- JavaScript `fetch`, `async/await`, and JSON parsing.
- Dynamic DOM rendering for current conditions and five forecast cards.
- Input validation, loading state, city-not-found message, and network/API error handling.
- Remembers the last searched city with localStorage.
- Responsive layout for desktop and mobile.
- No API key required.

## Files
- `index.html` — page structure
- `style.css` — responsive design and visual states
- `script.js` — API requests, validation, and rendering

## Run locally
Open `index.html` with VS Code Live Server, or use any local static web server.

## APIs
- Open-Meteo Geocoding: https://geocoding-api.open-meteo.com/
- Open-Meteo Forecast: https://open-meteo.com/en/docs

## Error handling
The app checks each response's `ok` status before parsing JSON. It validates empty and invalid input, displays a clear message when a city cannot be found, catches network/API errors, and restores the search button after loading.

Weather data is provided by Open-Meteo.