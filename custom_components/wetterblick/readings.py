"""Read-only WebSocket API constrained by Home Assistant read permissions."""
from __future__ import annotations

import asyncio
from collections.abc import Mapping
from dataclasses import dataclass, field
from math import isfinite
from time import monotonic
from typing import Any

import voluptuous as vol

from homeassistant.auth.permissions.const import POLICY_CONTROL, POLICY_READ
from homeassistant.components import websocket_api
from homeassistant.components.weather.const import WeatherEntityFeature
from homeassistant.config_entries import ConfigEntryState
from homeassistant.const import ATTR_SUPPORTED_FEATURES, STATE_UNAVAILABLE, STATE_UNKNOWN
from homeassistant.core import Context, callback
from homeassistant.helpers import entity_registry as er
from homeassistant.exceptions import HomeAssistantError
from homeassistant.util.dt import parse_datetime

from .const import ALLSKY_MEDIA_KEYS, DEFAULT_STATION_NAME, DOMAIN, ENTITY_DOMAINS

_REFRESH_SECONDS = 300
_RETRY_SECONDS = 45
_FORECAST_FEATURES = {
    "hourly": WeatherEntityFeature.FORECAST_HOURLY,
    "daily": WeatherEntityFeature.FORECAST_DAILY,
}
_LIMITS = {"hourly": 72, "daily": 14}
_FORECAST_NUMBERS = {
    "temperature",
    "templow",
    "apparent_temperature",
    "cloud_coverage",
    "dew_point",
    "humidity",
    "precipitation",
    "precipitation_probability",
    "pressure",
    "uv_index",
    "wind_speed",
    "wind_gust_speed",
}
_FORECAST_UNITS = ("temperature_unit", "precipitation_unit", "pressure_unit", "wind_speed_unit")


def _loaded_entry(hass):
    return next(
        (
            entry
            for entry in hass.config_entries.async_entries(DOMAIN)
            if entry.state is ConfigEntryState.LOADED
        ),
        None,
    )


def _parse_aware_timestamp(value):
    if not isinstance(value, str) or len(value) > 64:
        return None
    try:
        dt = parse_datetime(value)
    except ValueError:
        return None
    return dt if dt is not None and dt.tzinfo is not None else None


def _timestamps(hass, config):
    """Report physical poll clocks, never HA's state update time."""
    registry = er.async_get(hass)
    timestamps = {}
    for key, domain in ENTITY_DOMAINS.items():
        entity = config.get(key)
        if domain != "sensor" or not entity:
            continue
        for suffix in ("_zeitstempel", "_timestamp"):
            candidate = entity + suffix
            state = hass.states.get(candidate)
            if state is not None and (
                state.attributes.get("device_class") == "timestamp"
                or _parse_aware_timestamp(state.state)
            ):
                timestamps[key] = candidate
                break
            registered = registry.async_get(candidate)
            if registered and not registered.disabled and (
                registered.device_class == "timestamp"
                or registered.original_device_class == "timestamp"
            ):
                timestamps[key] = candidate
                break

    sample_time = timestamps.get("temperature")
    temperature = config.get("temperature") or ""
    if sample_time and temperature.startswith("sensor.ecowitt_"):
        # The local RS485 bridge derives these from the same station poll.
        # Only infer for matching entity stems; generic derivative sensors are
        # deliberately left without a source clock.
        for suffix, dew_suffix, rain_suffix in (
            ("_temperatur", "_taupunkt", "_niederschlag_heute"),
            ("_temperature", "_dew_point", "_rain_today"),
        ):
            if not temperature.endswith(suffix):
                continue
            stem = temperature.removesuffix(suffix)
            for key, name in (("dew_point", dew_suffix), ("rain_today", rain_suffix)):
                if config.get(key) == stem + name:
                    timestamps.setdefault(key, sample_time)
    return timestamps, sample_time


def _can_read(user, entity_id):
    """Check only concrete entity IDs configured for this dashboard."""
    return isinstance(entity_id, str) and (
        user.is_admin or user.permissions.check_entity(entity_id, POLICY_READ)
    )


@websocket_api.websocket_command({vol.Required("type"): f"{DOMAIN}/context"})
@callback
def async_context(hass, connection, msg):
    """Expose only configured sources the authenticated viewer can read."""
    entry = _loaded_entry(hass)
    user = connection.user
    data = {}
    if entry:
        sources = {
            key: entity
            for key in ENTITY_DOMAINS
            if _can_read(user, entity := entry.data.get(key))
        }
        sky_allowed = user.is_admin or "camera" in sources
        data = {
            "station_name": entry.data.get("station_name", DEFAULT_STATION_NAME),
            "allsky_video": sky_allowed and entry.data.get("allsky_video", False) is True,
            **sources,
            **{
                key: "media-source://media_source/local/" + entry.data[key]
                for key in ALLSKY_MEDIA_KEYS
                if sky_allowed and key in entry.data
            },
        }
    timestamps, _ = _timestamps(hass, data) if entry else ({}, None)
    timestamps = {
        key: entity for key, entity in timestamps.items() if _can_read(user, entity)
    }
    sample_time = timestamps.get("temperature")
    connection.send_result(
        msg["id"],
        {
            "loaded": entry is not None,
            "config": data,
            "timezone": hass.config.time_zone,
            "timestamps": timestamps,
            "sample_time": sample_time,
        },
    )


def _result(status, *, entity=None, errors=None, units=None, hourly=None, daily=None):
    return {
        "status": status,
        "entity": entity,
        "errors": errors or {},
        "units": units or {},
        "hourly": hourly or [],
        "daily": daily or [],
    }


def _normalise_response(response, entity, count):
    """Keep standard Home Assistant fields and cap the response size."""
    if not isinstance(response, Mapping):
        return []
    weather = response.get(entity)
    rows = weather.get("forecast") if isinstance(weather, Mapping) else None
    if not isinstance(rows, (list, tuple)):
        return []
    clean = []
    for row in rows[:count]:
        if not isinstance(row, Mapping):
            continue
        dt = row.get("datetime")
        if not isinstance(dt, str) or len(dt) > 64:
            continue
        try:
            if parse_datetime(dt) is None:
                continue
        except ValueError:
            continue
        item = {"datetime": dt}
        for key in _FORECAST_NUMBERS:
            value = row.get(key)
            if type(value) in (float, int) and isfinite(value):
                item[key] = value
        for key in ("condition", "wind_bearing"):
            value = row.get(key)
            if isinstance(value, str) and len(value) <= 64:
                item[key] = value
        bearing = row.get("wind_bearing")
        if type(bearing) in (int, float) and isfinite(bearing):
            item["wind_bearing"] = bearing
        if isinstance(row.get("is_daytime"), bool):
            item["is_daytime"] = row["is_daytime"]
        clean.append(item)
    return clean


@dataclass(slots=True)
class ForecastCache:
    """Coalesce concurrent panel reads of the existing HA weather provider."""

    _lock: asyncio.Lock = field(default_factory=asyncio.Lock)
    _until: float = 0.0
    _cache_key: tuple[Any, ...] | None = None
    _value: dict | None = None

    async def read(self, hass, entity, user_id, *, control_user_id):
        if not entity:
            return _result("not_configured")
        async with self._lock:
            state = hass.states.get(entity)
            if not state or state.state in (STATE_UNAVAILABLE, STATE_UNKNOWN):
                return _result("unavailable", entity=entity)
            units = {
                name: state.attributes[name]
                for name in _FORECAST_UNITS
                if isinstance(state.attributes.get(name), str)
            }
            features = state.attributes.get(ATTR_SUPPORTED_FEATURES)
            features = features if isinstance(features, int) else 0
            key = (user_id, entity, features, *units.items())
            if key == self._cache_key and self._value is not None and monotonic() < self._until:
                return self._value

            errors = {}
            rows = {kind: [] for kind in _FORECAST_FEATURES}

            async def fetch(kind):
                feature = _FORECAST_FEATURES[kind]
                if not features & feature:
                    errors[kind] = "unsupported"
                    return
                try:
                    async with asyncio.timeout(8):
                        response = await hass.services.async_call(
                            "weather",
                            "get_forecasts",
                            {"type": kind},
                            target={"entity_id": entity},
                            blocking=True,
                            return_response=True,
                            context=Context(user_id=control_user_id),
                        )
                except (HomeAssistantError, TimeoutError):
                    errors[kind] = "unavailable"
                    return
                rows[kind] = _normalise_response(response, entity, _LIMITS[kind])
                if not rows[kind]:
                    errors[kind] = "empty"

            await asyncio.gather(*(fetch(kind) for kind in _FORECAST_FEATURES))
            status = "ok" if not errors else "partial" if any(rows.values()) else "unavailable"
            self._value = _result(status, entity=entity, errors=errors, units=units, **rows)
            self._cache_key = key
            self._until = monotonic() + (
                _RETRY_SECONDS if "unavailable" in errors.values() else _REFRESH_SECONDS
            )
            return self._value


@websocket_api.websocket_command({vol.Required("type"): f"{DOMAIN}/forecast"})
@websocket_api.async_response
async def async_forecast(hass, connection, msg):
    """Get forecast for the one configured weather entity, never caller supplied."""
    entry = _loaded_entry(hass)
    entity = entry.data.get("forecast") if entry else None
    user = connection.user
    if not _can_read(user, entity) or not entity.startswith("weather."):
        connection.send_result(msg["id"], _result("not_configured"))
        return
    # HA's entity service asks for control rights even for get_forecasts.
    # Broker only this fixed read for a permitted reader, never a caller-selected
    # target or service. Keep the forecast cache separated by the actual viewer.
    control_user_id = (
        user.id if user.is_admin or user.permissions.check_entity(entity, POLICY_CONTROL) else None
    )
    connection.send_result(
        msg["id"],
        await entry.runtime_data.forecast.read(
            hass, entity, user.id, control_user_id=control_user_id
        ),
    )
