# shraddhagreddy.github.io

My portfolio site: **[shraddhagreddy.github.io](https://shraddhagreddy.github.io)**

The hero is a small interactive "neural network". Each large node is a project and each small node is a skill, linked to the projects that use it. You can drag nodes around, click a project to open it, or click a skill to filter the project list. Signals travel along the connections, and **⚡ Fire the network** sends one down every edge.

## Features

- **Force-directed network** drawn on `<canvas>` with a small hand-written physics simulation (repulsion, springs, damping). No graph library.
- **Command menu:** press <kbd>Ctrl</kbd>/<kbd>⌘</kbd> + <kbd>K</kbd> (or <kbd>/</kbd>) to jump to any project, section, link or skill filter.
- **Filters** by role (AI/ML, data science, software, product, operations) and by skill.
- **Light and dark themes**, remembered between visits, defaulting to your system setting.
- **Accessible:** everything in the canvas is also in plain HTML below it, the site works with a keyboard, and animations switch off when your system asks for reduced motion.
- **No build step and no dependencies:** plain HTML, CSS and JavaScript modules, served by GitHub Pages.

## Editing

All content (profile, projects, skills and experience) lives in [`assets/data.js`](assets/data.js). Add a project there and it appears in the network, the project grid and the command menu.

## Running locally

```bash
python3 -m http.server 8000
# then open http://localhost:8000
```

(The page uses JavaScript modules, so it needs to be served rather than opened as a file.)

## Structure

```
index.html          page structure
assets/data.js      all the content
assets/app.js       network simulation, filters, project panel, command menu
assets/styles.css   themes and layout
```
