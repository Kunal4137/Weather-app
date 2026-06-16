var cityInput = document.getElementById("searchCity");

var backgroundsList = [
  "day1.jpg",
  "day2.jpg",
  "day3.jpg",
  "day4.jpg",
  "night1.jpg",
  "night2.jpg",
  "night3.jpg",
  "night4.jpg",
  
  "cloudy1.jpg",
  "cloudy2.jpg",
  "cloudy3.jpg",
  "cloudy4.jpg",
  
  "rainy1.jpg",
  "rainy2.jpg",
  "rainy3.jpg",
  "rainy4.jpg",
  
];

var randomBackground = backgroundsList[Math.floor(Math.random() * backgroundsList.length)];

document.body.style.background = "linear-gradient(rgba(0, 0, 0, 0.5),rgba(0, 0, 0, 0.5)) , url('media/" + randomBackground + "')";

cityInput.addEventListener("keyup", function (event) {
  if (event.key === "Enter") {
    loader();
    function loader() {

      document.getElementById("locationName").innerHTML = "";
      document.getElementById("temperatureValue").innerHTML = "";
      document.getElementById("weatherType").innerHTML = "";

      const img1 = document.createElement("img");
      const img2 = document.createElement("img");
      const img3 = document.createElement("img");

      img1.id = "loader1";
      img2.id = "loader2";
      img3.id = "loader3";

      img1.src = "icons/loader.gif";
      img2.src = "icons/loader.gif";
      img3.src = "icons/loader.gif";

      const parentElement1 = document.getElementById("locationName");
      const parentElement2 = document.getElementById("temperatureValue");
      const parentElement3 = document.getElementById("weatherType");

      parentElement1.appendChild(img1);
      parentElement2.appendChild(img2);
      parentElement3.appendChild(img3);

      
    }

    var cityInputValue = cityInput.value;

    var apiKey = "5384d5b1242baa65e4c4e1317e96f5ac"; // Default
    var unit = "metric";
    var apiUrl = `https://api.openweathermap.org/data/2.5/weather?q=${cityInputValue}&appid=${apiKey}&units=${unit}`;

    if (cityInputValue != "") {
      async function getWeather() {
        var response = await fetch(apiUrl);
        var data = await response.json();

        if (data.message != "city not found" && data.cod != "404") {
          var location = data.name;
          var temperature = data.main.temp;
          var weatherType = data.weather[0].description;
          var realFeel = data.main.feels_like;
          var windSpeed = data.wind.speed;
          var windDirection = data.wind.deg;
          var visibility = data.visibility / 1000;
          var pressure = data.main.pressure;
          var maxTemperature = data.main.temp_max;
          var minTemperature = data.main.temp_min;
          var humidity = data.main.humidity;
          var sunrise = data.sys.sunrise;
          var sunset = data.sys.sunset;

          fetch(`https://api.openweathermap.org/data/2.5/forecast?q=${cityInputValue}&appid=${apiKey}&units=metric`)
            .then(response => response.json())
            .then(data => {
              const forecastContainer = document.getElementById('forecast-container');

              forecastContainer.innerHTML = '';

              const dailyForecasts = {};
              data.list.forEach(entry => {
                const dateTime = new Date(entry.dt * 1000);
                const date = dateTime.toLocaleDateString('en-US', { weekday: 'short', day: 'numeric' });
                if (!dailyForecasts[date]) {
                  dailyForecasts[date] = {
                    date: date,
                    icon: `https://openweathermap.org/img/w/${entry.weather[0].icon}.png`,
                    maxTemp: -Infinity,
                    minTemp: Infinity,
                    weatherType: entry.weather[0].main
                  };
                }

                if (entry.main.temp_max > dailyForecasts[date].maxTemp) {
                  dailyForecasts[date].maxTemp = entry.main.temp_max;
                }
                if (entry.main.temp_min < dailyForecasts[date].minTemp) {
                  dailyForecasts[date].minTemp = entry.main.temp_min;
                }
              });

              Object.values(dailyForecasts).forEach(day => {
                const forecastCard = document.createElement('div');
                forecastCard.classList.add('daily-forecast-card');

                forecastCard.innerHTML = `
        <p class="daily-forecast-date">${day.date}</p>
        <div class="daily-forecast-logo"><img class="imgs-as-icons" src="${day.icon}"></div>
        <div class="max-min-temperature-daily-forecast">
          <span class="max-daily-forecast">${Math.round(day.maxTemp)}<sup>o</sup>C</span>
          <span class="min-daily-forecast">${Math.round(day.minTemp)}<sup>o</sup>C</span>
        </div>
        <p class="weather-type-daily-forecast">${day.weatherType}</p>
      `;

                forecastContainer.appendChild(forecastCard);
              });
            })
            .catch(error => {
              console.error('Error fetching data:', error);
            });



          // Helper: safely set innerHTML if element exists
          function safeSet(id, html) {
            const el = document.getElementById(id);
            if (el) el.innerHTML = html;
          }

          // Convert wind degrees to compass direction
          function degToCompass(num) {
            if (num === undefined || num === null) return "-";
            const val = Math.floor((num / 22.5) + 0.5);
            const arr = ["N","NNE","NE","ENE","E","ESE","SE","SSE","S","SSW","SW","WSW","W","WNW","NW","NNW"];
            return arr[(val % 16)];
          }

          // Format and set values with proper units
          const tempRounded = (typeof temperature === 'number') ? Math.round(temperature) : temperature;
          const realFeelRounded = (typeof realFeel === 'number') ? Math.round(realFeel) : realFeel;
          const maxTempRounded = (typeof maxTemperature === 'number') ? Math.round(maxTemperature) : maxTemperature;
          const minTempRounded = (typeof minTemperature === 'number') ? Math.round(minTemperature) : minTemperature;
          const windKmh = (typeof windSpeed === 'number') ? ( (windSpeed * 3.6).toFixed(1) ) : windSpeed;
          const windCompass = degToCompass(windDirection);
          const visibilityKm = (typeof visibility === 'number') ? Math.round(visibility * 10) / 10 : visibility;
          const sunriseStr = sunrise ? new Date(sunrise * 1000).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : sunrise;
          const sunsetStr = sunset ? new Date(sunset * 1000).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : sunset;

          safeSet("locationName", location);
          safeSet("temperatureValue", tempRounded + "<sup>o</sup>C");
          safeSet("weatherType", weatherType);
          safeSet("realFeelAdditionalValue", realFeelRounded + "<sup>o</sup>C");
          safeSet("windSpeedAdditionalValue", windKmh + " km/h");
          safeSet("windDirectionAdditionalValue", windCompass + (windDirection ? (" (" + windDirection + "°)") : ""));
          safeSet("visibilityAdditionalValue", visibilityKm + " km");
          safeSet("pressureAdditionalValue", pressure + " hPa");
          safeSet("maxTemperatureAdditionalValue", maxTempRounded + "<sup>o</sup>C");
          safeSet("minTemperatureAdditionalValue", minTempRounded + "<sup>o</sup>C");
          safeSet("humidityAdditionalValue", humidity + " %");
          safeSet("sunriseAdditionalValue", sunriseStr);
          safeSet("sunsetAdditionalValue", sunsetStr);
        }
        else {
          document.getElementById("locationName").innerHTML = "City Not Found";
          document.getElementById("temperatureValue").innerHTML = "";
          document.getElementById("weatherType").innerHTML = "";
        }
      }

      getWeather();
    }
    else document.getElementById("locationName").innerHTML = "Enter a city name...";
  }
});


document.getElementById("resetBtn").addEventListener("click", function (event) {
  event.preventDefault(); // Prevents page reload if reset button is <a>

  // Clear input field (correct ID is "searchCity")
  document.getElementById("searchCity").value = "";

  // Reset main weather display
  document.getElementById("locationName").innerHTML = "";
  document.getElementById("temperatureValue").innerHTML = "";
  document.getElementById("weatherType").innerHTML = "";

  // Reset additional weather details
  document.getElementById("realFeelAdditionalValue").innerHTML = "";
  document.getElementById("windSpeedAdditionalValue").innerHTML = "";
  document.getElementById("windDirectionAdditionalValue").innerHTML = "";
  document.getElementById("visibilityAdditionalValue").innerHTML = "";
  document.getElementById("pressureAdditionalValue").innerHTML = "";
  document.getElementById("maxTemperatureAdditionalValue").innerHTML = "";
  document.getElementById("minTemperatureAdditionalValue").innerHTML = "";
  document.getElementById("humidityAdditionalValue").innerHTML = "";
  document.getElementById("sunriseAdditionalValue").innerHTML = "";
  document.getElementById("sunsetAdditionalValue").innerHTML = "";

  // Clear forecast cards
  document.getElementById("forecast-container").innerHTML = "";

  // Optionally show default message
  document.getElementById("locationName").innerHTML = "Enter a city to get weather details";
});
