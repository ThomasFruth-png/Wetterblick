"""Map existing HA entities without polling or altering any of them."""
from __future__ import annotations

import re

import probatio
import voluptuous as vol

from homeassistant import config_entries
from homeassistant.data_entry_flow import section
from homeassistant.helpers import config_validation as cv, entity_registry as er
from homeassistant.helpers.selector import (
    BooleanSelector,
    EntitySelector,
    EntitySelectorConfig,
    TextSelector,
)

from .const import ALLSKY_MEDIA_KEYS, DEFAULT_STATION_NAME, DOMAIN, ENTITY_DOMAINS

_MEDIA_FILE = re.compile(
    r"(?:[a-z0-9][a-z0-9._-]*/)*[a-z0-9][a-z0-9._-]*\.(?:mp4|m4v|webm)",
    re.IGNORECASE | re.ASCII,
)


def _selector(domain: str) -> EntitySelector:
    return EntitySelector(EntitySelectorConfig(filter={"domain": domain}))


def _schema() -> probatio.Schema:
    return probatio.Schema(
        {
            probatio.Required("station_name", default=DEFAULT_STATION_NAME): TextSelector(),
            probatio.Required("temperature"): _selector("sensor"),
            **{
                probatio.Optional(key): _selector(domain)
                for key, domain in ENTITY_DOMAINS.items()
                if key != "temperature"
            },
            probatio.Optional("allsky_video", default=False): BooleanSelector(),
            probatio.Optional("timelapse_files"): section(
                probatio.Schema(
                    {probatio.Optional(key): TextSelector() for key in ALLSKY_MEDIA_KEYS}
                ),
                {"collapsed": True},
            ),
        }
    )


class WetterblickFlow(config_entries.ConfigFlow, domain=DOMAIN):
    """Offer one dashboard and allow a safe source remap."""

    VERSION = 1

    async def async_step_user(self, user_input=None):
        if self._async_current_entries():
            return self.async_abort(reason="single_instance_allowed")
        return await self._sources("user", user_input)

    async def async_step_reconfigure(self, user_input=None):
        return await self._sources("reconfigure", user_input)

    async def _sources(self, step, user_input):
        entry = self._get_reconfigure_entry() if step == "reconfigure" else None
        errors = {}
        if user_input is not None:
            data, errors = self._normalise(user_input)
            if not errors:
                if entry is not None:
                    return self.async_update_reload_and_abort(
                        entry, title=data["station_name"], data=data
                    )
                return self.async_create_entry(title=data["station_name"], data=data)

        suggestion = user_input if user_input is not None else {}
        if user_input is None and entry:
            suggestion = {k: v for k, v in entry.data.items() if k not in ALLSKY_MEDIA_KEYS}
            suggestion["timelapse_files"] = {
                key: entry.data[key] for key in ALLSKY_MEDIA_KEYS if key in entry.data
            }
        return self.async_show_form(
            step_id=step,
            data_schema=self.add_suggested_values_to_schema(_schema(), suggestion),
            errors=errors,
        )

    def _normalise(self, user_input):
        errors = {}
        name = user_input.get("station_name")
        name = name.strip() if isinstance(name, str) else ""
        if not name or len(name) > 80:
            errors["station_name"] = "invalid_name"
        data = {"station_name": name, "allsky_video": user_input.get("allsky_video") is True}
        videos = user_input.get("timelapse_files", {})
        chosen = set()
        for key in ALLSKY_MEDIA_KEYS:
            path = videos.get(key, "").strip()
            if not path:
                continue
            if len(path) > 400 or not _MEDIA_FILE.fullmatch(path):
                errors["base"] = "invalid_media_path"
                continue
            if path in chosen:
                errors["base"] = "duplicate_media_path"
                continue
            chosen.add(path)
            data[key] = path
        registry = er.async_get(self.hass)
        used = set()
        for key, domain in ENTITY_DOMAINS.items():
            value = user_input.get(key)
            if value is None or value == "":
                if key == "temperature":
                    errors[key] = "entity_missing"
                continue
            try:
                value = cv.entity_id(value)
            except (vol.Invalid, probatio.Invalid):
                errors[key] = "entity_missing"
                continue
            if value.partition(".")[0] != domain:
                errors[key] = "entity_domain"
                continue
            record = registry.async_get(value)
            if not self.hass.states.get(value) and record is None:
                errors[key] = "entity_missing"
                continue
            if record and record.disabled:
                errors[key] = "entity_disabled"
                continue
            if value in used:
                errors[key] = "entity_duplicate"
                continue
            used.add(value)
            data[key] = value
        return data, errors
