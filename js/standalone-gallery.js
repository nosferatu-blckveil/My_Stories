document.addEventListener('DOMContentLoaded', async () => {
  const gallery = document.getElementById('randomGallery');
  const message = document.getElementById('galleryMessage');

  try {
    const response = await fetch('data/random-gallery.json');
    if (!response.ok) {
      throw new Error(`Could not load random-gallery.json: ${response.status}`);
    }

    const data = await response.json();
    if (!Array.isArray(data.images)) {
      throw new Error('The random gallery data does not contain an images array.');
    }

    const images = data.images.slice();
    for (let index = images.length - 1; index > 0; index -= 1) {
      const swapIndex = Math.floor(Math.random() * (index + 1));
      [images[index], images[swapIndex]] = [images[swapIndex], images[index]];
    }

    images.forEach((entry, index) => {
      if (!entry || typeof entry.src !== 'string' || !entry.src.trim()) {
        throw new Error(`Random gallery image ${index + 1} needs a source path.`);
      }

      const image = document.createElement('img');
      image.src = entry.src;
      image.alt = typeof entry.alt === 'string' ? entry.alt : '';
      image.loading = 'lazy';
      image.decoding = 'async';
      gallery.appendChild(image);
    });

    message.textContent = data.images.length
      ? ''
      : 'Your gallery is empty. Add photos to the gallery folder and list them in data/random-gallery.json.';
  } catch (error) {
    console.error(error);
    message.textContent = 'The gallery could not be loaded. Please try again later.';
  }
});
