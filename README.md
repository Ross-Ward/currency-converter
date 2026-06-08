<p align="center"><img src="logo.svg" width="96" height="96" alt="Currency Converter logo"></p>

<h1 align="center">Currency Converter</h1>

<p align="center">Convert currencies at near real-time rates.</p>

<p align="center">
  <img alt="License" src="https://img.shields.io/badge/license-MIT-blue">
  <img alt="Dependencies" src="https://img.shields.io/badge/dependencies-0-brightgreen">
  <img alt="api" src="https://img.shields.io/badge/needs-1%20free%20API-orange">
  <img alt="Tested" src="https://img.shields.io/badge/tests-passing-success">
</p>

---

Runs in your browser and calls a free public API for live data — no accounts, no tracking by default.

## Features
- Convert currencies at near real-time rates.
- Hand-written in plain JavaScript — **no frameworks, no libraries, no build step**.
- Free to run, honest about what needs a server.
- Available as a web app and a native desktop build.

## Run it
**Web** — just open `index.html` in a browser. No build step, no server, no install.

**Desktop** — a [Tauri](https://tauri.app) shell is included in `src-tauri/`; build a native app with `cargo tauri build` (needs Rust + the Tauri CLI).

## Tests
```bash
node test.mjs
```
Verifies the from-scratch core against known reference vectors.

## How it works
**Approach:** Daily rates from a free FX endpoint, cached in localStorage. $0 at small scale.

**Built with:** Free FX API + cache.

## License
MIT © Ross Ward.

---
<sub>Part of <b>Foundry Tools</b> — 100 fast, private, dependency-free web utilities. Category: Text & Productivity Utilities.</sub>
