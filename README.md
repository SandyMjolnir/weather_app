# Weather Dashboard App

A simple weather dashboard built with HTML/CSS/JavaScript frontend and Python Flask backend, fetching data from OpenWeatherMap API.

## Features

- Search for weather by city name
- Display current weather conditions (temperature, humidity, wind speed, pressure)
- 5-day weather forecast
- Save favorite locations
- Toggle between Celsius and Fahrenheit
- Responsive design for mobile, tablet, and desktop
- Offline support with cached data

## Project Structure

```
WeatherApp/
├── frontend/
│   ├── index.html      # Main HTML page
│   ├── style.css       # Styling
│   └── script.js       # Frontend logic
├── backend/
│   ├── app.py          # Flask application
│   └── config.py       # Configuration
├── requirements.txt    # Python dependencies
└── README.md           # This file
```

## Setup Instructions

### Prerequisites
- Python 3.8+
- OpenWeatherMap API Key (free from https://openweathermap.org/api)

### Backend Setup

1. **Create virtual environment:**
   ```bash
   python -m venv venv
   ```

2. **Activate virtual environment:**
   - Windows: `venv\Scripts\activate`
   - macOS/Linux: `source venv/bin/activate`

3. **Install dependencies:**
   ```bash
   pip install -r requirements.txt
   ```

4. **Create .env file in backend folder:**
   ```
   OPENWEATHER_API_KEY=your_api_key_here
   FLASK_ENV=development
   FLASK_DEBUG=True
   ```

5. **Run Flask server:**
   ```bash
   python backend/app.py
   ```
   Server runs on http://localhost:5000

### Frontend Setup

1. **Open frontend/index.html** in a web browser or use a local server:
   ```bash
   # Using Python
   python -m http.server 8000 --directory frontend
   ```
   Then visit http://localhost:8000

## API Endpoints

### Get Current Weather
```
POST /api/weather
Content-Type: application/json

Request: { "city": "London" }
Response: {
  "success": true,
  "city": "London",
  "country": "GB",
  "temperature": 8.5,
  "humidity": 75,
  "windSpeed": 4.5,
  ...
}
```

### Get Weather Forecast
```
GET /api/forecast/<city>
Response: {
  "success": true,
  "forecast": [...]
}
```

### Search Cities
```
GET /api/search?query=<query>
Response: {
  "success": true,
  "results": [...]
}
```

## Usage

1. Start the Flask backend server
2. Open the frontend in your browser
3. Search for a city
4. View current weather and forecast
5. Add to favorites
6. Toggle temperature units

## Environment Variables

Create a `.env` file in the backend folder:

```
OPENWEATHER_API_KEY=your_api_key
FLASK_ENV=development
FLASK_DEBUG=True
CORS_ORIGINS=*
CACHE_TTL=600
```

## Technologies Used

- **Frontend:** HTML5, CSS3, Vanilla JavaScript
- **Backend:** Python, Flask, Flask-CORS
- **API:** OpenWeatherMap
- **Storage:** LocalStorage (client-side)

## Error Handling

- Network errors display user-friendly messages
- Offline mode with cached data
- Invalid city names show suggestions
- API rate limiting handled with caching

## Future Enhancements

- Add geolocation-based weather
- Implement weather alerts
- Add multiple language support
- Create mobile app with React Native
- Add weather charts and graphs
- Implement advanced forecasting

## License

MIT License
