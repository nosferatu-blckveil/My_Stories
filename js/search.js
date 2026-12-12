document.addEventListener('DOMContentLoaded', async () => {
  const searchInput = document.getElementById('searchInput');
  const categoryFilter = document.getElementById('categoryFilter');
  const tagFilter = document.getElementById('tagFilter');
  const sortSelect = document.getElementById('sortSelect');
  const favoritesOnly = document.getElementById('favoritesOnly');
  const storiesGrid = document.getElementById('storiesGrid');
  const resultCount = document.getElementById('resultCount');
  const statusMessage = document.getElementById('statusMessage');
  const copyLinkButton = document.getElementById('copyLinkButton');

  let projects = [];
  let favorites = new Set();
  let favoritesStorageAvailable = true;

  try {
    const response = await fetch('data/projects.json');
    if (!response.ok) {
      throw new Error(`Could not load projects.json: ${response.status}`);
    }

    const data = await response.json();
    if (!Array.isArray(data.projects)) {
      throw new Error('The project data does not contain a projects array.');
    }
    projects = data.projects;
  } catch (error) {
    console.error(error);
    resultCount.textContent = 'The collection could not be loaded. Please try again later.';
    return;
  }

  try {
    const savedFavorites = JSON.parse(localStorage.getItem('my-stories-favorites') || '[]');
    if (!Array.isArray(savedFavorites)) {
      throw new Error('Saved favorites must be an array.');
    }
    favorites = new Set(savedFavorites.filter(id => projects.some(project => project.id === id)));
  } catch (error) {
    console.error('Favorites could not be read from this browser.', error);
    favoritesStorageAvailable = false;
    statusMessage.textContent = 'Favorites are available for this visit but could not be loaded from this browser.';
  }

  const categories = [...new Set(projects.map(project => project.category).filter(Boolean))]
    .sort((a, b) => a.localeCompare(b));
  const tags = [...new Set(projects.flatMap(project => project.tags || []))]
    .sort((a, b) => a.localeCompare(b));

  categories.forEach(category => {
    categoryFilter.add(new Option(category, category));
  });
  tags.forEach(tag => {
    tagFilter.add(new Option(formatLabel(tag), tag));
  });

  function formatLabel(value) {
    return value.replace(/-/g, ' ').replace(/\b\w/g, letter => letter.toUpperCase());
  }

  function getFiltersFromUrl() {
    const params = new URLSearchParams(window.location.search);
    return {
      query: params.get('q') || '',
      category: params.get('category') || '',
      tag: params.get('tag') || '',
      sort: params.get('sort') || 'featured',
      favoritesOnly: params.get('favorites') === '1',
    };
  }

  function applyFiltersToControls(filters) {
    searchInput.value = filters.query;
    categoryFilter.value = categories.includes(filters.category) ? filters.category : '';
    tagFilter.value = tags.includes(filters.tag) ? filters.tag : '';
    sortSelect.value = ['featured', 'title-asc', 'title-desc', 'category'].includes(filters.sort)
      ? filters.sort
      : 'featured';
    favoritesOnly.checked = filters.favoritesOnly;
  }

  function saveFiltersToUrl(filters) {
    const params = new URLSearchParams(window.location.search);
    const values = {
      q: filters.query.trim(),
      category: filters.category,
      tag: filters.tag,
      sort: filters.sort === 'featured' ? '' : filters.sort,
      favorites: filters.favoritesOnly ? '1' : '',
    };

    Object.entries(values).forEach(([key, value]) => {
      if (value) {
        params.set(key, value);
      } else {
        params.delete(key);
      }
    });

    const query = params.toString();
    const nextUrl = `${window.location.pathname}${query ? `?${query}` : ''}${window.location.hash}`;
    window.history.replaceState(null, '', nextUrl);
  }

  function getCurrentFilters() {
    return {
      query: searchInput.value,
      category: categoryFilter.value,
      tag: tagFilter.value,
      sort: sortSelect.value,
      favoritesOnly: favoritesOnly.checked,
    };
  }

  function createProjectCard(project) {
    const card = document.createElement('article');
    card.className = 'card';

    const link = document.createElement('a');
    link.className = 'card-link';
    link.href = project.path;
    link.setAttribute('aria-label', `Explore ${project.title}`);

    const image = document.createElement('img');
    image.src = project.cover;
    image.alt = `${project.title} cover`;
    image.loading = 'lazy';
    image.decoding = 'async';
    link.appendChild(image);

    const content = document.createElement('div');
    content.className = 'card-content';

    const title = document.createElement('h2');
    title.textContent = project.title;
    content.appendChild(title);

    const description = document.createElement('p');
    description.className = 'card-description';
    description.textContent = project.description;
    content.appendChild(description);

    const metadata = document.createElement('div');
    metadata.className = 'card-meta';
    const category = document.createElement('span');
    category.className = 'category-badge';
    category.textContent = project.category || 'Other';
    metadata.appendChild(category);

    (project.tags || []).forEach(tag => {
      const badge = document.createElement('span');
      badge.className = 'tag-badge';
      badge.textContent = formatLabel(tag);
      metadata.appendChild(badge);
    });
    content.appendChild(metadata);
    link.appendChild(content);
    card.appendChild(link);

    const favoriteButton = document.createElement('button');
    favoriteButton.className = 'favorite-toggle';
    favoriteButton.type = 'button';
    favoriteButton.dataset.favoriteId = project.id;
    favoriteButton.setAttribute('aria-pressed', String(favorites.has(project.id)));
    favoriteButton.setAttribute(
      'aria-label',
      favorites.has(project.id)
        ? `Remove ${project.title} from favorites`
        : `Add ${project.title} to favorites`,
    );
    favoriteButton.textContent = favorites.has(project.id) ? '★' : '☆';
    card.appendChild(favoriteButton);

    return card;
  }

  function renderProjects(filters, restoreFavoriteFocus = false) {
    const activeFavorite = restoreFavoriteFocus
      ? document.activeElement?.dataset.favoriteId
      : null;
    const query = filters.query.trim().toLocaleLowerCase();

    let visibleProjects = projects.filter(project => {
      const searchableText = [
        project.title,
        project.description,
        project.category,
        ...(project.tags || []),
      ].join(' ').toLocaleLowerCase();

      return (!query || searchableText.includes(query))
        && (!filters.category || project.category === filters.category)
        && (!filters.tag || (project.tags || []).includes(filters.tag))
        && (!filters.favoritesOnly || favorites.has(project.id));
    });

    if (filters.sort === 'title-asc') {
      visibleProjects = visibleProjects.slice().sort((a, b) => a.title.localeCompare(b.title));
    } else if (filters.sort === 'title-desc') {
      visibleProjects = visibleProjects.slice().sort((a, b) => b.title.localeCompare(a.title));
    } else if (filters.sort === 'category') {
      visibleProjects = visibleProjects.slice().sort((a, b) =>
        a.category.localeCompare(b.category) || a.title.localeCompare(b.title));
    }

    const fragment = document.createDocumentFragment();
    visibleProjects.forEach(project => fragment.appendChild(createProjectCard(project)));
    storiesGrid.replaceChildren(fragment);
    resultCount.textContent = `Showing ${visibleProjects.length} of ${projects.length} projects`;
    saveFiltersToUrl(filters);

    if (activeFavorite) {
      storiesGrid.querySelector(`[data-favorite-id="${CSS.escape(activeFavorite)}"]`)?.focus();
    }
  }

  applyFiltersToControls(getFiltersFromUrl());
  renderProjects(getCurrentFilters());

  searchInput.addEventListener('input', () => renderProjects(getCurrentFilters()));
  [categoryFilter, tagFilter, sortSelect, favoritesOnly].forEach(control => {
    control.addEventListener('change', () => renderProjects(getCurrentFilters()));
  });

  storiesGrid.addEventListener('click', event => {
    const button = event.target.closest('.favorite-toggle');
    if (!button) return;

    const projectId = button.dataset.favoriteId;
    if (favorites.has(projectId)) {
      favorites.delete(projectId);
    } else {
      favorites.add(projectId);
    }

    if (favoritesStorageAvailable) {
      try {
        localStorage.setItem('my-stories-favorites', JSON.stringify([...favorites]));
        statusMessage.textContent = 'Favorites updated.';
      } catch (error) {
        console.error('Favorites could not be saved in this browser.', error);
        favoritesStorageAvailable = false;
        statusMessage.textContent = 'Favorite updated for this visit, but could not be saved in this browser.';
      }
    }

    renderProjects(getCurrentFilters(), true);
  });

  searchInput.addEventListener('keydown', event => {
    if (event.key === 'Escape' && searchInput.value) {
      searchInput.value = '';
      renderProjects(getCurrentFilters());
    }
  });

  document.addEventListener('keydown', event => {
    const target = event.target;
    const isEditing = target instanceof HTMLElement
      && (target.isContentEditable || ['INPUT', 'SELECT', 'TEXTAREA'].includes(target.tagName));
    if (event.key === '/' && !isEditing && !event.altKey && !event.ctrlKey && !event.metaKey) {
      event.preventDefault();
      searchInput.focus();
    }
  });

  window.addEventListener('popstate', () => {
    applyFiltersToControls(getFiltersFromUrl());
    renderProjects(getCurrentFilters());
  });

  copyLinkButton.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      statusMessage.textContent = 'Filtered collection link copied.';
    } catch (error) {
      console.error('The filtered link could not be copied.', error);
      statusMessage.textContent = 'Copy is unavailable here. You can still copy the page address from your browser.';
    }
  });
});
