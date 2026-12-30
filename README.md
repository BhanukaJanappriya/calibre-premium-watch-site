# Calibre

![HTML5](https://img.shields.io/badge/HTML5-E34F26?style=flat-square&logo=html5&logoColor=white)
![CSS3](https://img.shields.io/badge/CSS3-1572B6?style=flat-square&logo=css3&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?style=flat-square&logo=javascript&logoColor=black)
![Three.js](https://img.shields.io/badge/Three.js-r160-000000?style=flat-square&logo=threedotjs&logoColor=white)
![No build step](https://img.shields.io/badge/build-none-2a2f33?style=flat-square)
![Status](https://img.shields.io/badge/status-portfolio%20concept-c39b52?style=flat-square)

A landing page for a fictional hand-wound luxury watch. Its hero is a real-time 3D watch that shows the visitor's local time and comes apart into seven labelled layers on scroll.

## Features

- **Live 3D watch.** The hands follow local time, and the blue second hand moves in eight steps a second.
- **Responsive light.** The watch tilts toward the pointer while reflections slide across the metal.
- **Exploded view.** Scrolling separates the crystal, bezel, hands, dial, gear train, main plate and case. Scrolling back reassembles them.
- **Meshing gears.** The gear train uses real tooth counts, so every pair turns at the correct ratio.
- **Winding control.** Drag the crown or move the slider to see the power reserve and the exact time the watch would stop.
- **Three dials.** Graphite, Silver and Night blue are each rendered from the same 3D model.
- **Responsive layout.** On portrait screens the watch separates downward, with labels on the right.
- **Reduced motion support.** The pinned scroll scene is replaced by a static layout with readable text.

## Tech stack

| Area | Technology |
| --- | --- |
| Markup | Semantic HTML5 |
| Styling | Plain CSS with custom properties, grid and `clamp()` |
| 3D | [Three.js](https://threejs.org/) r160, loaded from jsDelivr |
| Logic | Vanilla JavaScript |
| Typeface | [Archivo](https://fonts.google.com/specimen/Archivo) from Google Fonts |

The geometry is built in code and the dial textures are drawn on a canvas, so there are no model files to download.

## Getting started

You need a modern browser with WebGL and an internet connection for the CDN and fonts. There is nothing to install or build.

```bash
git clone https://github.com/BhanukaJanappriya/calibre-premium-watch-site.git
cd calibre-premium-watch-site
python -m http.server 8000
```

Then open <http://localhost:8000>. Any other static file server works too.

## Project structure

```text
.
├── index.html    Page markup and content
├── styles.css    Layout, theming and responsive rules
├── main.js       3D scene, scroll animation and page controls
└── README.md
```

## Optional images

The finishing section and footer can use photographs. Add an `images` folder beside `index.html` with these files:

| File | Used for |
| --- | --- |
| `bridge.jpg` | Striped bridges |
| `plate.jpg` | Circular graining |
| `screw.jpg` | Blued screws |
| `bench.jpg` | Footer background |

If a file is missing, the page shows a metal finish drawn in CSS instead.

## Notes

- The email form is a visual demo and sends nothing.
- Calibre, its specifications and its price are fictional.

## Author

**Bhanuka Janappriya** · [@BhanukaJanappriya](https://github.com/BhanukaJanappriya)
