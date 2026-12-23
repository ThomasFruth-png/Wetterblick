"""Shared configuration for the Wetterblick panel."""
DOMAIN = "wetterblick"
PANEL = DOMAIN
PANEL_COMPONENT = "wetterblick-panel"
ASSETS = "/wetterblick-assets/0.2.1"
DEFAULT_STATION_NAME = "Wetterstation"
ALLSKY_MEDIA_KEYS = (
    "allsky_media_daily",
    "allsky_media_mini",
    "allsky_media_day",
    "allsky_media_night",
)

SENSOR_KEYS = (
    "temperature",
    "humidity",
    "dew_point",
    "pressure",
    "wind_speed",
    "wind_gust",
    "wind_direction",
    "rain_today",
    "illuminance",
    "uv",
    "solar_radiation",
)
ENTITY_DOMAINS = {key: "sensor" for key in SENSOR_KEYS} | {
    "camera": "camera",
    "forecast": "weather",
}
