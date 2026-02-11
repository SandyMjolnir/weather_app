// ========== Configuration ==========
const API_BASE_URL = 'http://localhost:5000/api';
const STORAGE_KEYS = {
    FAVORITES: 'weatherApp_favorites',
    RECENT: 'weatherApp_recent',
    UNIT: 'weatherApp_unit'
};

// Weather icon mapping
const WEATHER_ICONS = {
    'Clear': '☀️',
    'Clouds': '☁️',
    'Rain': '🌧️',
    'Drizzle': '🌦️',
    'Thunderstorm': '⛈️',
    'Snow': '❄️',
    'Mist': '🌫️',
    'Smoke': '💨',
    'Haze': '🌫️',
    'Dust': '🌪️',
    'Fog': '🌫️',
    'Sand': '🌪️',
    'Ash': '💨',
    'Squall': '💨',
    'Tornado': '🌪️'
};

// ========== State Management ==========
const state = {
    currentCity: null,
    currentWeather: null,
    forecast: null,
    favorites: [],
    recent: [],
    unit: 'C', // 'C' or 'F'
    isLoading: false
};

// ========== DOM Elements ==========
const elements = {
    searchInput: document.getElementById('searchInput'),
    searchBtn: document.getElementById('searchBtn'),
    errorMessage: document.getElementById('errorMessage'),
    loadingSpinner: document.getElementById('loadingSpinner'),
    currentWeatherSection: document.getElementById('currentWeatherSection'),
    currentWeather: document.getElementById('currentWeather'),
    forecastSection: document.getElementById('forecastSection'),
    forecastContainer: document.getElementById('forecastContainer'),
    favoritesList: document.getElementById('favoritesList'),
    noFavorites: document.getElementById('noFavorites'),
    recentList: document.getElementById('recentList'),
    noRecent: document.getElementById('noRecent'),
    suggestions: document.getElementById('suggestions'),
    unitToggle: document.getElementById('unitToggle'),
    unitToggleBtn: document.getElementById('unitToggle')
};

// ========== Initialization ==========
function init() {
    loadFromStorage();
    setupEventListeners();
    renderFavorites();
    renderRecent();
    updateUnitDisplay();
}

function setupEventListeners() {
    elements.searchBtn.addEventListener('click', handleSearch);
    elements.searchInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') handleSearch();
    });
    elements.searchInput.addEventListener('input', handleSearchInput);
    elements.unitToggleBtn.addEventListener('click', toggleUnit);
}

// ========== Local Storage ==========
function loadFromStorage() {
    state.favorites = JSON.parse(localStorage.getItem(STORAGE_KEYS.FAVORITES)) || [];
    state.recent = JSON.parse(localStorage.getItem(STORAGE_KEYS.RECENT)) || [];
    state.unit = localStorage.getItem(STORAGE_KEYS.UNIT) || 'C';
}

function saveToStorage() {
    localStorage.setItem(STORAGE_KEYS.FAVORITES, JSON.stringify(state.favorites));
    localStorage.setItem(STORAGE_KEYS.RECENT, JSON.stringify(state.recent));
    localStorage.setItem(STORAGE_KEYS.UNIT, state.unit);
}

// ========== Search Handling ==========
function handleSearch() {
    const city = elements.searchInput.value.trim();
    if (!city) {
        showError('Please enter a city name');
        return;
    }
    fetchWeather(city);
    elements.suggestions.classList.remove('active');
}

async function handleSearchInput(e) {
    const query = e.target.value.trim();
    if (query.length < 2) {
        elements.suggestions.classList.remove('active');
        return;
    }
    
    try {
        const response = await fetch(`${API_BASE_URL}/search?query=${encodeURIComponent(query)}`);
        const data = await response.json();
        
        if (data.success && data.results.length > 0) {
            renderSuggestions(data.results);
        } else {
            elements.suggestions.classList.remove('active');
        }
    } catch (error) {
        console.error('Search error:', error);
    }
}

function renderSuggestions(results) {
    elements.suggestions.innerHTML = results
        .map(city => `<div class="suggestion-item">${city}</div>`)
        .join('');
    
    elements.suggestions.classList.add('active');
    
    document.querySelectorAll('.suggestion-item').forEach(item => {
        item.addEventListener('click', () => {
            elements.searchInput.value = item.textContent;
            elements.suggestions.classList.remove('active');
            fetchWeather(item.textContent);
        });
    });
}

// ========== API Calls ==========
async function fetchWeather(city) {
    if (state.isLoading) return;
    
    state.isLoading = true;
    showLoading(true);
    clearError();
    
    try {
        const response = await fetch(`${API_BASE_URL}/weather`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ city })
        });
        
        const data = await response.json();
        
        if (!data.success) {
            showError(data.error || 'Failed to fetch weather data');
            return;
        }
        
        state.currentWeather = data;
        state.currentCity = city;
        
        // Add to recent searches
        addToRecent(city);
        
        // Fetch forecast
        await fetchForecast(city);
        
        // Render data
        renderCurrentWeather();
        
    } catch (error) {
        console.error('Fetch error:', error);
        showError('Network error. Please check your connection.');
    } finally {
        state.isLoading = false;
        showLoading(false);
    }
}

async function fetchForecast(city) {
    try {
        const response = await fetch(`${API_BASE_URL}/forecast/${encodeURIComponent(city)}`);
        const data = await response.json();
        
        if (data.success) {
            state.forecast = data.forecast;
            renderForecast();
        }
    } catch (error) {
        console.error('Forecast fetch error:', error);
    }
}

// ========== Rendering ==========
function renderCurrentWeather() {
    if (!state.currentWeather) return;
    
    const weather = state.currentWeather;
    const icon = WEATHER_ICONS[weather.condition] || '🌤️';
    const isFavorite = state.favorites.some(fav => fav.city.toLowerCase() === weather.city.toLowerCase());
    
    // Convert temperature if needed
    const displayTemp = convertTemperature(weather.temperature);
    const displayFeelsLike = convertTemperature(weather.feelsLike);
    const displayMin = convertTemperature(weather.tempMin);
    const displayMax = convertTemperature(weather.tempMax);
    const unit = state.unit === 'C' ? '°C' : '°F';
    
    const html = `
        <div class="weather-header">
            <div class="weather-title">
                <h2>${weather.city}, ${weather.country}</h2>
                <p>${new Date(weather.timestamp * 1000).toLocaleDateString('en-US', { 
                    weekday: 'long', 
                    year: 'numeric', 
                    month: 'long', 
                    day: 'numeric' 
                })}</p>
            </div>
            <button class="favorite-btn ${isFavorite ? 'active' : ''}" id="favoriteBtn" title="Add to favorites">
                ${isFavorite ? '❤️' : '🤍'}
            </button>
        </div>
        
        <div class="weather-main">
            <div>
                <div class="temperature-display">${displayTemp.toFixed(1)}${unit}</div>
                <div class="weather-condition">${weather.condition}</div>
                <p style="color: var(--text-light); margin-top: 5px;">Feels like ${displayFeelsLike.toFixed(1)}${unit}</p>
            </div>
            <div class="weather-icon">${icon}</div>
        </div>
        
        <div class="weather-details">
            <div class="detail-item">
                <div class="detail-label">Min / Max</div>
                <div class="detail-value">${displayMin.toFixed(1)}${unit} / ${displayMax.toFixed(1)}${unit}</div>
            </div>
            <div class="detail-item">
                <div class="detail-label">Humidity</div>
                <div class="detail-value">${weather.humidity}%</div>
            </div>
            <div class="detail-item">
                <div class="detail-label">Wind Speed</div>
                <div class="detail-value">${weather.windSpeed} m/s</div>
            </div>
            <div class="detail-item">
                <div class="detail-label">Pressure</div>
                <div class="detail-value">${weather.pressure} hPa</div>
            </div>
            <div class="detail-item">
                <div class="detail-label">Visibility</div>
                <div class="detail-value">${(weather.visibility / 1000).toFixed(1)} km</div>
            </div>
            <div class="detail-item">
                <div class="detail-label">Cloudiness</div>
                <div class="detail-value">${weather.cloudiness}%</div>
            </div>
        </div>
    `;
    
    elements.currentWeather.innerHTML = html;
    elements.currentWeather.classList.add('show');
    elements.currentWeatherSection.classList.add('show');
    
    // Add favorite button listener
    document.getElementById('favoriteBtn').addEventListener('click', toggleFavorite);
}

function renderForecast() {
    if (!state.forecast || state.forecast.length === 0) return;
    
    // Group forecast by day and get one entry per day
    const dailyForecasts = [];
    const seenDays = new Set();
    
    state.forecast.forEach(item => {
        const date = new Date(item.timestamp * 1000);
        const dayKey = date.toDateString();
        
        if (!seenDays.has(dayKey)) {
            seenDays.add(dayKey);
            dailyForecasts.push(item);
        }
    });
    
    const html = dailyForecasts.slice(0, 5)
        .map(item => {
            const date = new Date(item.timestamp * 1000);
            const icon = WEATHER_ICONS[item.condition] || '🌤️';
            const displayTemp = convertTemperature(item.temperature);
            const unit = state.unit === 'C' ? '°C' : '°F';
            
            return `
                <div class="forecast-card">
                    <div class="forecast-date">${date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}</div>
                    <div class="forecast-icon">${icon}</div>
                    <div class="forecast-temp">${displayTemp.toFixed(1)}${unit}</div>
                    <div class="forecast-condition">${item.condition}</div>
                </div>
            `;
        })
        .join('');
    
    elements.forecastContainer.innerHTML = html;
    elements.forecastSection.classList.add('show');
}

function renderFavorites() {
    if (state.favorites.length === 0) {
        elements.favoritesList.style.display = 'none';
        elements.noFavorites.style.display = 'block';
        return;
    }
    
    elements.noFavorites.style.display = 'none';
    elements.favoritesList.style.display = 'grid';
    
    const html = state.favorites
        .map(favorite => {
            const icon = WEATHER_ICONS[favorite.condition] || '🌤️';
            const displayTemp = convertTemperature(favorite.temperature);
            const unit = state.unit === 'C' ? '°C' : '°F';
            
            return `
                <div class="favorite-card" data-city="${favorite.city}">
                    <button class="remove-favorite" title="Remove from favorites">×</button>
                    <div class="favorite-name">${favorite.city}</div>
                    <div style="font-size: 1.5rem; margin: 8px 0;">${icon}</div>
                    <div class="favorite-temp">${displayTemp.toFixed(1)}${unit}</div>
                    <div class="favorite-condition">${favorite.condition}</div>
                </div>
            `;
        })
        .join('');
    
    elements.favoritesList.innerHTML = html;
    
    // Add event listeners
    document.querySelectorAll('.favorite-card').forEach(card => {
        card.addEventListener('click', (e) => {
            if (!e.target.classList.contains('remove-favorite')) {
                const city = card.dataset.city;
                elements.searchInput.value = city;
                fetchWeather(city);
            }
        });
        
        card.querySelector('.remove-favorite').addEventListener('click', (e) => {
            e.stopPropagation();
            removeFavorite(card.dataset.city);
        });
    });
}

function renderRecent() {
    if (state.recent.length === 0) {
        elements.recentList.style.display = 'none';
        elements.noRecent.style.display = 'block';
        return;
    }
    
    elements.noRecent.style.display = 'none';
    elements.recentList.style.display = 'flex';
    
    const html = state.recent
        .slice(0, 10)
        .map(city => `<span class="recent-item">${city}</span>`)
        .join('');
    
    elements.recentList.innerHTML = html;
    
    document.querySelectorAll('.recent-item').forEach(item => {
        item.addEventListener('click', () => {
            const city = item.textContent;
            elements.searchInput.value = city;
            fetchWeather(city);
        });
    });
}

// ========== Favorite Management ==========
function toggleFavorite() {
    if (!state.currentWeather) return;
    
    const city = state.currentWeather.city;
    const isFavorite = state.favorites.some(fav => fav.city.toLowerCase() === city.toLowerCase());
    
    if (isFavorite) {
        removeFavorite(city);
    } else {
        addFavorite({
            city: state.currentWeather.city,
            country: state.currentWeather.country,
            temperature: state.currentWeather.temperature,
            condition: state.currentWeather.condition,
            icon: WEATHER_ICONS[state.currentWeather.condition] || '🌤️'
        });
    }
    
    renderCurrentWeather();
    renderFavorites();
}

function addFavorite(favorite) {
    const exists = state.favorites.some(fav => fav.city.toLowerCase() === favorite.city.toLowerCase());
    if (!exists) {
        state.favorites.push(favorite);
        saveToStorage();
    }
}

function removeFavorite(city) {
    state.favorites = state.favorites.filter(fav => fav.city.toLowerCase() !== city.toLowerCase());
    saveToStorage();
    renderFavorites();
}

// ========== Recent Searches ==========
function addToRecent(city) {
    // Remove if already exists
    state.recent = state.recent.filter(c => c.toLowerCase() !== city.toLowerCase());
    // Add to beginning
    state.recent.unshift(city);
    // Keep only last 20
    state.recent = state.recent.slice(0, 20);
    
    saveToStorage();
    renderRecent();
    elements.searchInput.value = '';
}

// ========== Unit Conversion ==========
function toggleUnit() {
    state.unit = state.unit === 'C' ? 'F' : 'C';
    saveToStorage();
    updateUnitDisplay();
    
    if (state.currentWeather) {
        renderCurrentWeather();
    }
    if (state.forecast) {
        renderForecast();
    }
    renderFavorites();
}

function updateUnitDisplay() {
    elements.unitToggleBtn.textContent = `°${state.unit}`;
    elements.unitToggleBtn.classList.toggle('active', state.unit === 'C');
}

function convertTemperature(celsius) {
    if (state.unit === 'C') return celsius;
    return (celsius * 9/5) + 32;
}

// ========== UI Helpers ==========
function showError(message) {
    elements.errorMessage.textContent = message;
    elements.errorMessage.classList.add('show');
    
    // Auto-hide after 5 seconds
    setTimeout(clearError, 5000);
}

function clearError() {
    elements.errorMessage.classList.remove('show');
    elements.errorMessage.textContent = '';
}

function showLoading(show) {
    if (show) {
        elements.loadingSpinner.classList.add('show');
    } else {
        elements.loadingSpinner.classList.remove('show');
    }
}

// ========== Start Application ==========
document.addEventListener('DOMContentLoaded', init);
