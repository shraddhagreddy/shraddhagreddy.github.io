# shraddhagreddy.github.io

My portfolio site: **[shraddhagreddy.github.io](https://shraddhagreddy.github.io)**

The landing screen works like a chat. Ask a question, or tap one of the five quick buttons (Me, Projects, Skills, Fun, Contact), and the page opens a chat view that answers with rich cards: a profile card, a carousel of project cards, grouped skills and contact details. Each project card opens a detail window with what I built, the technologies and links to the code or a live demo. Below the landing screen, the full portfolio is there for anyone who prefers to scroll.

## Features

- **Ask me anything:** a small keyword matcher over the site's own data picks the right answer, with project-specific questions ("tell me about the biomedical NER") going straight to that project.
- **Chat view** with the input and quick questions pinned to the bottom, a toggle to hide them, and <kbd>Esc</kbd> to go back.
- **Skills map:** a force-directed network drawn on `<canvas>` with a small hand-written physics simulation (repulsion, springs, damping). Drag the nodes, click a project to open it, or click a skill to filter the projects. No graph library.
- **Case studies:** each project window reads like a short case study: the problem, the headline results, what was built (and my part, for team projects) and what I would do next.
- **Link previews:** sharing the site on LinkedIn, Slack or WhatsApp shows a preview card (`assets/og.png`, drawn by `tools/make_og_image.py`).
- **Command menu:** press <kbd>Ctrl</kbd>/<kbd>⌘</kbd> + <kbd>K</kbd> (or <kbd>/</kbd>) to jump to any project, section, link or skill filter.
- **Filters** by role (AI/ML, data science, software, product, operations) and by skill.
- **Accessible:** everything in the chat and the canvas is also in plain HTML, the site works with a keyboard, and animations switch off when your system asks for reduced motion.
- **No build step and no dependencies:** plain HTML, CSS and JavaScript modules, served by GitHub Pages.

## Editing

All content (profile, projects, skills, experience and interests) lives in [`assets/data.js`](assets/data.js). Add a project there and it appears in the chat answers, the project grid, the skills map and the command menu. The optional `problem`, `results` and `next` fields fill the case-study parts of its window. Set `profile.avatar` to an image path to show a photo in place of the initials.

## Running locally

```bash
python3 -m http.server 8000
# then open http://localhost:8000
```

(The page uses JavaScript modules, so it needs to be served rather than opened as a file.)

## Structure

```
index.html          page structure: landing screen, portfolio sections, chat view
assets/data.js      all the content
assets/app.js       chat answers, project window, skills map, filters, command menu
assets/styles.css   layout and styling
assets/og.png       link-preview image
tools/make_og_image.py  redraws og.png (needs Pillow and the Inter font)
```
