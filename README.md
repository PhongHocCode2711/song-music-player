# Sóng · Browser music player

A Vietnamese music library with six instrumental tracks and playback for files from your device. The built-in music was synthesized from [the included Python score](tools/compose.py).

[Listen in your browser](https://phonghoccode2711.github.io/song-music-player/) · [Mobile preview](mobile.webp) · [Queue logic](library.js) · [Tests](tests/library.test.js)

![Sóng with the sunset artwork for Chiều bên biển and six tracks](preview.webp)

## Try the player

- Play **Chiều bên biển**, then try seeking, shuffle and the three repeat modes.
- Search `mua sai gon` to find **Mưa Sài Gòn** without accent marks. Save a track with the heart icon and open **Yêu thích**.
- Choose **Thêm nhạc** to import audio, then open **Từ máy**. Reload the page and play the saved copy. Removing it leaves the original file intact.
- The player stays muted after a reload. Click the speaker icon (**Bật tiếng**) to restore your previous volume.

When focus is outside the controls, Space toggles playback and the left and right arrow keys change tracks.

## Design

| Module | Responsibility |
| --- | --- |
| [library.js](library.js) | Vietnamese search, time formatting and a Fisher–Yates shuffle that keeps the current song first |
| [player.js](player.js) | HTML audio playback, track selection, media events, volume and favorites |
| [storage.js](storage.js) | Metadata validation, IndexedDB transactions and object URLs for local audio |
| [tools/compose.py](tools/compose.py) | Reproducible synthesis of keys, bass and percussion plus stereo mixing and MP3 encoding |

The full-library queue includes new imports and tracks restored from IndexedDB. Selecting a song from a search result, favorites or local files keeps that selection as the active queue. Changing the view or importing another track leaves that selection intact. Automatic transitions obey repeat mode, while manual skipping always moves through the queue.

Added audio stays in the current browser. It is never sent to a server. Clearing site data also clears the saved copies. If IndexedDB is unavailable or full, newly imported tracks work for the current page session only. Format support depends on the browser.

## Run locally

Serve the directory with Python 3 and open [localhost:8001](http://localhost:8001).

```sh
python -m http.server 8001 --bind 127.0.0.1
```

The player uses native JavaScript modules with no build step. The tests run with Node.js 20 or later.

```sh
node --test
```

## Verify the playback queue

The Vietnamese QA reports compare [restoring local music](docs/qa/Song-A-Hang-doi.md) and [keeping filtered playlists](docs/qa/Song-B-Bo-loc.md) before and after the fix. To rerun the four scenarios in Chrome, keep the local server running. In a second terminal, install the optional browser test dependency and run the check.

```sh
npm install --no-save --package-lock=false playwright
node tools/check-queue.cjs
```

The script uses a fresh browser context for each scenario at two viewport widths. It imports the bundled `boat.mp3` and `mist.mp3` directly. These are the same recordings labeled `Ban-thu.mp3` and `Ban-thu-2.mp3` in the reports. No personal music or account is required.

## Regenerate the music

The MP3 files are committed, so this step is optional. Use Python 3.10+, NumPy and FFmpeg. Make `ffmpeg` available on your PATH or set the `FFMPEG` environment variable to its executable.

```sh
python -m pip install numpy
python tools/compose.py
```

The script writes six MP3 files under `assets/`, replacing the bundled versions. All sounds come from oscillators and seeded noise. The covers are AI-generated illustrations. [Manrope](assets/fonts/manrope-LICENSE.txt) is bundled under the SIL Open Font License.
