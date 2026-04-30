# Wilyer Digital Signage Player

A high-performance, interactive digital signage player built with **Electron** and **TypeScript**. This application is designed to seamlessly render complex zone layouts containing images, videos, and interactive web pages (via webviews) with premium visual transitions.

## Features

- **Dynamic Zoned Layouts:** Render multi-zone playlists precisely positioned using a centralized JSON configuration.
- **Premium Glassmorphism Overlay:** Interactive manual control panel with a modern blurred-glass aesthetic to pause, resume, and skip media zones.
- **Interactive Webviews:** Fully interactive embedded websites with hardware-accelerated rendering and reliable pointer events.
- **Smooth Crossfade Transitions:** Flicker-free, CSS-driven opacity transitions between media elements.
- **Local Media Caching:** Automatic downloading and caching of remote images and videos for robust offline playback and reduced bandwidth usage.
- **Frameless Fullscreen Experience:** Designed to run seamlessly in the background as an immersive digital signage endpoint.

## Tech Stack

- **Framework:** Electron (Context Isolation, WebPreferences)
- **Language:** TypeScript
- **Styling:** Vanilla CSS (Hardware-accelerated animations, Custom Design System)
- **Bundler:** ESBuild & TSC

## Project Structure

```
Wyler Project/
├── assets/
│   └── config.json         # Master layout configuration & playlist data
├── src/
│   ├── main/               # Electron Main Process
│   │   ├── main.ts         # App lifecycle, Window management, IPC
│   │   └── downloader.ts   # Asset caching service
│   ├── preload/            # Preload scripts (Context Bridge)
│   │   └── index.ts        # Secure IPC bridge
│   ├── renderer/           # Electron Renderer Process
│   │   ├── index.html      # Main application view
│   │   ├── index.css       # Styling & animations
│   │   └── index.ts        # Zone controllers & interactive logic
│   └── shared/             # Shared Types & Models
│       └── models.ts       # TypeScript interfaces
├── build.js                # Build script for ESBuild
└── package.json            # Scripts & dependencies
```

## Getting Started

### Prerequisites
- [Node.js](https://nodejs.org/) (v16+)
- Windows OS (for `.exe` builds)

### Installation

1. Clone the repository:
   ```bash
   git clone https://github.com/aryamansinghbca2023-ctrl/Wilyer-project-electron.git
   cd Wilyer-project-electron
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

### Running the App Locally

To start the development environment and launch the signage player:
```bash
npm start
```
*Note: Use `Esc` to safely exit the frameless application during development.*

### Building the Executable

To package the application into a standalone Windows `.exe` installer:
```bash
npm run build
```
The compiled output will be generated inside the `release` directory.

## License
ISC
