# ✦ My Stories

> **A quiet corner for imagination, characters, and visual worlds.**

My Stories is a personal creative portfolio: a welcoming place to explore a growing collection of original projects, their characters, and the visual details that bring each world to life. It is designed to feel atmospheric and easy to browse, whether you are discovering something new or returning to a familiar page.

## ✨ A little about the experience

- **Search and sort** the collection by project title or description.
- **Save favorites** in your browser and filter down to them.
- **Browse a standalone random-photo gallery** and a directory of characters from every story.
- **Download gallery and character images** directly from their pages.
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
│   ├── projects.json          # Collection and project-page content
│   └── random-gallery.json    # Images shown in the standalone random gallery
├── gallery/                   # Place standalone random-gallery images here
├── gallery.html               # Standalone gallery page
├── characters.html            # All characters, grouped by story
├── css/
│   └── style.css              # Shared visual styles
├── js/
│   ├── search.js              # Search, sorting, and favorites
│   ├── characters.js          # All-story character directory
│   ├── standalone-gallery.js  # Standalone gallery renderer
│   ├── project-page.js        # Shared project-page template
│   └── gallery-modal.js       # Shared gallery viewer behavior
├── scripts/
│   └── fill_character_pages.py
└── stories/                   # Individual project pages and media
```

Each project keeps its media and related pages together. Its small `index.html` entry point loads the shared template and project data.

## 🛠️ Updating the collection

1. Add the project assets and any supporting pages under `stories/<project>/`.
2. Add or update its entry in `data/projects.json`. The `page` object holds the cover, description, characters, gallery image paths and alt text, and optional reading link. Characters listed there appear automatically on `characters.html`.
3. Add a small `index.html` entry point with the project ID in `data-project-id` and load `js/project-page.js` and `js/gallery-modal.js`.
4. Run the local server and check search, favorites, page links, and galleries.

To add a photo to the standalone gallery, copy it into `gallery/` and add an entry to `data/random-gallery.json`, for example: `{ "src": "gallery/photo.jpg", "alt": "A short image description" }`.

## 🌱 Built with

**HTML** · **CSS** · **Vanilla JavaScript** · **Python helper script**

---

*Made with care, curiosity, and a little atmosphere.*
