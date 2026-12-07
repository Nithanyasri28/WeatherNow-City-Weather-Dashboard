/* WeatherNow - Week 2
   Renders the dashboard from JavaScript data.
   Temperatures are stored in Celsius and converted only when displayed. */

/* ---------- 1. Sample data (all temperatures in Celsius) ---------- */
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

/* ---------- 2. State and page elements ---------- */
let unit = "C"; // "C" for Celsius or "F" for Fahrenheit

const searchForm = document.getElementById("search-form");
const cityInput = document.getElementById("city-input");
const searchMessage = document.getElementById("search-message");
const unitToggle = document.getElementById("unit-toggle");
const unitOptionC = document.getElementById("unit-option-c");
const unitOptionF = document.getElementById("unit-option-f");
const forecastList = document.getElementById("forecast-list");

/* ---------- 3. Helper functions ---------- */

// Formula: F = C * 9 / 5 + 32
function toFahrenheit(c) {
  return c * 9 / 5 + 32;
}

// Rounds a Celsius value for display in the selected unit (the stored value never changes)
function formatTemperature(celsius) {
  const value = unit === "F" ? toFahrenheit(celsius) : celsius;
  return Math.round(value) + "°";
}

// Picks an emoji that matches a condition. Order matters: "partly cloudy" is checked before "cloudy".
function getWeatherEmoji(condition) {
  const text = String(condition).toLowerCase();

  if (text.includes("partly")) return "⛅";
  if (text.includes("storm") || text.includes("thunder")) return "⛈️";
  if (text.includes("snow")) return "❄️";
  if (text.includes("rain") || text.includes("shower")) return "🌧️";
  if (text.includes("cloud")) return "☁️";
  if (text.includes("sun") || text.includes("clear")) return "☀️";
  return "🌡️"; // default for unknown conditions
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

// "  new   york " -> "New York"
function formatCityName(text) {
  return text
    .trim()
    .replace(/\s+/g, " ")
    .toLowerCase()
    .replace(/(^|\s)\S/g, function (letter) { return letter.toUpperCase(); });
}

/* ---------- 4. Rendering ---------- */

// Fills the current weather card. textContent is used for the city because it comes from the user.
function renderCurrent(data) {
  document.getElementById("current-date").textContent = getLongDate(data.date);
  document.getElementById("current-heading").textContent = data.city;
  document.getElementById("current-icon").textContent = getWeatherEmoji(data.condition);
  document.getElementById("current-condition").textContent = data.condition;
  document.getElementById("current-wind").textContent = data.windSpeed + " km/h";
  document.getElementById("current-humidity").textContent = data.humidity + "%";

  const temp = document.getElementById("current-temp");
  temp.textContent = formatTemperature(data.temperature).replace("°", "°" + unit);
  temp.setAttribute(
    "aria-label",
    "Temperature " + Math.round(unit === "F" ? toFahrenheit(data.temperature) : data.temperature) +
      " degrees " + (unit === "F" ? "Fahrenheit" : "Celsius")
  );
}

// Builds one forecast card per day using a template literal
function renderForecast(days) {
  forecastList.innerHTML = days
    .map(function (day) {
      return `
        <li class="forecast-card">
          <span class="forecast-day">${getDayName(day.date)}</span>
          <span class="forecast-icon" aria-hidden="true">${getWeatherEmoji(day.condition)}</span>
          <span class="forecast-max">${formatTemperature(day.max)}</span>
          <span class="forecast-min">${formatTemperature(day.min)}</span>
        </li>`;
    })
    .join("");
}

// Redraws the whole dashboard from the stored Celsius data
function renderDashboard() {
  renderCurrent(sampleWeather.current);
  renderForecast(sampleWeather.daily);
}

// Updates the toggle button so it shows which unit is active
function updateUnitToggle() {
  unitOptionC.classList.toggle("is-active", unit === "C");
  unitOptionF.classList.toggle("is-active", unit === "F");
  unitToggle.setAttribute(
    "aria-label",
    unit === "C"
      ? "Temperature unit: Celsius. Switch to Fahrenheit"
      : "Temperature unit: Fahrenheit. Switch to Celsius"
  );
}

function showMessage(text, type) {
  searchMessage.textContent = text;
  searchMessage.className = "form-message" + (text ? " is-" + type : "");
  cityInput.classList.toggle("is-invalid", type === "error");
}

/* ---------- 5. Event listeners (each added once) ---------- */

unitToggle.addEventListener("click", function () {
  unit = unit === "C" ? "F" : "C";
  updateUnitToggle();
  renderDashboard();
});

searchForm.addEventListener("submit", function (event) {
  event.preventDefault(); // stop the page from reloading

  const city = formatCityName(cityInput.value);

  if (city === "") {
    showMessage("Please enter a city name to search.", "error");
    cityInput.focus();
    return;
  }

  // Week 2 has no live data: only the city name changes, the weather values stay as sample data.
  sampleWeather.current.city = city;
  renderCurrent(sampleWeather.current);
  showMessage("Showing sample weather for " + city + ". Live data arrives in Week 3.", "success");
});

/* ---------- 6. First render when the page loads ---------- */
updateUnitToggle();
renderDashboard();
