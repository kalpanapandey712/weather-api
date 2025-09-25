// API Configuration
const WEATHER_API_KEY = 'demo_key'; // In a real app, this would be your actual API key
const NEWS_API_KEY = 'demo_news_key'; // In a real app, this would be your actual API key
const WEATHER_BASE_URL = 'https://api.openweathermap.org/data/2.5';
const NEWS_BASE_URL = 'https://newsapi.org/v2/everything';

// DOM Elements
const countrySelect = document.getElementById('country-select');
const citySelect = document.getElementById('city-select');
const searchBtn = document.querySelector('.search-btn');
const locationBtn = document.querySelector('.location-btn');
const unitToggle = document.querySelector('.unit-toggle');
const currentWeather = document.querySelector('.current-weather');
const forecastContainer = document.querySelector('.forecast-container');
const newsContainer = document.querySelector('.news-container');
const historyContainer = document.querySelector('.history-container');
const errorMessage = document.querySelector('.error-message');
const loading = document.querySelector('.loading');

// App State
let isCelsius = true;
let searchHistory = JSON.parse(localStorage.getItem('weatherSearchHistory')) || [];
let countriesData = [];
let citiesData = {};

// Weather icons mapping
const weatherIcons = {
    '01d': 'fas fa-sun', // clear sky (day)
    '01n': 'fas fa-moon', // clear sky (night)
    '02d': 'fas fa-cloud-sun', // few clouds (day)
    '02n': 'fas fa-cloud-moon', // few clouds (night)
    '03d': 'fas fa-cloud', // scattered clouds
    '03n': 'fas fa-cloud',
    '04d': 'fas fa-cloud', // broken clouds
    '04n': 'fas fa-cloud',
    '09d': 'fas fa-cloud-rain', // shower rain
    '09n': 'fas fa-cloud-rain',
    '10d': 'fas fa-cloud-sun-rain', // rain (day)
    '10n': 'fas fa-cloud-moon-rain', // rain (night)
    '11d': 'fas fa-bolt', // thunderstorm
    '11n': 'fas fa-bolt',
    '13d': 'fas fa-snowflake', // snow
    '13n': 'fas fa-snowflake',
    '50d': 'fas fa-smog', // mist
    '50n': 'fas fa-smog'
};

// Event Listeners
searchBtn.addEventListener('click', handleSearch);
locationBtn.addEventListener('click', getWeatherByLocation);
unitToggle.addEventListener('click', toggleTemperatureUnit);
countrySelect.addEventListener('change', handleCountryChange);

// Initialize the app
document.addEventListener('DOMContentLoaded', () => {
    loadCountries();
    updateSearchHistory();
});

// Functions
function loadCountries() {
    // In a real app, you would fetch this from an API
    // For demo, we'll use a predefined list
    countriesData = [
        { code: 'US', name: 'United States' },
        { code: 'GB', name: 'United Kingdom' },
        { code: 'CA', name: 'Canada' },
        { code: 'AU', name: 'Australia' },
        { code: 'DE', name: 'Germany' },
        { code: 'FR', name: 'France' },
        { code: 'IT', name: 'Italy' },
        { code: 'JP', name: 'Japan' },
        { code: 'IN', name: 'India' },
        { code: 'BR', name: 'Brazil' }
    ];
    
    // Populate country dropdown
    countriesData.forEach(country => {
        const option = document.createElement('option');
        option.value = country.code;
        option.textContent = country.name;
        countrySelect.appendChild(option);
    });
    
    // Pre-populate cities for demo
    citiesData = {
        'US': ['New York', 'Los Angeles', 'Chicago', 'Houston', 'Phoenix'],
        'GB': ['London', 'Manchester', 'Birmingham', 'Glasgow', 'Liverpool'],
        'CA': ['Toronto', 'Vancouver', 'Montreal', 'Calgary', 'Ottawa'],
        'AU': ['Sydney', 'Melbourne', 'Brisbane', 'Perth', 'Adelaide'],
        'DE': ['Berlin', 'Hamburg', 'Munich', 'Cologne', 'Frankfurt'],
        'FR': ['Paris', 'Marseille', 'Lyon', 'Toulouse', 'Nice'],
        'IT': ['Rome', 'Milan', 'Naples', 'Turin', 'Palermo'],
        'JP': ['Tokyo', 'Yokohama', 'Osaka', 'Nagoya', 'Sapporo'],
        'IN': ['Mumbai', 'Delhi', 'Bangalore', 'Hyderabad', 'Chennai'],
        'BR': ['São Paulo', 'Rio de Janeiro', 'Brasília', 'Salvador', 'Fortaleza']
    };
}

function handleCountryChange() {
    const countryCode = countrySelect.value;
    citySelect.innerHTML = '<option value="">Select City</option>';
    
    if (countryCode && citiesData[countryCode]) {
        citySelect.disabled = false;
        citiesData[countryCode].forEach(city => {
            const option = document.createElement('option');
            option.value = city;
            option.textContent = city;
            citySelect.appendChild(option);
        });
    } else {
        citySelect.disabled = true;
    }
}

function handleSearch() {
    const country = countrySelect.value;
    const city = citySelect.value;
    
    if (!country || !city) {
        alert('Please select both a country and a city');
        return;
    }
    
    getWeatherByCity(city, country);
}

function getWeatherByCity(city, country) {
    showLoading();
    hideError();
    
    // In a real application, you would use:
    // fetch(`${WEATHER_BASE_URL}/weather?q=${city},${country}&appid=${WEATHER_API_KEY}&units=metric`)
    // For demo purposes, we'll use a mock response
    setTimeout(() => {
        // Simulate API call with mock data
        const mockWeatherData = getMockWeatherData(city, country);
        
        if (mockWeatherData.cod === 200) {
            displayWeather(mockWeatherData);
            getWeatherNews(city);
            addToSearchHistory(`${city}, ${country}`);
        } else {
            showError();
        }
    }, 1000);
}

function getWeatherByLocation() {
    showLoading();
    hideError();
    
    if (navigator.geolocation) {
        navigator.geolocation.getCurrentPosition(
            position => {
                const { latitude, longitude } = position.coords;
                
                // In a real application, you would use:
                // fetch(`${WEATHER_BASE_URL}/weather?lat=${latitude}&lon=${longitude}&appid=${WEATHER_API_KEY}&units=metric`)
                // For demo purposes, we'll use a mock response
                setTimeout(() => {
                    // Simulate API call with mock data for a random city
                    const cities = ['London, GB', 'New York, US', 'Tokyo, JP', 'Paris, FR', 'Sydney, AU'];
                    const randomCity = cities[Math.floor(Math.random() * cities.length)];
                    const [city, country] = randomCity.split(', ');
                    const mockWeatherData = getMockWeatherData(city, country);
                    
                    if (mockWeatherData.cod === 200) {
                        displayWeather(mockWeatherData);
                        getWeatherNews(city);
                        addToSearchHistory(`${city}, ${country}`);
                    } else {
                        showError();
                    }
                }, 1000);
            },
            error => {
                hideLoading();
                alert('Unable to retrieve your location. Please enable location services or search for a city manually.');
            }
        );
    } else {
        hideLoading();
        alert('Geolocation is not supported by your browser. Please search for a city manually.');
    }
}

function displayWeather(data) {
    hideLoading();
    
    // Update current weather information
    document.querySelector('.city-name').textContent = `${data.name}, ${data.sys.country}`;
    
    // Format and display date and time
    const now = new Date();
    const options = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric', hour: '2-digit', minute: '2-digit' };
    document.querySelector('.date-time').textContent = now.toLocaleDateString('en-US', options);
    
    // Update weather icon
    const weatherIcon = document.querySelector('.weather-icon i');
    weatherIcon.className = weatherIcons[data.weather[0].icon] || 'fas fa-sun';
    
    // Update temperature
    updateTemperatureDisplay(data.main.temp);
    
    // Update description
    document.querySelector('.description').textContent = data.weather[0].description;
    
    // Update details
    document.querySelector('.humidity').textContent = `${data.main.humidity}%`;
    document.querySelector('.wind-speed').textContent = `${data.wind.speed} m/s`;
    document.querySelector('.feels-like').textContent = isCelsius ? 
        `${Math.round(data.main.feels_like)}°C` : 
        `${celsiusToFahrenheit(data.main.feels_like)}°F`;
    document.querySelector('.pressure').textContent = `${data.main.pressure} hPa`;
    
    // Convert sunrise and sunset times
    const sunriseTime = new Date(data.sys.sunrise * 1000);
    const sunsetTime = new Date(data.sys.sunset * 1000);
    document.querySelector('.sunrise').textContent = sunriseTime.toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'});
    document.querySelector('.sunset').textContent = sunsetTime.toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'});
    
    // Update background based on weather
    updateBackground(data.weather[0].main);
    
    // Generate 10-day forecast
    generateForecast(data);
    
    // Show the weather info
    currentWeather.style.display = 'block';
}

function generateForecast(data) {
    forecastContainer.innerHTML = '';
    
    // In a real app, you would fetch 10-day forecast data
    // For demo, we'll generate mock forecast data
    for (let i = 1; i <= 10; i++) {
        const forecastDate = new Date();
        forecastDate.setDate(forecastDate.getDate() + i);
        
        // Randomize forecast data for demo
        const minTemp = Math.round(data.main.temp_min - Math.random() * 5);
        const maxTemp = Math.round(data.main.temp_max + Math.random() * 5);
        const weatherConditions = ['Clear', 'Clouds', 'Rain', 'Snow', 'Thunderstorm'];
        const condition = weatherConditions[Math.floor(Math.random() * weatherConditions.length)];
        
        const forecastDay = document.createElement('div');
        forecastDay.className = 'forecast-day';
        forecastDay.innerHTML = `
            <div class="forecast-date">${forecastDate.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })}</div>
            <div class="forecast-icon"><i class="${getForecastIcon(condition, i)}"></i></div>
            <div class="forecast-temp">${isCelsius ? minTemp : celsiusToFahrenheit(minTemp)}°${isCelsius ? 'C' : 'F'} / ${isCelsius ? maxTemp : celsiusToFahrenheit(maxTemp)}°${isCelsius ? 'C' : 'F'}</div>
            <div class="forecast-desc">${condition}</div>
        `;
        
        forecastContainer.appendChild(forecastDay);
    }
}

function getForecastIcon(condition, dayIndex) {
    // Simple mapping for demo purposes
    const icons = {
        'Clear': dayIndex % 2 === 0 ? 'fas fa-sun' : 'fas fa-sun',
        'Clouds': dayIndex % 2 === 0 ? 'fas fa-cloud' : 'fas fa-cloud-sun',
        'Rain': dayIndex % 2 === 0 ? 'fas fa-cloud-rain' : 'fas fa-cloud-showers-heavy',
        'Snow': 'fas fa-snowflake',
        'Thunderstorm': 'fas fa-bolt'
    };
    
    return icons[condition] || 'fas fa-sun';
}

function getWeatherNews(city) {
    // In a real app, you would fetch news from an API
    // For demo, we'll use mock news data
    const mockNews = [
        {
            title: `Extreme Weather Conditions Expected in ${city}`,
            source: "Weather News Network",
            date: new Date().toLocaleDateString(),
            description: `Meteorologists are predicting unusual weather patterns for ${city} in the coming week. Residents should prepare for potential disruptions.`
        },
        {
            title: "Climate Change Impacts Weather Forecasting Accuracy",
            source: "Global Climate Review",
            date: new Date(Date.now() - 86400000).toLocaleDateString(),
            description: "New research indicates that climate change is making weather patterns less predictable, challenging traditional forecasting methods."
        },
        {
            title: "New Technology Improves Weather Prediction Models",
            source: "Tech Weather Journal",
            date: new Date(Date.now() - 172800000).toLocaleDateString(),
            description: "Advanced AI algorithms are now being used to analyze atmospheric data, resulting in more accurate long-range weather forecasts."
        },
        {
            title: `${city} Sets New Temperature Record`,
            source: "Regional Weather Bureau",
            date: new Date(Date.now() - 259200000).toLocaleDateString(),
            description: `The city of ${city} has experienced its highest temperatures in decades, breaking previous records set in 1998.`
        }
    ];
    
    displayNews(mockNews);
}

function displayNews(newsArticles) {
    newsContainer.innerHTML = '';
    
    newsArticles.forEach(article => {
        const newsElement = document.createElement('div');
        newsElement.className = 'news-article';
        newsElement.innerHTML = `
            <h3 class="news-title">${article.title}</h3>
            <div class="news-source">
                <span>${article.source}</span>
                <span>${article.date}</span>
            </div>
            <p class="news-description">${article.description}</p>
        `;
        
        newsContainer.appendChild(newsElement);
    });
}

function updateTemperatureDisplay(tempCelsius) {
    const temperatureElement = document.querySelector('.temperature');
    if (isCelsius) {
        temperatureElement.textContent = `${Math.round(tempCelsius)}°C`;
    } else {
        temperatureElement.textContent = `${celsiusToFahrenheit(tempCelsius)}°F`;
    }
}

function celsiusToFahrenheit(celsius) {
    return Math.round((celsius * 9/5) + 32);
}

function fahrenheitToCelsius(fahrenheit) {
    return Math.round((fahrenheit - 32) * 5/9);
}

function toggleTemperatureUnit() {
    isCelsius = !isCelsius;
    unitToggle.innerHTML = isCelsius ? 
        '<i class="fas fa-temperature-low"></i> Switch to °F' : 
        '<i class="fas fa-temperature-low"></i> Switch to °C';
    
    // Update temperature display if weather data is already loaded
    const tempElement = document.querySelector('.temperature');
    if (tempElement.textContent) {
        const currentTemp = isCelsius ? 
            fahrenheitToCelsius(parseInt(tempElement.textContent)) : 
            celsiusToFahrenheit(parseInt(tempElement.textContent));
        tempElement.textContent = isCelsius ? `${currentTemp}°C` : `${currentTemp}°F`;
    }
    
    // Update "feels like" temperature
    const feelsLikeElement = document.querySelector('.feels-like');
    if (feelsLikeElement.textContent) {
        const feelsLikeTemp = isCelsius ? 
            fahrenheitToCelsius(parseInt(feelsLikeElement.textContent)) : 
            celsiusToFahrenheit(parseInt(feelsLikeElement.textContent));
        feelsLikeElement.textContent = isCelsius ? `${feelsLikeTemp}°C` : `${feelsLikeTemp}°F`;
    }
    
    // Update forecast temperatures
    const forecastTemps = document.querySelectorAll('.forecast-temp');
    forecastTemps.forEach(tempElement => {
        const tempText = tempElement.textContent;
        const temps = tempText.split(' / ');
        
        const newTemps = temps.map(temp => {
            const tempValue = parseInt(temp);
            if (isCelsius) {
                return `${fahrenheitToCelsius(tempValue)}°C`;
            } else {
                return `${celsiusToFahrenheit(tempValue)}°F`;
            }
        });
        
        tempElement.textContent = newTemps.join(' / ');
    });
}

function updateBackground(weatherCondition) {
    // Remove any existing weather class
    document.body.className = '';
    // Add the appropriate weather class
    document.body.classList.add(`weather-${weatherCondition.toLowerCase()}`);
}

function addToSearchHistory(location) {
    // Avoid duplicates
    if (!searchHistory.includes(location)) {
        searchHistory.unshift(location);
        // Keep only the last 5 searches
        if (searchHistory.length > 5) {
            searchHistory.pop();
        }
        localStorage.setItem('weatherSearchHistory', JSON.stringify(searchHistory));
        updateSearchHistory();
    }
}

function updateSearchHistory() {
    historyContainer.innerHTML = '';
    
    searchHistory.forEach(location => {
        const historyItem = document.createElement('div');
        historyItem.className = 'history-item';
        historyItem.innerHTML = `<i class="fas fa-history"></i> ${location}`;
        historyItem.addEventListener('click', () => {
            const [city, country] = location.split(', ');
            // Find and select the country and city in dropdowns
            countrySelect.value = country;
            handleCountryChange();
            setTimeout(() => {
                citySelect.value = city;
                getWeatherByCity(city, country);
            }, 100);
        });
        historyContainer.appendChild(historyItem);
    });
}

function showLoading() {
    loading.style.display = 'block';
    currentWeather.style.display = 'none';
}

function hideLoading() {
    loading.style.display = 'none';
}

function showError() {
    hideLoading();
    errorMessage.style.display = 'block';
}

function hideError() {
    errorMessage.style.display = 'none';
}

// Mock data function for demonstration
function getMockWeatherData(city, country) {
    const mockData = {
        coord: { lon: -0.1257, lat: 51.5085 },
        weather: [
            {
                id: 800,
                main: "Clear",
                description: "clear sky",
                icon: "01d"
            }
        ],
        base: "stations",
        main: {
            temp: 22,
            feels_like: 21.5,
            temp_min: 20,
            temp_max: 24,
            pressure: 1015,
            humidity: 65
        },
        visibility: 10000,
        wind: {
            speed: 5.5,
            deg: 230
        },
        clouds: {
            all: 0
        },
        dt: 1620000000,
        sys: {
            type: 2,
            id: 2006068,
            country: country,
            sunrise: 1619957345,
            sunset: 1620008945
        },
        timezone: 3600,
        id: 2643743,
        name: city,
        cod: 200
    };
    
    // Randomize temperature for demo
    mockData.main.temp = 15 + Math.floor(Math.random() * 20);
    mockData.main.temp_min = mockData.main.temp - 3;
    mockData.main.temp_max = mockData.main.temp + 3;
    mockData.main.feels_like = mockData.main.temp - 0.5;
    
    // Randomize weather condition for demo
    const conditions = ['Clear', 'Clouds', 'Rain', 'Snow', 'Thunderstorm'];
    const randomCondition = conditions[Math.floor(Math.random() * conditions.length)];
    mockData.weather[0].main = randomCondition;
    mockData.weather[0].description = `${randomCondition.toLowerCase()} sky`;
    
    return mockData;
}