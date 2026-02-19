const apiKey = "705720b017384ebebea2ef67e81d4072";

const searchBtn = document.getElementById("searchBtn");
const searchInput = document.getElementById("searchInput");
const suggestions = document.getElementById("suggestions");
const tempEl = document.getElementById("temp");
const conditionEl = document.getElementById("condition");
const dateEl = document.getElementById("date");
const windSpeedEl = document.getElementById("wind-speed");
const rainChanceEl = document.getElementById("rain-chance");
const pressureEl = document.getElementById("pressure");
const humidityEl = document.getElementById("humidity");
const cityNameEl = document.getElementById("city-name");
let cities = [];
searchBtn.addEventListener("click", () => {
  const city = searchInput.value;
  if (city) {
    getWeather(city);
  }
});

searchInput.addEventListener("keyup", (event) => {
  if (event.key === "Enter") {
    const city = searchInput.value;
    if (city) {
      getWeather(city);
    }
  }
});

async function fetchCitySuggestions(query) {
  const res = await fetch(`https://api.openweathermap.org/geo/1.0/direct?q=${query}&limit=5&appid=${apiKey}`);
  return await res.json(); 
}

searchInput.addEventListener("input", async () => {
  const value = searchInput.value.trim();
  suggestions.innerHTML = "";
  if (!value) {
    suggestions.style.display = "none";
    return;
  }

  try {
    const cities = await fetchCitySuggestions(value);
    if (!cities.length) {
      suggestions.style.display = "none";
      return;
    }

    cities.forEach(city => {
      const div = document.createElement("div");
      div.classList.add("suggestion-item");
      div.textContent = `${city.name}, ${city.country}`;
      
      div.addEventListener("click", () => {
        searchInput.value = `${city.name}, ${city.country}`;
        suggestions.style.display = "none";
        getWeather(city.name);
      });

      suggestions.appendChild(div);
    });

    suggestions.style.display = "block";

  } catch (err) {
    console.error("Error fetching city suggestions:", err);
  }
});
async function getWeather(city) {
   try {
    const response = await fetch(
      `https://api.openweathermap.org/data/2.5/weather?q=${city}&appid=${apiKey}&units=metric`
    );

    if (!response.ok) {
      throw new Error("City not found");
    }

    const data = await response.json();

    console.log("Weather API Response:", data);

    const temperature = Math.round(data.main.temp);
    const condition = data.weather[0].description;
    const windSpeed = Math.round(data.wind.speed * 3.6); 
    const rainChance = data.rain ? Math.round((data.rain["1h"] / 10) * 100) : 0;
    const pressure = data.main.pressure;
    const humidity = data.main.humidity;

windSpeedEl.textContent = `${windSpeed} km/h`;
    rainChanceEl.textContent = `${rainChance}%`;
    pressureEl.textContent = `${pressure} mb`;
    humidityEl.textContent = `${humidity}%`;    

    tempEl.textContent = `${temperature}°`;
    conditionEl.textContent = condition;
    cityNameEl.textContent = `📍 ${data.name}`;
    const today = new Date();
    dateEl.textContent = today.toDateString();

  } catch (error) {
    console.error("Error fetching weather:", error);
  }
}

document.addEventListener("click", (e) => {
  const searchContainer = document.querySelector(".search-container");

  if (!searchContainer.contains(e.target)) {
    suggestions.style.display = "none";
  }
});


async function getWeatherByCoords(lat, lon) {
  try {
    const response = await fetch(
      `https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&appid=${apiKey}&units=metric`
    );
    const data = await response.json();

    const temperature = Math.round(data.main.temp);
    const condition = data.weather[0].description;
    const windSpeed = Math.round(data.wind.speed * 3.6);
    const rainChance = data.rain ? Math.round((data.rain["1h"] / 10) * 100) : 0;
    const pressure = data.main.pressure;
    const humidity = data.main.humidity;

    tempEl.textContent = `${temperature}°`;
    conditionEl.textContent = condition;
    windSpeedEl.textContent = `${windSpeed} km/h`;
    rainChanceEl.textContent = `${rainChance}%`;
    pressureEl.textContent = `${pressure} mb`;
    humidityEl.textContent = `${humidity}%`;
    cityNameEl.textContent = `📍 ${data.name}, ${data.sys.country}`;

    const today = new Date();
    dateEl.textContent = today.toDateString();

  } catch (error) {
    console.error("Geolocation weather error:", error);
  }
}

window.addEventListener("load", () => {
  if (navigator.geolocation) {
    navigator.geolocation.getCurrentPosition(
      (position) => {
        const { latitude, longitude } = position.coords;
        getWeatherByCoords(latitude, longitude);
      },
      (error) => {
        console.warn("Location denied or unavailable:", error.message);
      }
    );
  }
});