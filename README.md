# WeatherNow – City Weather Dashboard

A responsive weather dashboard built during the SkillMe Full Stack Engineer Internship.

## Project status: Week 1 – Layout with HTML & CSS

This week builds the static dashboard layout using **sample data only**. Searching and live weather are added in later weeks.

## Features 
## Week 1

- City search form with an accessible label
- Current weather card: city, temperature, condition and icon, wind speed, humidity
- Seven forecast cards (day, icon, max and min temperature), all using one shared CSS class
- Semantic HTML, CSS Flexbox, CSS variables, no inline CSS
- Keyboard-friendly controls with visible focus styles
- Forecast row scrolls sideways on small screens

## Week 2 

• sampleWeather object with current weather and a daily array of seven days (temperatures stored in Celsius)

• renderCurrent(data) and renderForecast(days) build the dashboard with DOM methods and template literals

• getWeatherEmoji(condition) maps sunny, cloudy, rainy, partly cloudy, stormy and snowy to emojis (with a default)

• °C / °F toggle using toFahrenheit(c); values are converted only when displayed, so switching back restores the originals

• City search with validation: empty or whitespace-only input shows a helpful message; a valid city updates the city name (weather values stay as sample data)

## Technologies

HTML5, CSS3, JavaScript (minimal in Week 1)

## Folder structure

```
WeatherNow-City-Weather-Dashboard/
├── index.html
├── style.css
├── script.js
├── README.md
└── screenshots/
```

## How to run

Open `index.html` in any browser. No installation or API key is needed.
