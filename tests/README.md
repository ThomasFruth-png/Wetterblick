# Tests for snapshot 0.2.1

Run from the repository root:

```sh
node tests/check_snapshot.cjs
python -m http.server 8000
```

Open `http://localhost:8000/tests/maintenance-fixture.html` in a browser. The fixture uses synthetic HA data and a generated test image; no real Home Assistant connection is made. It exercises normal state, a stale timestamp, the maintenance banner, camera closure, disabled play, recovery and HA disconnection. The equivalent fixture was executed against the installed 23 December frontend (15 assertions passed).

The older Python smoke/browser scripts were written for the original 0.2.0 layout and API. They are retained for reference and have not been updated or rerun for this snapshot. In particular, they assume admin-only panels and the original media/asset layout. The GitHub workflow runs hassfest and HACS checks separately.
