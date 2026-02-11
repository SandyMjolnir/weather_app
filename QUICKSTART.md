# Weather Dashboard - Quick Start Guide

## Prerequisites

Before starting, make sure you have:
- Python 3.8+ installed
- A free OpenWeatherMap API key from https://openweathermap.org/api

## Step 1: Get OpenWeatherMap API Key

1. Go to https://openweathermap.org/api
2. Sign up for a free account
3. Navigate to your API keys section
4. Copy your API key

## Step 2: Setup Backend

### Windows

1. **Open PowerShell in the project root** (c:\Sandeep\WeatherApp)

2. **Create virtual environment:**
   ```powershell
   python -m venv venv
   ```

3. **Activate virtual environment:**
   ```powershell
   .\venv\Scripts\Activate.ps1
   ```
   
   If you get an execution policy error, run:
   ```powershell
   Set-ExecutionPolicy -ExecutionPolicy RemoteSigned -Scope CurrentUser
   ```

4. **Install dependencies:**
   ```powershell
   pip install -r requirements.txt
   ```

5. **Create .env file in backend folder:**
   ```powershell
   Copy-Item backend\.env.example backend\.env
   ```
   Then edit `backend\.env` and replace `your_api_key_here` with your actual API key.

6. **Run Flask server:**
   ```powershell
   python backend/app.py
   ```

   You should see:
   ```
   * Running on http://127.0.0.1:5000
   * Press CTRL+C to quit
   ```

### macOS/Linux

1. **Open Terminal in the project root**

2. **Create virtual environment:**
   ```bash
   python3 -m venv venv
   ```

3. **Activate virtual environment:**
   ```bash
   source venv/bin/activate
   ```

4. **Install dependencies:**
   ```bash
   pip install -r requirements.txt
   ```

5. **Create .env file:**
   ```bash
   cp backend/.env.example backend/.env
   ```
   Then edit `backend/.env` and add your API key.

6. **Run Flask server:**
   ```bash
   python backend/app.py
   ```

## Step 3: Setup Frontend

### Option A: Simple HTTP Server (Recommended)

1. **Open a new terminal** (keep Flask running in the first one)

2. **Navigate to frontend directory and start server:**

   **Windows (PowerShell):**
   ```powershell
   cd frontend
   python -m http.server 8000
   ```

   **macOS/Linux (Terminal):**
   ```bash
   cd frontend
   python3 -m http.server 8000
   ```

3. **Open browser and go to:**
   ```
   http://localhost:8000
   ```

### Option B: Open HTML Directly

Simply double-click `frontend/index.html` to open it in your browser.

## Testing the App

1. Search for a city (e.g., "London", "New York", "Tokyo")
2. View current weather and 5-day forecast
3. Add favorite locations
4. Toggle between Celsius and Fahrenheit
5. Check recent searches

## API Endpoints

### Health Check
```
GET http://localhost:5000/api/health
```

### Get Current Weather
```
POST http://localhost:5000/api/weather
Content-Type: application/json

{
  "city": "London"
}
```

### Get 5-Day Forecast
```
GET http://localhost:5000/api/forecast/London
```

### Search Cities
```
GET http://localhost:5000/api/search?query=Lon
```

## Troubleshooting

### "Cannot connect to server"
- Make sure Flask is running on http://localhost:5000
- Check that CORS is enabled (should be by default)

### "API key not configured"
- Create `backend/.env` file if it doesn't exist
- Add your OpenWeatherMap API key
- Restart Flask server

### "City not found"
- Make sure you're searching with a valid city name
- Check OpenWeatherMap for supported cities

### CORS Errors
- Flask-CORS is already configured to allow requests from `*`
- If issues persist, edit `backend/app.py` CORS settings

### Port Already in Use
- Flask (port 5000): `python -m flask run --port 5001`
- HTTP Server (port 8000): `python -m http.server 8001`

## Project Structure

```
WeatherApp/
├── backend/
│   ├── app.py                 # Flask application with API endpoints
│   ├── config.py              # Configuration management
│   └── .env                   # Environment variables (create from .env.example)
├── frontend/
│   ├── index.html             # Main HTML page
│   ├── style.css              # Styling
│   └── script.js              # Frontend logic
├── requirements.txt           # Python dependencies
├── README.md                  # Project documentation
└── QUICKSTART.md              # This file
```

## Features Implemented

✅ Search weather by city name
✅ Display current weather (temperature, condition, humidity, wind, pressure)
✅ Show 5-day forecast
✅ Save favorite locations
✅ Toggle between Celsius/Fahrenheit
✅ Recent searches history
✅ Responsive design (mobile, tablet, desktop)
✅ Error handling and loading states
✅ Local data caching
✅ LocalStorage for favorites and preferences

## Next Steps

1. **Deploy Backend:**
   - Use Heroku, Railway, or Render
   - Set environment variables on hosting platform

2. **Deploy Frontend:**
   - Use Vercel, Netlify, or GitHub Pages
   - Update API_BASE_URL in script.js to point to deployed backend

3. **Enhancements:**
   - Add geolocation-based weather
   - Implement weather alerts
   - Add multiple language support
   - Create mobile app

## Support

For issues with OpenWeatherMap API:
- Visit: https://openweathermap.org/faq
- API Documentation: https://openweathermap.org/api

For Python/Flask issues:
- Flask Docs: https://flask.palletsprojects.com/
- Requests Docs: https://requests.readthedocs.io/

## License

MIT License - Feel free to use and modify!
