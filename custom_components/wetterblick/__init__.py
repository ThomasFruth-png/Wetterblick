"""A read-only Home Assistant panel for an existing weather station."""
from __future__ import annotations

from dataclasses import dataclass, field
import logging
from pathlib import Path

from homeassistant.components import frontend, panel_custom, websocket_api
from homeassistant.components.http import StaticPathConfig
from homeassistant.config_entries import ConfigEntry
from homeassistant.core import HomeAssistant
from homeassistant.exceptions import ConfigEntryError
from homeassistant.helpers import config_validation as cv

from .const import ASSETS, DOMAIN, PANEL, PANEL_COMPONENT
from .readings import ForecastCache, async_context, async_forecast

CONFIG_SCHEMA = cv.config_entry_only_config_schema(DOMAIN)

_LOGGER = logging.getLogger(__name__)


@dataclass(slots=True)
class RuntimeData:
    """Keep acquisition state private to one loaded config entry."""

    forecast: ForecastCache = field(default_factory=ForecastCache)


type WeatherEntry = ConfigEntry[RuntimeData]


async def async_setup(hass: HomeAssistant, config: dict) -> bool:
    """Register read-only frontend assets and WebSocket commands once."""
    asset_dir = Path(__file__).parent / "frontend"
    if not await hass.async_add_executor_job((asset_dir / "panel.js").is_file):
        _LOGGER.error("Wetterblick: Das gebündelte Frontend panel.js fehlt")
        return False

    await hass.http.async_register_static_paths(
        [StaticPathConfig(ASSETS, str(asset_dir), False)]
    )
    websocket_api.async_register_command(hass, async_context)
    websocket_api.async_register_command(hass, async_forecast)
    return True


async def async_setup_entry(hass: HomeAssistant, entry: WeatherEntry) -> bool:
    """Add the authenticated native panel without touching existing dashboards."""
    if PANEL in hass.data.get(frontend.DATA_PANELS, {}):
        raise ConfigEntryError(
            "Wetterblick: Der Pfad /wetterblick wird bereits von einem anderen Panel genutzt."
        )
    entry.runtime_data = RuntimeData()
    await panel_custom.async_register_panel(
        hass,
        frontend_url_path=PANEL,
        webcomponent_name=PANEL_COMPONENT,
        sidebar_title="Wetterblick",
        sidebar_icon="mdi:weather-partly-cloudy",
        module_url=f"{ASSETS}/panel.js?v=20261223-mini-complete2",
        require_admin=False,
        embed_iframe=False,
    )
    return True


async def async_unload_entry(hass: HomeAssistant, entry: WeatherEntry) -> bool:
    """Remove only our own sidebar item."""
    frontend.async_remove_panel(hass, PANEL, warn_if_unknown=False)
    return True
