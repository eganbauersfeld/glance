# Glance for Windows

A Preview-style viewer for PDFs and photos. Works fully offline.

## Install

Download [Glance-Setup.exe](https://github.com/eganbauersfeld/glance/releases/latest/download/Glance-Setup.exe) and run it. Glance isn't code-signed, so Windows may show a "Windows protected your PC" warning the first time. Click **More info**, then **Run anyway**.

## Run it from source

Install Node.js LTS from nodejs.org, download this repo, then run this in its folder:

```
npm install
npm start
```

## Build the installer

```
npm run dist
```

This makes `dist\Glance Setup 1.0.0.exe`. Run it to install Glance like any other app: Start menu, desktop shortcut, uninstall from Settings.

Windows will show a "Windows protected your PC" warning the first time because the installer isn't code-signed. Click **More info**, then **Run anyway**.

## Make it your default

Windows doesn't let apps make themselves the default, so do this once:

- Go to **Settings > Apps > Default apps**, search for **Glance**, and set .pdf, .jpg, .jpeg and .png (and any others you like) to Glance.
- Or right-click a file, choose **Open with > Choose another app**, pick **Glance**, then **Always**.

Double-clicking a file while Glance is already open opens it in that window. If the open file has unsaved changes, Glance asks first.

## Saving

- **Ctrl+S** saves back over the file you opened (PDF, JPG, PNG, WebP).
- **Ctrl+Shift+S** or **Export** is Save As: pick a name, folder and format.
- If the pages come from more than one file, or the format can't be written (GIF, BMP, SVG), Ctrl+S opens Export instead.
- **Ctrl+P** prints.

## What's in here

| File | What it does |
| --- | --- |
| `app/index.html` | The whole app (viewer, markup, edit text, photo tools, export) |
| `app/vendor/` | pdf.js, pdf-lib, JSZip and the handwriting font, bundled so it works offline |
| `main.js` | The Windows side: window, opening double-clicked files, Save and Print dialogs |
| `preload.js` | The bridge between the two |
| `build/icon.ico` | App icon |
| `build/installer.nsh` | Registers Glance with Windows so it shows up in Default apps |
| `package.json` | Versions, installer settings and file associations (PDF, PNG, JPG, WebP, GIF, BMP) |

Press **F12** in the app to open developer tools.
