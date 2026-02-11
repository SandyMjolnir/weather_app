import os
from dotenv import load_dotenv

# Load environment variables from .env file
load_dotenv()

class Config:
    """Base configuration"""
    OPENWEATHER_API_KEY = os.getenv('OPENWEATHER_API_KEY', '')
    FLASK_ENV = os.getenv('FLASK_ENV', 'development')
    DEBUG = os.getenv('FLASK_DEBUG', False)
    CORS_ORIGINS = os.getenv('CORS_ORIGINS', '*')
    CACHE_TTL = int(os.getenv('CACHE_TTL', 600))  # 10 minutes
    
    # OpenWeatherMap API endpoints
    OPENWEATHER_BASE_URL = 'https://api.openweathermap.org/data/2.5'
    OPENWEATHER_CURRENT = f'{OPENWEATHER_BASE_URL}/weather'
    OPENWEATHER_FORECAST = f'{OPENWEATHER_BASE_URL}/forecast'

class DevelopmentConfig(Config):
    """Development configuration"""
    DEBUG = True

class ProductionConfig(Config):
    """Production configuration"""
    DEBUG = False

# Select config based on environment
config = DevelopmentConfig if os.getenv('FLASK_ENV') == 'development' else ProductionConfig
