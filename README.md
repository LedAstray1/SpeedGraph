# SpeedGraph

**English** | [Русский](README.ru.md)

**SpeedGraph** is a desktop application for visualizing and analyzing speedrun data from LiveSplit (`.lss` files).

I originally created SpeedGraph for my own use. I wanted a convenient way to analyze my runs, track my progress, and see where I could save time.

This is my first experience with vibe coding. It's a personal project that I decided to share, and if anyone else finds it useful, I'll be really happy.

## Screenshots

<p align="center">
  <img src="screenshots/current-pb.webp" width="48%" alt="Current PB — split analysis" />
  <img src="screenshots/history.webp" width="48%" alt="History — PB progression and world record comparison" />
</p>

## Features

- Interactive run and split analysis.
- Comparison with previous PBs, best segments, average times, and other runs.
- Personal best progression and attempt history.
- World record history comparison using speedrun.com or an imported CSV file.
- Individual split history, statistics, and consistency analysis.
- Light and dark themes with customizable colors.
- English and Russian interface.

Your LiveSplit files are processed locally. Internet access is optional and only needed to load world record history from speedrun.com.

## Download

Windows builds will be available in the [Releases](../../releases/latest) section of this repository. Open the latest release and choose a file from **Assets**:

- `SpeedGraph-Setup.exe` — Windows installer.
- `SpeedGraph-Portable.zip` — extract the archive and run `SpeedGraph.exe`.

Both distributions include the application and font licenses.

The application is unsigned, so Windows may show an unknown-publisher warning.

## Run locally

To use the web version, open `web/index.html` in a browser. No installation or build step is required.

To build or develop the desktop version, install [Node.js](https://nodejs.org/), [Rust](https://rustup.rs/) and the [Tauri prerequisites](https://v2.tauri.app/start/prerequisites/).

```sh
npm ci
npm run tauri dev
```

To build the desktop release:

```sh
npm run tauri build
```

On Windows, the NSIS installer is normally located in `src-tauri/target/release/bundle/nsis/`. The project also includes Debian and AppImage build configuration for Linux, but automated Linux builds are not currently enabled.

## License

SpeedGraph is licensed under the [GNU General Public License v3.0](LICENSE) (GPL-3.0-only).

The Manrope font is distributed separately under the [SIL Open Font License 1.1](web/assets/fonts/Manrope-LICENSE.txt).
