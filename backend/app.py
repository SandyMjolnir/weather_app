from flask import Flask, request, jsonify
from flask_cors import CORS
import requests
from config import config
import time

# Initialize Flask app
app = Flask(__name__)
app.config.from_object(config)

# Enable CORS
CORS(app, resources={r"/api/*": {"origins": "*"}})

# Simple in-memory cache
cache = {}

def get_cached(key):
    """Get data from cache if not expired"""
    if key in cache:
        data, timestamp = cache[key]
        if time.time() - timestamp < app.config['CACHE_TTL']:
            return data
        else:
            del cache[key]
    return None

def set_cache(key, data):
    """Store data in cache with timestamp"""
    cache[key] = (data, time.time())

def validate_city(city):
    """Validate city name input"""
    if not city:
        return False, "City name is required"
    if len(city.strip()) == 0:
        return False, "City name cannot be empty"
    if len(city) > 100:
        return False, "City name is too long"
    return True, None

def fetch_weather_from_api(city):
    """Fetch weather data from OpenWeatherMap API"""
    try:
        params = {
            'q': city,
            'appid': app.config['OPENWEATHER_API_KEY'],
            'units': 'metric'
        }
        
        response = requests.get(
            app.config['OPENWEATHER_CURRENT'],
            params=params,
            timeout=5,
            verify=False  # Disable SSL verification for development
        )
        
        if response.status_code == 200:
            return response.json()
        elif response.status_code == 404:
            return None
        else:
            return None
            
    except requests.exceptions.RequestException as e:
        print(f"API Error: {e}")
        return None

def transform_weather_data(raw_data):
    """Transform OpenWeatherMap response to our format"""
    if not raw_data:
        return None
    
    try:
        transformed = {
            'success': True,
            'city': raw_data.get('name', ''),
            'country': raw_data.get('sys', {}).get('country', ''),
            'temperature': raw_data.get('main', {}).get('temp', 0),
            'feelsLike': raw_data.get('main', {}).get('feels_like', 0),
            'tempMin': raw_data.get('main', {}).get('temp_min', 0),
            'tempMax': raw_data.get('main', {}).get('temp_max', 0),
            'humidity': raw_data.get('main', {}).get('humidity', 0),
            'pressure': raw_data.get('main', {}).get('pressure', 0),
            'windSpeed': raw_data.get('wind', {}).get('speed', 0),
            'windDeg': raw_data.get('wind', {}).get('deg', 0),
            'cloudiness': raw_data.get('clouds', {}).get('all', 0),
            'visibility': raw_data.get('visibility', 0),
            'condition': raw_data.get('weather', [{}])[0].get('main', ''),
            'description': raw_data.get('weather', [{}])[0].get('description', ''),
            'icon': raw_data.get('weather', [{}])[0].get('icon', ''),
            'timestamp': raw_data.get('dt', 0),
            'sunrise': raw_data.get('sys', {}).get('sunrise', 0),
            'sunset': raw_data.get('sys', {}).get('sunset', 0),
        }
        return transformed
    except Exception as e:
        print(f"Transform Error: {e}")
        return None

@app.route('/api/health', methods=['GET'])
def health_check():
    """Health check endpoint"""
    return jsonify({
        'status': 'healthy',
        'service': 'Weather Dashboard Backend',
        'version': '1.0.0'
    }), 200

@app.route('/api/weather', methods=['POST'])
def get_weather():
    """Get current weather for a city"""
    try:
        data = request.get_json()
        city = data.get('city', '').strip()
        
        # Validate input
        is_valid, error_msg = validate_city(city)
        if not is_valid:
            return jsonify({
                'success': False,
                'error': error_msg
            }), 400
        
        # Check cache
        cache_key = f"weather:{city.lower()}"
        cached_data = get_cached(cache_key)
        if cached_data:
            return jsonify(cached_data), 200
        
        # Check API key
        if not app.config['OPENWEATHER_API_KEY']:
            return jsonify({
                'success': False,
                'error': 'API key not configured'
            }), 500
        
        # Fetch from API
        raw_weather = fetch_weather_from_api(city)
        
        if raw_weather is None:
            return jsonify({
                'success': False,
                'error': f'City "{city}" not found'
            }), 404
        
        # Transform data
        weather_data = transform_weather_data(raw_weather)
        
        if not weather_data:
            return jsonify({
                'success': False,
                'error': 'Failed to process weather data'
            }), 500
        
        # Cache the result
        set_cache(cache_key, weather_data)
        
        return jsonify(weather_data), 200
        
    except Exception as e:
        print(f"Error: {e}")
        return jsonify({
            'success': False,
            'error': 'Internal server error'
        }), 500

@app.route('/api/forecast/<city>', methods=['GET'])
def get_forecast(city):
    """Get 5-day weather forecast for a city"""
    try:
        city = city.strip()
        
        # Validate input
        is_valid, error_msg = validate_city(city)
        if not is_valid:
            return jsonify({
                'success': False,
                'error': error_msg
            }), 400
        
        # Check cache
        cache_key = f"forecast:{city.lower()}"
        cached_data = get_cached(cache_key)
        if cached_data:
            return jsonify(cached_data), 200
        
        # Check API key
        if not app.config['OPENWEATHER_API_KEY']:
            return jsonify({
                'success': False,
                'error': 'API key not configured'
            }), 500
        
        # Fetch from API
        try:
            params = {
                'q': city,
                'appid': app.config['OPENWEATHER_API_KEY'],
                'units': 'metric',
                'cnt': 40  # 5 days * 8 (3-hour intervals)
            }
            
            response = requests.get(
                app.config['OPENWEATHER_FORECAST'],
                params=params,
                timeout=5,
                verify=False  # Disable SSL verification for development
            )
            
            if response.status_code != 200:
                return jsonify({
                    'success': False,
                    'error': f'City "{city}" not found'
                }), 404
            
            raw_forecast = response.json()
            
            # Transform forecast data
            forecast_list = []
            for item in raw_forecast.get('list', []):
                forecast_item = {
                    'timestamp': item.get('dt', 0),
                    'temperature': item.get('main', {}).get('temp', 0),
                    'feelsLike': item.get('main', {}).get('feels_like', 0),
                    'tempMin': item.get('main', {}).get('temp_min', 0),
                    'tempMax': item.get('main', {}).get('temp_max', 0),
                    'humidity': item.get('main', {}).get('humidity', 0),
                    'pressure': item.get('main', {}).get('pressure', 0),
                    'windSpeed': item.get('wind', {}).get('speed', 0),
                    'cloudiness': item.get('clouds', {}).get('all', 0),
                    'condition': item.get('weather', [{}])[0].get('main', ''),
                    'description': item.get('weather', [{}])[0].get('description', ''),
                    'icon': item.get('weather', [{}])[0].get('icon', ''),
                    'rain': item.get('rain', {}).get('3h', 0)
                }
                forecast_list.append(forecast_item)
            
            forecast_data = {
                'success': True,
                'city': raw_forecast.get('city', {}).get('name', ''),
                'country': raw_forecast.get('city', {}).get('country', ''),
                'forecast': forecast_list
            }
            
            # Cache the result
            set_cache(cache_key, forecast_data)
            
            return jsonify(forecast_data), 200
            
        except requests.exceptions.RequestException as e:
            print(f"API Error: {e}")
            return jsonify({
                'success': False,
                'error': 'Failed to fetch forecast data'
            }), 500
            
    except Exception as e:
        print(f"Error: {e}")
        return jsonify({
            'success': False,
            'error': 'Internal server error'
        }), 500

@app.route('/api/search', methods=['GET'])
def search_cities():
    """Search for cities (returns mock data - enhance with real API if needed)"""
    try:
        query = request.args.get('query', '').strip().lower()
        
        if not query or len(query) < 2:
            return jsonify({
                'success': False,
                'error': 'Query too short (minimum 2 characters)'
            }), 400
        
        # Mock city suggestions
        # In production, you could use OpenWeatherMap's city finder or a separate cities database
        cities_db = [
            'London', 'Paris', 'New York', 'Tokyo', 'Sydney', 'Dubai', 'Toronto',
            'Los Angeles', 'Berlin', 'Madrid', 'Rome', 'Amsterdam', 'Moscow',
            'Bangkok', 'Singapore', 'Hong Kong', 'Mumbai', 'Delhi', 'Cairo',
            'Istanbul', 'Mexico City', 'Vancouver', 'Barcelona', 'Vienna', 'Prague'
        ]
        
        results = [city for city in cities_db if query in city.lower()][:10]
        
        return jsonify({
            'success': True,
            'query': query,
            'results': results
        }), 200
        
    except Exception as e:
        print(f"Error: {e}")
        return jsonify({
            'success': False,
            'error': 'Internal server error'
        }), 500

@app.errorhandler(404)
def not_found(error):
    """Handle 404 errors"""
    return jsonify({
        'success': False,
        'error': 'Endpoint not found'
    }), 404

@app.errorhandler(500)
def server_error(error):
    """Handle 500 errors"""
    return jsonify({
        'success': False,
        'error': 'Internal server error'
    }), 500

if __name__ == '__main__':
    # For development only
    # In production, use a production WSGI server like gunicorn
    app.run(
        host='0.0.0.0',
        port=5000,
        debug=app.config['DEBUG']
    )
