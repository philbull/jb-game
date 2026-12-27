# Jodrell Bank: Mission Control

An unofficial browser game by **Phil Bull** (phil.bull@manchester.ac.uk).

Drive a golf cart around a model of Jodrell Bank Observatory. Deliver alien toys, transport a heavy bearing, catch a falcon, prepare for a VIP visit and chase a professor. Park in the blue bay outside the main observatory during free drive to play Night Shift.

## Edit the game text

Open [game-text.txt](game-text.txt) in GitHub, choose the pencil icon, change the words after `=` and commit. Once Pages has redeployed, reload the game. There is no build step.

For example, under `[mission 1]` you could write

```ini
description = Hello {name}! Pick up the toys at the main entrance and take them to the gift shop.
```

The game adds quotation marks. Use `{name}` anywhere in a description or tip, or omit it. To add a paragraph, leave a blank line and continue on the next line. Keep the headings and field names. Lines starting with # are comments. Text is displayed literally, so no HTML or escaping is needed.

- `title` updates the radio and mission menus. Keep it short.
- `caller`, `description` and `tip` set the radio briefing. The pause screen uses the same description and tip.
- `successTitle` and `success` control the completion message. See the top of the text file for placeholders.
- `[interface]` contains the welcome prompt and common button labels.

Missing or blank entries fall back to the game's built-in English text. Wording changes do not alter mission objectives, time limits, controls, credits or licensing.

## Publish on GitHub Pages

1. Extract the ZIP. Upload the **contents** to the root of a repository, preserving the `licenses/` directory. Make sure `index.html` sits beside this README.
2. Commit to `main`. In **Settings → Pages**, under **Build and deployment**, choose **Deploy from a branch**.
3. Choose **main** and **/ (root)**, then save. Once deployment finishes, open the address shown by GitHub Pages.

No build, package manager, server-side code or API key is required. All game assets are local and paths are relative. Keep the filenames and letter case unchanged. The optional `.nojekyll` file tells GitHub Pages to serve the static files directly.

## Test locally

Run this command from the extracted folder with Python 3 installed.

```sh
python3 -m http.server 8000 --bind 127.0.0.1
```

Open <http://127.0.0.1:8000/>. On Windows, use `py -m http.server 8000 --bind 127.0.0.1`. The game loads its map, models and sound over HTTP. Opening index.html by double-clicking may block those requests.

## Play

- Enter a name and switch on the radio. You have 30 seconds of free driving before the first call. Accept or decline each mission.
- Use WASD or the arrow keys to drive, Space to brake, R to recover, and P or Escape to pause. L toggles the bearing limiter. N toggles music.
- In Night Shift, steer with the same direction keys and press Space to record. Radio interference scores no stars.
- Select **About** on the welcome or pause screen for credits and licence links.

This is the tester build based on v2.12. All five missions are available immediately. Set `TEST_ALL_MISSIONS` to `false` in `game.js` to restore the progressive mission menu.

## Files and rights

- `index.html`, `game.css`, `game.js` and `soft.js` contain the interface, game logic and fallback renderer.
- `bank.bin` contains the compressed 3D scene. `survey.json` contains the game map and routes.
- The six MP3 files, two WOFF2 fonts and Three.js are included.

The original game is licensed under [CC BY-NC-SA 4.0](LICENSE). See [CREDITS.md](CREDITS.md) for attribution and separate terms covering the map database, music, engine and fonts.

Suggested attribution for the original game: *Jodrell Bank: Mission Control* by Phil Bull (phil.bull@manchester.ac.uk), [CC BY-NC-SA 4.0](https://creativecommons.org/licenses/by-nc-sa/4.0/). When sharing an adaptation, link to the source, identify your changes and keep the relevant third-party credits.
