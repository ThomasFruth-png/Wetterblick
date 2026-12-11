"""Load Wetterblick in actual HA Core, on synthetic local entities only."""
from __future__ import annotations

import asyncio
from functools import partial
from io import BytesIO
import json
from pathlib import Path
from socket import AF_INET, SOCK_STREAM, socket
import tempfile
from types import SimpleNamespace
from unittest.mock import patch
from zipfile import ZIP_DEFLATED, ZipFile

from aiohttp import ClientSession
from homeassistant import bootstrap, loader
from homeassistant.components.frontend import DATA_PANELS
from homeassistant.components.marketplace.repositories.base import RepositoryArchive, RepositoryManifest
from homeassistant.components.marketplace.repositories.integration import IntegrationRepository
from homeassistant.config_entries import SOURCE_RECONFIGURE, SOURCE_USER, ConfigEntryState
from homeassistant.const import EVENT_CALL_SERVICE
from homeassistant.core import HomeAssistant, SupportsResponse
from homeassistant.data_entry_flow import FlowResultType
from homeassistant.exceptions import Unauthorized

DOMAIN = "wetterblick"
DATA = {
    "station_name": "Wetterstation Test",
    "temperature": "sensor.ecowitt_test_temperatur",
    "humidity": "sensor.ecowitt_test_luftfeuchtigkeit",
    "dew_point": "sensor.ecowitt_test_taupunkt",
    "rain_today": "sensor.ecowitt_test_niederschlag_heute",
    "camera": "camera.sky",
    "forecast": "weather.local",
    "allsky_video": True,
}
MEDIA_FILE = "allsky/latest.mp4"
MEDIA_ID = "media-source://media_source/local/" + MEDIA_FILE


def build_archive(root):
    """Make the archive GitHub would serve, entirely offline."""
    data = BytesIO()
    paths = [root / "hacs.json", *(root / "custom_components" / DOMAIN).rglob("*")]
    with ZipFile(data, "w", ZIP_DEFLATED) as zf:
        for path in sorted(paths):
            part = path.relative_to(root)
            if path.is_file() and "__pycache__" not in part.parts:
                zf.write(path, "Wetterblick-0.2.0/" + part.as_posix())
    return RepositoryArchive(data.getvalue())


async def install_offline(hass, source):
    """Run Marketplace's archive writer and rescan against local fixture bytes."""
    market = SimpleNamespace(
        hass=hass,
        core=SimpleNamespace(config_path=hass.config.path()),
        repositories=SimpleNamespace(list_installed=[]),
        configuration=SimpleNamespace(plugin_path="www/community", theme_path="themes"),
        async_dispatch=lambda *args: None,
    )
    repository = IntegrationRepository(market, "ThomasFruth-png/Wetterblick")
    archive = await hass.async_add_executor_job(build_archive, source)
    repository.repository_manifest = RepositoryManifest.from_dict(json.loads(archive.read("hacs.json")))
    repository.tree = archive.tree
    repository.treefiles = [entry.path for entry in repository.tree]
    assert repository.try_resolve_content()
    assert repository.content.path.remote == "custom_components/wetterblick"
    repository._use_integration_manifest(
        json.loads(archive.read("custom_components/wetterblick/manifest.json"))
    )
    repository.content.path.local = repository.localpath
    assert repository.display_name == "Wetterblick"
    assert not await repository.async_replaces_built_in()
    assert not Path(repository.localpath).exists()
    await repository._async_write_content(partial(repository._async_write_archive_content, archive))
    await repository.async_post_installation()
    assert not repository.pending_restart
    return Path(repository.localpath) / "frontend" / "panel.js"


async def main():
    source = Path(__file__).resolve().parents[1]
    with tempfile.TemporaryDirectory(prefix="wetterblick-ha-") as work:
        root = Path(work)
        media = root / "media" / MEDIA_FILE
        media.parent.mkdir(parents=True)
        video_bytes = b"wetterblick fixture bytes for HTTP range test"
        media.write_bytes(video_bytes)
        with socket(AF_INET, SOCK_STREAM) as listener:
            listener.bind(("127.0.0.1", 0))
            port = listener.getsockname()[1]
        hass = HomeAssistant(work)
        loader.async_setup(hass)
        hass.config.skip_pip = True  # Never try to contact a package repository.

        # Real local HTTP server; network discovery isn't exposed in the cloud sandbox.
        conf = {
            "homeassistant": {"time_zone": "Europe/Berlin", "media_dirs": {"local": str(root / "media")}},
            "http": {"server_host": "127.0.0.1", "server_port": port},
            "frontend": {},
        }
        try:
            with patch("homeassistant.components.network.network.async_load_adapters", return_value=[]), patch(
                "homeassistant.components.network.util.async_get_source_ip", return_value="127.0.0.1"
            ):
                assert await bootstrap.async_from_config_dict(conf, hass) is not None
            await hass.async_start()
            panel_file = await install_offline(hass, source)
            assert DOMAIN not in hass.data[DATA_PANELS]
            calls = []
            service_events = []
            hass.bus.async_listen(EVENT_CALL_SERVICE, lambda e: service_events.append(e.data))
            hass.states.async_set(DATA["temperature"], "0", {"unit_of_measurement": "°C"})
            hass.states.async_set(DATA["humidity"], "85", {"unit_of_measurement": "%"})
            stamp = "2026-12-11T23:04:24+00:00"
            temp_clock = DATA["temperature"] + "_zeitstempel"
            humid_clock = DATA["humidity"] + "_timestamp"
            hass.states.async_set(temp_clock, stamp)
            hass.states.async_set(humid_clock, stamp)
            hass.states.async_set(DATA["dew_point"], "-1.0", {"unit_of_measurement": "°C"})
            hass.states.async_set(DATA["rain_today"], "0", {"unit_of_measurement": "mm"})
            hass.states.async_set(DATA["camera"], "idle")
            hass.states.async_set(
                DATA["forecast"],
                "cloudy",
                {"supported_features": 3, "temperature_unit": "°C", "precipitation_unit": "mm"},
            )

            async def simulated_weather_service(call):
                calls.append((call.data["type"], call.data["entity_id"], call.context.user_id))
                row = {
                    "datetime": "2026-12-12T08:00:00+00:00",
                    "temperature": 0,
                    "condition": "fog",
                    "precipitation": 0,
                    "humidity": float("inf"),
                    "secret_custom_field": "not part of the standard response",
                }
                if call.data["type"] == "daily":
                    row["templow"] = -3
                return {DATA["forecast"]: {"forecast": [row, {"datetime": "bad date"}]}}

            hass.services.async_register(
                "weather", "get_forecasts", simulated_weather_service,
                supports_response=SupportsResponse.ONLY,
            )

            flow = await hass.config_entries.flow.async_init(DOMAIN, context={"source": SOURCE_USER})
            assert flow["step_id"] == "user", flow
            invalid = await hass.config_entries.flow.async_configure(
                flow["flow_id"], {**DATA, "forecast": "sensor.forecast"}
            )
            assert invalid["errors"]["forecast"] == "entity_domain", invalid
            missing = await hass.config_entries.flow.async_configure(
                flow["flow_id"], {**DATA, "temperature": "sensor.does_not_exist"}
            )
            assert missing["errors"]["temperature"] == "entity_missing", missing
            duplicate = await hass.config_entries.flow.async_configure(
                flow["flow_id"], {**DATA, "humidity": DATA["temperature"]}
            )
            assert duplicate["errors"]["humidity"] == "entity_duplicate", duplicate
            for path in ("../other.mp4", "/local/file.mp4", "https://example.test/a.mp4", "allsky/thing.txt"):
                media_result = await hass.config_entries.flow.async_configure(
                    flow["flow_id"], {**DATA, "timelapse_files": {"allsky_media_daily": path}}
                )
                assert media_result["errors"]["base"] == "invalid_media_path", media_result
            duplicate_media = await hass.config_entries.flow.async_configure(
                flow["flow_id"],
                {**DATA, "timelapse_files": {"allsky_media_daily": MEDIA_FILE, "allsky_media_mini": MEDIA_FILE}},
            )
            assert duplicate_media["errors"]["base"] == "duplicate_media_path", duplicate_media
            result = await hass.config_entries.flow.async_configure(
                flow["flow_id"], {**DATA, "timelapse_files": {"allsky_media_daily": MEDIA_FILE}}
            )
            assert result["type"] is FlowResultType.CREATE_ENTRY, result
            await hass.async_block_till_done()
            entry = result["result"]
            assert entry.state is ConfigEntryState.LOADED, entry.state
            panel = hass.data[DATA_PANELS]["wetterblick"]
            bundle = panel.config["_panel_custom"]
            assert panel.require_admin and panel.sidebar_title == "Wetterblick"
            assert bundle["name"] == "wetterblick-panel" and bundle["embed_iframe"] is False
            assert bundle["module_url"] == "/wetterblick-assets/0.2.0/panel.js"

            async with ClientSession() as session:
                async with session.get(f"http://127.0.0.1:{port}{bundle['module_url']}") as response:
                    assert response.status == 200 and "javascript" in response.content_type
                    assert await response.read() == panel_file.read_bytes()

            commands = hass.data["websocket_api"]
            sent = {}
            raised = []
            messages = []
            conn = SimpleNamespace(
                hass=hass,
                user=SimpleNamespace(is_admin=False, id="unprivileged"),
                send_result=lambda msg_id, value: sent.__setitem__(msg_id, value),
                send_message=messages.append,
                async_handle_exception=lambda msg, err: raised.append(err),
            )
            for endpoint in ("context", "forecast"):
                cmd = commands[f"{DOMAIN}/{endpoint}"][0]
                try:
                    cmd(hass, conn, {"id": 1})
                except Unauthorized:
                    pass
                else:
                    raise AssertionError(f"Unprivileged user could read {endpoint}")
            assert not sent and not calls and not raised
            panels_api = commands["get_panels"][0]
            panels_api(hass, conn, {"id": 1})
            assert DOMAIN not in messages.pop()["result"]

            owner = await hass.auth.async_create_user("Wetterblick smoke-test owner")
            conn.user = SimpleNamespace(is_admin=True, id=owner.id)
            panels_api(hass, conn, {"id": 2})
            assert messages.pop()["result"][DOMAIN]["title"] == "Wetterblick"
            commands[f"{DOMAIN}/context"][0](hass, conn, {"id": 2})
            assert sent[2] == {
                "loaded": True, "config": {**DATA, "allsky_media_daily": MEDIA_ID}, "timezone": "Europe/Berlin",
                "timestamps": {
                    "temperature": temp_clock, "humidity": humid_clock,
                    "dew_point": temp_clock, "rain_today": temp_clock,
                },
                "sample_time": temp_clock,
            }, sent[2]

            base_url = f"http://127.0.0.1:{port}"
            refresh = await hass.auth.async_create_refresh_token(owner, client_id=base_url + "/")
            access = hass.auth.async_create_access_token(refresh)
            async with ClientSession() as session, session.ws_connect(base_url + "/api/websocket") as ws:
                assert (await ws.receive_json())["type"] == "auth_required"
                await ws.send_json({"type": "auth", "access_token": access})
                assert (await ws.receive_json())["type"] == "auth_ok"
                await ws.send_json({"id": 1, "type": "media_source/resolve_media", "media_content_id": MEDIA_ID})
                resolved = await ws.receive_json()
                assert resolved["success"], resolved
                url = resolved["result"]["url"]
                assert url.startswith("/media/local/allsky/latest.mp4?authSig=")
                async with session.get(base_url + url, headers={"Range": "bytes=0-8"}) as response:
                    assert response.status == 206 and await response.read() == video_bytes[:9]
                async with session.get(base_url + "/media/local/" + MEDIA_FILE) as response:
                    assert response.status == 401

            async def read_forecast(index):
                commands[f"{DOMAIN}/forecast"][0](hass, conn, {"id": index})
                for _ in range(100):
                    if index in sent or raised:
                        break
                    await asyncio.sleep(.01)
                assert not raised, raised
                return sent[index]

            forecast, second = await asyncio.gather(read_forecast(3), read_forecast(4))
            assert forecast == second
            assert forecast["status"] == "ok" and forecast["units"]["temperature_unit"] == "°C"
            assert forecast["hourly"][0]["temperature"] == 0
            assert forecast["hourly"][0]["precipitation"] == 0
            assert forecast["daily"][0]["templow"] == -3
            assert len(forecast["daily"]) == 1
            assert "humidity" not in forecast["hourly"][0]
            assert "secret_custom_field" not in forecast["hourly"][0]
            assert sorted(calls) == [
                ("daily", DATA["forecast"], owner.id),
                ("hourly", DATA["forecast"], owner.id),
            ], calls

            hass.states.async_set(DATA["forecast"], "cloudy", {"supported_features": 1})
            partial = await read_forecast(5)
            assert partial["status"] == "partial" and partial["errors"]["hourly"] == "unsupported"
            assert partial["hourly"] == [] and len(calls) == 3
            hass.states.async_set(DATA["forecast"], "unavailable")
            unavailable = await read_forecast(6)
            assert unavailable["status"] == "unavailable" and not unavailable["daily"]

            change = await hass.config_entries.flow.async_init(
                DOMAIN, context={"source": SOURCE_RECONFIGURE, "entry_id": entry.entry_id}
            )
            result = await hass.config_entries.flow.async_configure(
                change["flow_id"], {"station_name": "Wetter", "temperature": DATA["temperature"]}
            )
            assert result["reason"] == "reconfigure_successful"
            await hass.async_block_till_done()
            commands[f"{DOMAIN}/context"][0](hass, conn, {"id": 7})
            assert sent[7]["config"] == {
                "station_name": "Wetter",
                "temperature": DATA["temperature"],
                "allsky_video": False,
            }
            assert (await read_forecast(8))["status"] == "not_configured"
            assert await hass.config_entries.async_unload(entry.entry_id)
            assert "wetterblick" not in hass.data[DATA_PANELS]
            panels_api(hass, conn, {"id": 10})
            assert DOMAIN not in messages.pop()["result"]
            commands[f"{DOMAIN}/context"][0](hass, conn, {"id": 9})
            assert sent[9] == {
                "loaded": False, "config": {}, "timezone": "Europe/Berlin",
                "timestamps": {}, "sample_time": None,
            }
            assert (await read_forecast(10))["status"] == "not_configured"
            assert all(
                (event["domain"], event["service"]) == ("weather", "get_forecasts")
                for event in service_events
            ), service_events
            print("PASS: Marketplace archive installation, no restart on fresh HA, setup, admin sidebar, protected media ranges, forecast, reconfigure and unload")
        finally:
            await hass.async_stop(force=True)


if __name__ == "__main__":
    asyncio.run(main())
