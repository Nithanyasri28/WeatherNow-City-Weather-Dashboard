/* WeatherNow - Week 4
   Live weather from the free Open-Meteo API (no API key needed).
   Temperatures are stored in Celsius and converted only when displayed. */

/* ---------- 1. Settings ---------- */
const GEOCODING_URL = "https://geocoding-api.open-meteo.com/v1/search";
const FORECAST_URL = "https://api.open-meteo.com/v1/forecast";
const DEFAULT_CITY = "Chennai";      // loaded when the page opens
const REQUEST_TIMEOUT_MS = 10000;    // stop waiting after 10 seconds

// localStorage key names
const SAVED_KEY = "weathernow.savedCities";
const LAST_KEY = "weathernow.lastCity";
const UNIT_KEY = "weathernow.unit";

/* ---------- 2. Sample data (Week 2) ----------
   Only used until the first live result arrives, or if it cannot be loaded.
   The page labels it as sample data. All temperatures are in Celsius. */
const sampleWeather = {
  current: {
    city: "Chennai, India",
    date: "2026-12-05",
    temperature: 29,
    condition: "Partly cloudy",
    humidity: 68,
    windSpeed: 14 // km/h
  },
  daily: [
    { date: "2026-12-06", condition: "Sunny",         max: 31, min: 24 },
    { date: "2026-12-07", condition: "Partly cloudy", max: 30, min: 24 },
    { date: "2026-12-08", condition: "Rainy",         max: 27, min: 23 },
    { date: "2026-12-09", condition: "Stormy",        max: 26, min: 22 },
    { date: "2026-12-10", condition: "Cloudy",        max: 28, min: 23 },
    { date: "2026-12-11", condition: "Partly cloudy", max: 30, min: 24 },
    { date: "2026-12-12", condition: "Sunny",         max: 32, min: 25 }
  ]
};

/* ---------- 3. Weather codes ----------
   Open-Meteo sends a number for the weather. Each code maps to [description, emoji]. */
const weatherCodes = {
  0:  ["Clear sky", "☀️"],
  1:  ["Mainly clear", "🌤️"],
  2:  ["Partly cloudy", "⛅"],
  3:  ["Overcast", "☁️"],
  45: ["Fog", "🌫️"],
  48: ["Fog", "🌫️"],
  51: ["Light drizzle", "🌦️"],
  53: ["Drizzle", "🌦️"],
  55: ["Heavy drizzle", "🌦️"],
  56: ["Freezing drizzle", "🌧️"],
  57: ["Freezing drizzle", "🌧️"],
  61: ["Light rain", "🌧️"],
  63: ["Rain", "🌧️"],
  65: ["Heavy rain", "🌧️"],
  66: ["Freezing rain", "🌧️"],
  67: ["Freezing rain", "🌧️"],
  71: ["Light snow", "❄️"],
  73: ["Snow", "❄️"],
  75: ["Heavy snow", "❄️"],
  77: ["Snow grains", "🌨️"],
  80: ["Light rain showers", "🌦️"],
  81: ["Rain showers", "🌧️"],
  82: ["Heavy rain showers", "🌧️"],
  85: ["Snow showers", "🌨️"],
  86: ["Heavy snow showers", "🌨️"],
  95: ["Thunderstorm", "⛈️"],
  96: ["Thunderstorm with hail", "⛈️"],
  99: ["Thunderstorm with hail", "⛈️"]
};

/* ---------- 4. State and page elements ---------- */
let unit = "C";                    // "C" for Celsius or "F" for Fahrenheit
let weather = sampleWeather;       // the data currently shown on screen
let isLive = false;                // true once real data has been loaded
let isLoading = false;             // true while a search is running

const searchForm = document.getElementById("search-form");
const cityInput = document.getElementById("city-input");
const searchButton = document.getElementById("search-button");
const searchMessage = document.getElementById("search-message");
const unitToggle = document.getElementById("unit-toggle");
const unitOptionC = document.getElementById("unit-option-c");
const unitOptionF = document.getElementById("unit-option-f");
const forecastList = document.getElementById("forecast-list");
const dashboard = document.getElementById("dashboard");
const dataSource = document.getElementById("data-source");

const saveButton = document.getElementById("save-button");
const saveMessage = document.getElementById("save-message");
const savedList = document.getElementById("saved-list");
const savedEmpty = document.getElementById("saved-empty");

let currentLocation = null;        // { name, latitude, longitude } of the live city on screen
let savedCities = [];

/* ---------- Storage (Week 4) ---------- */

// Returns null if storage is blocked, empty or holds broken JSON
function readStorage(key) {
  try {
    return JSON.parse(localStorage.getItem(key));
  } catch (error) {
    return null;
  }
}

// Returns false if the browser would not store the value
function writeStorage(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch (error) {
    return false;
  }
}

function isValidLocation(item) {
  return Boolean(item) &&
    typeof item.name === "string" && item.name.trim() !== "" &&
    Number.isFinite(item.latitude) && Math.abs(item.latitude) <= 90 &&
    Number.isFinite(item.longitude) && Math.abs(item.longitude) <= 180;
}

// Same full name (ignoring case) or practically the same coordinates
function isSameCity(a, b) {
  return a.name.toLowerCase() === b.name.toLowerCase() ||
    (Math.abs(a.latitude - b.latitude) < 0.01 && Math.abs(a.longitude - b.longitude) < 0.01);
}

// Loads the list, skipping anything invalid or repeated
function loadSavedCities() {
  const stored = readStorage(SAVED_KEY);
  if (!Array.isArray(stored)) return [];

  return stored.filter(isValidLocation).filter(function (city, index, list) {
    return list.findIndex(function (other) { return isSameCity(city, other); }) === index;
  });
}

/* ---------- Saved cities (Week 4) ---------- */

// textContent keeps city names from being treated as HTML
function createButton(className, text, label, onClick) {
  const button = document.createElement("button");
  button.type = "button";
  button.className = className;
  button.textContent = text;
  button.setAttribute("aria-label", label);
  button.addEventListener("click", onClick);
  return button;
}

function renderSavedCities() {
  savedList.textContent = "";
  savedEmpty.hidden = savedCities.length > 0;

  savedCities.forEach(function (city, index) {
    const item = document.createElement("li");
    item.className = "chip";
    item.append(
      createButton("chip-city", city.name, "Show weather for " + city.name, function () {
        loadSavedCity(city);
      }),
      createButton("chip-remove", "✕", "Remove " + city.name, function () {
        removeCity(index);
      })
    );
    savedList.appendChild(item);
  });
}

function saveCurrentCity() {
  if (!currentLocation) return;

  if (savedCities.some(function (city) { return isSameCity(city, currentLocation); })) {
    saveMessage.textContent = currentLocation.name + " is already saved.";
    return;
  }

  savedCities.push(currentLocation);
  const stored = writeStorage(SAVED_KEY, savedCities);
  renderSavedCities();
  saveMessage.textContent = stored
    ? "Saved " + currentLocation.name + "."
    : "Saved for now, but your browser is blocking storage.";
}

function removeCity(index) {
  const removed = savedCities.splice(index, 1)[0];
  const stored = writeStorage(SAVED_KEY, savedCities);
  renderSavedCities();
  saveMessage.textContent = stored
    ? "Removed " + removed.name + "."
    : "Removed for now, but your browser is blocking storage.";

  // Keep keyboard users in a sensible place
  const buttons = savedList.querySelectorAll(".chip-city");
  const next = buttons[Math.min(index, buttons.length - 1)];
  (next || cityInput).focus();
}

/* ---------- 5. Helper functions ---------- */

// Formula: F = C * 9 / 5 + 32
function toFahrenheit(c) {
  return c * 9 / 5 + 32;
}

// Rounds a Celsius value for display in the selected unit (the stored value never changes)
function formatTemperature(celsius) {
  const value = unit === "F" ? toFahrenheit(celsius) : celsius;
  return Math.round(value) + "°";
}

// Accepts an Open-Meteo number (like 63) or a text condition (like "Rainy") and returns an emoji.
function getWeatherEmoji(condition) {
  // A number: look it up in the weather code table
  if (typeof condition === "number") {
    return weatherCodes[condition] ? weatherCodes[condition][1] : "🌡️";
  }

  // Text (used by the sample data). Order matters: "partly cloudy" is checked before "cloudy".
  const text = String(condition).toLowerCase();

  if (text.includes("partly")) return "⛅";
  if (text.includes("storm") || text.includes("thunder")) return "⛈️";
  if (text.includes("snow")) return "❄️";
  if (text.includes("rain") || text.includes("shower") || text.includes("drizzle")) return "🌧️";
  if (text.includes("fog")) return "🌫️";
  if (text.includes("cloud") || text.includes("overcast")) return "☁️";
  if (text.includes("sun") || text.includes("clear")) return "☀️";
  return "🌡️"; // default for unknown conditions
}

// Turns a weather code into words users can read, e.g. 63 -> "Rain"
function getWeatherDescription(code) {
  return weatherCodes[code] ? weatherCodes[code][0] : "Unknown conditions";
}

// "2026-12-06" -> "Sun". Adding T00:00:00 keeps the date in local time.
function getDayName(dateString) {
  return new Date(dateString + "T00:00:00").toLocaleDateString("en-US", { weekday: "short" });
}

function getLongDate(dateString) {
  return new Date(dateString + "T00:00:00").toLocaleDateString("en-GB", {
    weekday: "long", day: "numeric", month: "long"
  });
}

// Creates an Error that carries a short code so the catch block can choose the right message
function createError(code, message) {
  const error = new Error(message);
  error.code = code;
  return error;
}

/* ---------- 6. Talking to the API ---------- */

// Downloads JSON from a URL. Throws if the server replies with an error status.
async function fetchJson(url) {
  const controller = new AbortController();
  const timer = setTimeout(function () { controller.abort(); }, REQUEST_TIMEOUT_MS);

  try {
    const response = await fetch(url, { signal: controller.signal });

    if (!response.ok) {
      throw createError("API_ERROR", "The server replied with status " + response.status);
    }

    return await response.json();
  } finally {
    clearTimeout(timer);
  }
}

// Step 1: city name -> name, country, latitude, longitude
async function getCoordinates(city) {
  // URLSearchParams safely encodes spaces and special characters in the city name
  const params = new URLSearchParams({ name: city, count: 1, language: "en", format: "json" });
  const data = await fetchJson(GEOCODING_URL + "?" + params);

  // When nothing matches, the API leaves out "results" completely
  if (!data.results || data.results.length === 0) {
    throw createError("CITY_NOT_FOUND", "City not found");
  }

  const place = data.results[0];
  return {
    name: place.name,
    country: place.country || "",
    latitude: place.latitude,
    longitude: place.longitude
  };
}

// Step 2: latitude and longitude -> current weather and 7-day forecast
async function getWeather(lat, lon) {
  const params = new URLSearchParams({
    latitude: lat,
    longitude: lon,
    current: "temperature_2m,weather_code,wind_speed_10m,relative_humidity_2m",
    daily: "weather_code,temperature_2m_max,temperature_2m_min",
    timezone: "auto",
    forecast_days: 7
  });
  const data = await fetchJson(FORECAST_URL + "?" + params);

  if (!data.current || !data.daily || !Array.isArray(data.daily.time)) {
    throw createError("API_ERROR", "The weather data was incomplete");
  }

  // Reshape the response so renderCurrent() and
