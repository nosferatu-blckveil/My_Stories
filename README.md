# ✦ My Stories

> **A quiet corner for imagination, characters, and visual worlds.**

My Stories is a personal creative portfolio: a welcoming place to explore a growing collection of original projects, their characters, and the visual details that bring each world to life. It is designed to feel atmospheric and easy to browse, whether you are discovering something new or returning to a familiar page.

## ✨ A little about the experience

- **Search, filter, and sort** the collection by category or tag.
- **Save favorites** in your browser and filter down to them.
- **Share a filtered view** with a link that keeps your current search and filters.
- **Browse project pages and galleries** with keyboard-friendly controls.
- **Responsive and lightweight:** built with HTML, CSS, and vanilla JavaScript, with no framework or package installation required.

## 🚀 Run it locally

The collection loads its content from JSON, so run a local web server from the project root rather than opening the HTML files directly:

```powershell
py -m http.server 8000
```

Then visit [http://localhost:8000](http://localhost:8000).

## 🗂️ Project layout

```text
.
├── index.html                 # Searchable collection home page
├── data/
│   └── projects.json          # Collection and project-page content
├── css/
│   └── style.css              # Shared visual styles
├── js/
│   ├── search.js              # Search, filters, sorting, and favorites
│   ├── project-page.js        # Shared project-page template
│   └── gallery-modal.js       # Shared gallery viewer behavior
├── scripts/
│   └── fill_character_pages.py
└── stories/                   # Individual project pages and media
```

Each project keeps its media and related pages together. Its small `index.html` entry point loads the shared template and project data.

## 🛠️ Updating the collection

1. Add the project assets and any supporting pages under `stories/<project>/`.
2. Add or update its entry in `data/projects.json`. The `category` and `tags` fields power the collection filters; `page` holds the cover, description, characters, gallery image paths and alt text, and optional reading link.
3. Add a small `index.html` entry point with the project ID in `data-project-id` and load `js/project-page.js` and `js/gallery-modal.js`.
4. Run the local server and check the collection filters, page links, and gallery.

## 🌱 Built with

**HTML** · **CSS** · **Vanilla JavaScript** · **Python helper script**

---

*Made with care, curiosity, and a little atmosphere.*
