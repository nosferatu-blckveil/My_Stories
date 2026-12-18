document.addEventListener('DOMContentLoaded', async () => {
  const page = document.getElementById('projectPage');
  if (!page) return;

  const projectId = page.dataset.projectId;

  try {
    const response = await fetch('../../data/projects.json');
    if (!response.ok) {
      throw new Error(`Could not load projects.json: ${response.status}`);
    }

    const data = await response.json();
    const project = data.projects.find(item => item.id === projectId);
    if (!project) {
      throw new Error(`No project data found for "${projectId}".`);
    }

    document.title = `${project.title} | My Stories`;
    page.setAttribute('aria-busy', 'false');
    page.replaceChildren();
    renderProject(page, project);
  } catch (error) {
    console.error(error);
    page.setAttribute('aria-busy', 'false');
    page.textContent = 'This project page could not be loaded. Please try again later.';
  }
});

function renderProject(container, project) {
  const heading = document.createElement('h1');
  heading.textContent = project.title;
  container.appendChild(heading);

  const layout = document.createElement('section');
  layout.className = 'story-layout';
  layout.setAttribute('aria-label', `${project.title} overview`);

  const main = document.createElement('div');
  main.className = 'story-main';

  if (project.page.cover) {
    const cover = document.createElement('img');
    cover.className = 'story-cover';
    cover.src = project.page.cover;
    cover.alt = `${project.title} cover`;
    cover.fetchPriority = 'high';
    cover.decoding = 'async';
    main.appendChild(cover);
  }

  if (project.page.description) {
    const description = document.createElement('details');
    description.className = 'story-description';

    const summary = document.createElement('summary');
    summary.className = 'story-scripture';
    summary.textContent = project.page.descriptionTitle || project.page.description;
    description.appendChild(summary);

    if (project.page.descriptionTitle) {
      const content = document.createElement('div');
      content.className = 'story-description-content';
      project.page.description.split(/\n{2,}/).filter(paragraph => paragraph.trim()).forEach(paragraph => {
        const text = document.createElement('p');
        text.textContent = paragraph.trim();
        content.appendChild(text);
      });
      description.appendChild(content);
    }

    main.appendChild(description);
  }

  if (project.page.readLink) {
    const readLink = document.createElement('a');
    readLink.className = 'nav-button';
    readLink.href = project.page.readLink.href;
    readLink.textContent = project.page.readLink.label.trim() || 'Continue';
    main.appendChild(readLink);
  }

  layout.appendChild(main);

  if (project.page.guide || project.page.characters.length) {
    const guide = document.createElement('aside');
    guide.className = 'story-guide';
    guide.setAttribute('aria-label', `${project.title} details`);

    if (project.page.guide) {
      const guideText = document.createElement('p');
      guideText.className = 'guide-text';
      guideText.textContent = project.page.guide;
      guide.appendChild(guideText);
    }

    project.page.characters.forEach(character => {
      const link = document.createElement('a');
      link.className = character.image
        ? 'character-item'
        : 'character-item character-item-no-image';
      link.href = character.href;

      if (character.image) {
        const image = document.createElement('img');
        image.src = character.image;
        image.alt = character.alt || character.label;
        image.loading = 'lazy';
        image.decoding = 'async';
        link.appendChild(image);
      }

      const label = document.createElement('span');
      label.textContent = character.label;

      link.appendChild(label);
      guide.appendChild(link);
    });

    layout.appendChild(guide);
  }

  container.appendChild(layout);

  const description = layout.querySelector('.story-description');
  if (description && !project.page.descriptionTitle) {
    const summary = description.querySelector('summary');
    description.open = true;
    const expandedHeight = summary.getBoundingClientRect().height;
    description.open = false;
    const collapsedHeight = summary.getBoundingClientRect().height;

    if (expandedHeight <= collapsedHeight + 1) {
      const text = document.createElement('blockquote');
      text.className = 'story-scripture';
      text.textContent = summary.textContent;
      description.replaceWith(text);
    }
  }

  if (project.page.gallery.length) {
    const gallery = document.createElement('section');
    gallery.className = 'story-gallery';
    gallery.setAttribute('aria-label', `${project.title} image gallery`);

    const galleryEntries = project.page.gallery.slice();
    for (let index = galleryEntries.length - 1; index > 0; index -= 1) {
      const swapIndex = Math.floor(Math.random() * (index + 1));
      [galleryEntries[index], galleryEntries[swapIndex]] = [galleryEntries[swapIndex], galleryEntries[index]];
    }

    galleryEntries.forEach((entry, index) => {
      const source = typeof entry === 'string' ? entry : entry.src;
      if (!source) return;

      const image = document.createElement('img');
      image.src = source;
      image.alt = typeof entry === 'object' && entry.alt?.trim()
        ? entry.alt.trim()
        : `${project.title}, gallery image ${index + 1}`;
      image.loading = 'lazy';
      image.decoding = 'async';
      gallery.appendChild(image);
    });

    container.appendChild(gallery);
  }
}
