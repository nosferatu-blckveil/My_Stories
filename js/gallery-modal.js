document.addEventListener('DOMContentLoaded', () => {
  const gallerySelector = '.story-gallery, .character-gallery, .character-profile';

  function addDownloadControl(image) {
    let wrapper = image.closest('.gallery-image-item');
    if (!wrapper) {
      wrapper = document.createElement('div');
      wrapper.className = 'gallery-image-item';
      image.before(wrapper);
      wrapper.appendChild(image);
    }

    if (wrapper.querySelector('.gallery-download-button')) return;

    const download = document.createElement('a');
    download.className = 'gallery-download-button';
    download.href = image.src;
    download.download = decodeURIComponent(new URL(image.src).pathname.split('/').pop());
    download.textContent = 'Download';
    download.setAttribute('aria-label', `Download ${image.alt || 'image'}`);
    download.addEventListener('click', event => event.stopPropagation());
    wrapper.appendChild(download);
  }

  function openGallery(images, index, trigger) {
    const dialog = document.createElement('dialog');
    dialog.className = 'gallery-modal-overlay';
    dialog.setAttribute('aria-label', 'Image gallery');

    const image = document.createElement('img');
    image.className = 'gallery-modal-image';
    image.alt = '';
    dialog.appendChild(image);

    const closeButton = document.createElement('button');
    closeButton.className = 'gallery-modal-close';
    closeButton.type = 'button';
    closeButton.setAttribute('aria-label', 'Close image gallery');
    closeButton.textContent = '×';
    dialog.appendChild(closeButton);

    const previousButton = document.createElement('button');
    previousButton.className = 'gallery-modal-nav gallery-modal-prev';
    previousButton.type = 'button';
    previousButton.setAttribute('aria-label', 'Previous image');
    previousButton.textContent = '‹';
    dialog.appendChild(previousButton);

    const nextButton = document.createElement('button');
    nextButton.className = 'gallery-modal-nav gallery-modal-next';
    nextButton.type = 'button';
    nextButton.setAttribute('aria-label', 'Next image');
    nextButton.textContent = '›';
    dialog.appendChild(nextButton);

    const counter = document.createElement('p');
    counter.className = 'gallery-modal-counter';
    counter.setAttribute('aria-live', 'polite');
    counter.setAttribute('aria-atomic', 'true');
    dialog.appendChild(counter);

    let currentIndex = index;

    function showImage(nextIndex) {
      currentIndex = (nextIndex + images.length) % images.length;
      image.src = images[currentIndex].src;
      image.alt = images[currentIndex].alt;
      dialog.setAttribute('aria-label', images[currentIndex].alt || 'Image gallery');
      counter.textContent = `Image ${currentIndex + 1} of ${images.length}`;
    }

    function closeGallery() {
      if (dialog.open) dialog.close();
    }

    closeButton.addEventListener('click', closeGallery);
    previousButton.addEventListener('click', () => showImage(currentIndex - 1));
    nextButton.addEventListener('click', () => showImage(currentIndex + 1));

    dialog.addEventListener('click', event => {
      if (event.target === dialog) closeGallery();
    });

    dialog.addEventListener('keydown', event => {
      if (event.key === 'ArrowLeft' && images.length > 1) {
        event.preventDefault();
        showImage(currentIndex - 1);
      } else if (event.key === 'ArrowRight' && images.length > 1) {
        event.preventDefault();
        showImage(currentIndex + 1);
      }
    });

    dialog.addEventListener('close', () => {
      dialog.remove();
      if (trigger.isConnected) trigger.focus({ preventScroll: true });
    }, { once: true });

    previousButton.disabled = images.length < 2;
    nextButton.disabled = images.length < 2;
    showImage(index);
    document.body.appendChild(dialog);
    dialog.showModal();
    closeButton.focus();
  }

  function attachGalleryControls() {
    document.querySelectorAll(gallerySelector).forEach(gallery => {
      const images = Array.from(gallery.querySelectorAll('img')).map((image, index) => {
        if (!image.alt.trim()) image.alt = `Gallery image ${index + 1}`;
        addDownloadControl(image);
        image.setAttribute('role', 'button');
        image.setAttribute('tabindex', '0');
        image.setAttribute('aria-haspopup', 'dialog');
        image.setAttribute('aria-label', `View image ${index + 1}: ${image.alt}`);
        return { src: image.currentSrc || image.src, alt: image.alt, element: image };
      });

      images.forEach((item, index) => {
        const image = item.element;
        if (image.dataset.galleryBound) return;

        image.dataset.galleryBound = 'true';
        image.addEventListener('click', () => openGallery(images, index, image));
        image.addEventListener('keydown', event => {
          if (event.key === 'Enter' || event.key === ' ') {
            event.preventDefault();
            openGallery(images, index, image);
          }
        });
      });
    });
  }

  attachGalleryControls();
  const observer = new MutationObserver(attachGalleryControls);
  observer.observe(document.body, { childList: true, subtree: true });
});
