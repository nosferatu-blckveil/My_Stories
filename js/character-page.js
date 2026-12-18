document.addEventListener('DOMContentLoaded', async () => {
  const page = document.getElementById('characterPage');
  if (!page) return;

  try {
    const response = await fetch('../character-data.json');
    if (!response.ok) {
      throw new Error(`Could not load character-data.json: ${response.status}`);
    }

    const data = await response.json();
    const character = data.characters?.[page.dataset.characterId];
    if (!character) {
      throw new Error(`No character data found for "${page.dataset.characterId}".`);
    }

    document.title = `${character.name} | Supernatural`;
    page.replaceChildren();

    const heading = document.createElement('h1');
    heading.textContent = character.name;
    page.appendChild(heading);

    const profile = document.createElement('section');
    profile.className = 'character-profile';

    const portrait = document.createElement('img');
    portrait.className = 'character-image';
    portrait.src = `gallery/${character.profilePicture}`;
    portrait.alt = `${character.name} portrait`;
    portrait.fetchPriority = 'high';
    profile.appendChild(portrait);

    const info = document.createElement('div');
    info.className = 'character-info';

    const name = document.createElement('h2');
    name.textContent = character.name;
    info.appendChild(name);

    const description = document.createElement('p');
    description.className = 'character-description';
    description.textContent = character.description;
    info.appendChild(description);
    profile.appendChild(info);
    page.appendChild(profile);

    const labels = {
      personality: 'Personality',
      role: 'Role',
      background: 'Background',
      powers: 'Powers',
      arc: 'Character arc',
      relationships: 'Relationships',
    };
    const details = document.createElement('section');
    details.className = 'character-details';
    const list = document.createElement('ul');

    Object.entries(labels).forEach(([key, label]) => {
      if (!character[key]) return;

      const item = document.createElement('li');
      const field = document.createElement('strong');
      field.textContent = `${label}: `;
      item.append(field, document.createTextNode(character[key]));
      list.appendChild(item);
    });

    details.appendChild(list);
    page.appendChild(details);

    const gallery = document.createElement('section');
    gallery.className = 'character-gallery';
    gallery.setAttribute('aria-label', `${character.name} photo gallery`);
    const galleryHeading = document.createElement('h2');
    galleryHeading.textContent = 'Photo gallery';
    gallery.appendChild(galleryHeading);

    const photos = character.gallery.slice();
    for (let index = photos.length - 1; index > 0; index -= 1) {
      const swapIndex = Math.floor(Math.random() * (index + 1));
      [photos[index], photos[swapIndex]] = [photos[swapIndex], photos[index]];
    }

    photos.forEach((photo, index) => {
      const image = document.createElement('img');
      image.src = `gallery/${photo}`;
      image.alt = `${character.name}, photo ${index + 1}`;
      image.loading = 'lazy';
      image.decoding = 'async';
      gallery.appendChild(image);
    });

    page.appendChild(gallery);
    page.setAttribute('aria-busy', 'false');
  } catch (error) {
    console.error(error);
    page.setAttribute('aria-busy', 'false');
    page.textContent = 'This character page could not be loaded. Please try again later.';
  }
});
