document.addEventListener('DOMContentLoaded', async () => {
  const container = document.getElementById('charactersByStory');
  const count = document.getElementById('characterCount');

  try {
    const response = await fetch('data/projects.json');
    if (!response.ok) {
      throw new Error(`Could not load projects.json: ${response.status}`);
    }

    const data = await response.json();
    if (!Array.isArray(data.projects)) {
      throw new Error('The project data does not contain a projects array.');
    }

    const fragment = document.createDocumentFragment();
    let characterCount = 0;
    let storyCount = 0;

    data.projects.forEach(project => {
      const characters = project.page?.characters || [];
      if (!characters.length) return;
      storyCount += 1;

      const section = document.createElement('section');
      section.className = 'character-story';
      section.setAttribute('aria-label', `${project.title} characters`);

      const heading = document.createElement('h2');
      heading.className = 'character-story-heading';
      heading.textContent = project.title;
      section.appendChild(heading);

      const grid = document.createElement('div');
      grid.className = 'character-gallery';

      characters.forEach(character => {
        const card = document.createElement('article');
        card.className = 'character-card';

        if (character.image) {
          const image = document.createElement('img');
          image.src = `stories/${project.id}/${character.image}`;
          image.alt = character.alt || character.label;
          image.loading = 'lazy';
          image.decoding = 'async';
          card.appendChild(image);
        } else {
          const placeholder = document.createElement('div');
          placeholder.className = 'character-placeholder';
          placeholder.textContent = 'No image';
          card.appendChild(placeholder);
        }

        const link = document.createElement('a');
        link.className = 'character-card-name';
        link.href = `stories/${project.id}/${character.href}`;
        link.textContent = character.label;
        card.appendChild(link);

        const story = document.createElement('p');
        story.className = 'character-card-story';
        story.textContent = project.title;
        card.appendChild(story);

        grid.appendChild(card);
        characterCount += 1;
      });

      section.appendChild(grid);
      fragment.appendChild(section);
    });

    container.replaceChildren(fragment);
    count.textContent = `${characterCount} ${characterCount === 1 ? 'character' : 'characters'} across ${storyCount} ${storyCount === 1 ? 'story' : 'stories'}`;
    container.setAttribute('aria-busy', 'false');
  } catch (error) {
    console.error(error);
    count.textContent = 'The characters could not be loaded. Please try again later.';
    container.setAttribute('aria-busy', 'false');
  }
});
