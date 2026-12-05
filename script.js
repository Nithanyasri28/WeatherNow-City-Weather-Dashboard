/* WeatherNow - Week 1
   This week is layout only, so there is very little JavaScript.
   Week 2 will render the weather data and make the search work. */

const searchForm = document.getElementById("search-form");

// Stops the page from reloading when the form is submitted.
searchForm.addEventListener("submit", function (event) {
  event.preventDefault();
});
