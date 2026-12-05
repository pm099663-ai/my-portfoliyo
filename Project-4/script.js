const GEOCODING_API = "https://geocoding-api.open-meteo.com/v1/search";
const FORECAST_API = "https://api.open-meteo.com/v1/forecast";

const form = document.getElementById("search-form");
const cityInput = document.getElementById("city-input");
const searchButton = document.getElementById("search-button");
const statusBox = document.getElementById("status");
const weatherContent = document.getElementById("weather-content");

const weatherTypes = {
  0: { label: "Clear", symbol: "☀" },
  1: { label: "Mostly clear", symbol: "🌤" },
  2: { label: "Partly cloudy", symbol: "⛅" },
  3: { label: "Cloudy", symbol: "☁" },
  45: { label: "Foggy", symbol: "≋" },
  48: { label: "Rime fog", symbol: "≋" },
  51: { label: "Light drizzle", symbol: "☂" },
  53: { label: "Drizzle", symbol: "☂" },
  55: { label: "Heavy drizzle", symbol: "☂" },
  61: { label: "Light rain", symbol: "☂" },
  63: { label: "Rain", symbol: "☂" },
  65: { label: "Heavy rain", symbol: "☂" },
  71: { label: "Light snow", symbol: "❄" },
  73: { label: "Snow", symbol: "❄" },
  75: { label: "Heavy snow", symbol: "❄" },
  80: { label: "Rain showers", symbol: "☂" },
  81: { label: "Showers", symbol: "☂" },
  82: { label: "Heavy showers", symbol: "☂" },
  95: { label: "Thunderstorm", symbol: "ϟ" },
  96: { label: "Thunderstorm with hail", symbol: "ϟ" },
  99: { label: "Thunderstorm with hail", symbol: "ϟ" }
};

function getWeatherType(code) {
  return weatherTypes[code] || { label: "Variable conditions", symbol: "◌" };
}

async function findCity(name) {
  const url = `${GEOCODING_API}?count=1&language=en&format=json&name=${encodeURIComponent(name)}`;
  const response = await fetch(url);
  if (!response.ok) throw new Error("The city search service is not responding. Please try again.");
  const data = await response.json();
  if (!data.results || data.results.length === 0) {
    throw new Error("City not found. Check the spelling and try another city.");
  }
  const city = data.results[0];
  return { name: city.name, country: city.country || "", latitude: city.latitude, longitude: city.longitude };
}

async function getWeather(latitude, longitude) {
  const params = new URLSearchParams({
    latitude,
    longitude,
    current: "temperature_2m,relative_humidity_2m,apparent_temperature,weather_code,wind_speed_10m",
    daily: "weather_code,temperature_2m_max,temperature_2m_min",
    forecast_days: "5",
    timezone: "auto"
  });
  const response = await fetch(`${FORECAST_API}?${params}`);
  if (!response.ok) throw new Error("Could not load the weather forecast. Please try again.");
  return response.json();
}

function makeElement(tag, className, text) {
  const element = document.createElement(tag);
  if (className) element.className = className;
  if (text !== undefined) element.textContent = text;
  return element;
}

function renderWeather(city, weather) {
  const current = weather.current;
  const currentType = getWeatherType(current.weather_code);
  const wrapper = document.createDocumentFragment();

  const heading = makeElement("div", "weather-heading");
  const headingText = makeElement("div");
  headingText.append(makeElement("h2", "", `${city.name}${city.country ? ", " + city.country : ""}`));
  headingText.append(makeElement("p", "", "Current conditions · Local time"));
  heading.append(headingText);
  heading.append(makeElement("p", "", new Date().toLocaleDateString(undefined, { weekday: "long", month: "short", day: "numeric" })));
  wrapper.append(heading);

  const card = makeElement("div", "current-card");
  const main = makeElement("div", "current-main");
  main.append(makeElement("div", "weather-symbol", currentType.symbol));
  const tempBlock = makeElement("div");
  tempBlock.append(makeElement("div", "temperature", `${Math.round(current.temperature_2m)}°`));
  tempBlock.append(makeElement("div", "condition", currentType.label));
  tempBlock.append(makeElement("div", "feels", `Feels like ${Math.round(current.apparent_temperature)}°C`));
  main.append(tempBlock);
  card.append(main);

  const metrics = makeElement("div", "metrics");
  [
    ["Humidity", `${current.relative_humidity_2m}%`],
    ["Wind speed", `${Math.round(current.wind_speed_10m)} km/h`]
  ].forEach(([label, value]) => {
    const metric = makeElement("div", "metric");
    metric.append(makeElement("span", "", label), makeElement("strong", "", value));
    metrics.append(metric);
  });
  card.append(metrics);
  wrapper.append(card);

  wrapper.append(makeElement("h3", "section-title", "Next 5 days"));
  const grid = makeElement("div", "forecast-grid");
  weather.daily.time.forEach((date, index) => {
    const type = getWeatherType(weather.daily.weather_code[index]);
    const day = new Date(`${date}T12:00:00`).toLocaleDateString(undefined, { weekday: "short" });
    const forecastCard = makeElement("article", "forecast-card");
    forecastCard.append(makeElement("div", "forecast-day", day));
    forecastCard.append(makeElement("div", "forecast-symbol", type.symbol));
    forecastCard.append(makeElement("div", "forecast-label", type.label));
    const temps = makeElement("div", "forecast-temps");
    temps.append(document.createTextNode(`${Math.round(weather.daily.temperature_2m_max[index])}°`));
    temps.append(makeElement("span", "", `${Math.round(weather.daily.temperature_2m_min[index])}°`));
    forecastCard.append(temps);
    grid.append(forecastCard);
  });
  wrapper.append(grid);

  weatherContent.replaceChildren(wrapper);
}

function setStatus(message, type = "") {
  statusBox.textContent = message;
  statusBox.className = `status ${type}`.trim();
}

async function searchWeather(cityName) {
  const trimmedName = cityName.trim();
  if (!trimmedName) {
    setStatus("Please enter a city name before searching.", "error");
    cityInput.focus();
    return;
  }
  if (!/[a-zA-ZÀ-ÿ]/.test(trimmedName)) {
    setStatus("Enter a valid city name using letters.", "error");
    cityInput.focus();
    return;
  }

  searchButton.disabled = true;
  searchButton.textContent = "Loading...";
  setStatus("Finding your city and fetching live weather...");
  try {
    const city = await findCity(trimmedName);
    const weather = await getWeather(city.latitude, city.longitude);
    renderWeather(city, weather);
    localStorage.setItem("weathernow-last-city", city.name);
    setStatus(`Weather updated for ${city.name}.`, "success");
  } catch (error) {
    setStatus(error instanceof TypeError ? "Network problem. Check your internet connection and try again." : error.message, "error");
  } finally {
    searchButton.disabled = false;
    searchButton.innerHTML = 'Search <span aria-hidden="true">→</span>';
  }
}

form.addEventListener("submit", (event) => {
  event.preventDefault();
  searchWeather(cityInput.value);
});

const lastCity = localStorage.getItem("weathernow-last-city");
if (lastCity) {
  cityInput.value = lastCity;
  searchWeather(lastCity);
}