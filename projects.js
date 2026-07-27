(function () {
  'use strict';

  const GITHUB_USERNAME = 'Ritesh6131uxjebwbzhd';
  const REPOS_ENDPOINT = `https://api.github.com/users/${GITHUB_USERNAME}/repos`;
  const LIVE_DEMO_BASE = 'https://ritesh6131uxjebwbzhd.github.io';
  const IGNORED_REPOS = new Set(['portpolio', 'ritesh6131uxjebwbzhd']);

  const grid = document.getElementById('projects-grid');

  if (!grid) {
    return;
  }

  let revealObserver = null;

  function formatUpdatedDate(updatedAt) {
    // Keep the display compact and locale-friendly.
    return new Intl.DateTimeFormat(undefined, {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    }).format(new Date(updatedAt));
  }

  function escapeText(value) {
    return value ? String(value).trim() : '';
  }

  function getLanguageBadgeClass(language) {
    const normalized = escapeText(language).toLowerCase();

    switch (normalized) {
      case 'html':
      case 'html5':
        return 'badge-html';
      case 'css':
      case 'css3':
        return 'badge-css';
      case 'javascript':
      case 'js':
      case 'typescript':
        return 'badge-js';
      case 'react':
        return 'badge-react';
      case 'c++':
      case 'cpp':
        return 'badge-cpp';
      default:
        return '';
    }
  }

  function createBadge(label, badgeClass) {
    const badge = document.createElement('span');
    badge.className = `skill-badge${badgeClass ? ` ${badgeClass}` : ''}`;
    badge.textContent = label;
    return badge;
  }

  function createButton(label, href, isPrimary = false) {
    const link = document.createElement('a');
    link.className = 'btn-primary';
    link.href = href;
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    link.textContent = label;

    if (isPrimary) {
      link.style.alignSelf = 'flex-start';
    }

    return link;
  }

  function createStateCard(title, message, badgeLabels = [], stateName = '') {
    const card = document.createElement('div');
    card.className = 'project-card reveal-3d';

    if (stateName) {
      card.dataset.state = stateName;
    }

    card.style.gridColumn = '1 / -1';
    card.style.justifyContent = 'center';
    card.style.textAlign = 'center';
    card.style.minHeight = '220px';

    const heading = document.createElement('h3');
    heading.textContent = title;

    const paragraph = document.createElement('p');
    paragraph.textContent = message;

    const badges = document.createElement('div');
    badges.className = 'skills-container';
    badges.style.justifyContent = 'center';
    badges.style.marginBottom = '20px';

    badgeLabels.forEach((label) => {
      badges.appendChild(createBadge(label, ''));
    });

    card.appendChild(heading);
    card.appendChild(paragraph);
    card.appendChild(badges);

    return card;
  }

  function clearGrid() {
    grid.replaceChildren();
  }

  function renderLoadingState() {
    clearGrid();
    grid.appendChild(
      createStateCard(
        'Loading projects...',
        'Fetching the latest public repositories from GitHub.',
        ['GitHub API', 'Live Data'],
        'loading'
      )
    );
  }

  function renderErrorState(message) {
    clearGrid();

    const card = createStateCard(
      'Unable to load projects',
      message,
      ['GitHub API', 'Retry later'],
      'error'
    );

    const note = document.createElement('p');
    note.style.fontSize = '0.95rem';
    note.style.opacity = '0.85';
    note.textContent = 'If this keeps happening, check the GitHub username or try again in a moment.';

    card.appendChild(note);
    grid.appendChild(card);
    observeRevealTargets(grid);
    initializeTilt();
  }

  function renderEmptyState() {
    clearGrid();

    grid.appendChild(
      createStateCard(
        'No public projects yet',
        'The GitHub account is currently public but does not expose any repositories that match the gallery filters.',
        ['Public repos', 'Filtered view'],
        'empty'
      )
    );
  }

  function createProjectCard(repo) {
    const card = document.createElement('article');
    card.className = 'project-card reveal-3d';

    const title = document.createElement('h3');
    title.textContent = repo.name;

    const description = document.createElement('p');
    description.textContent = escapeText(repo.description) || 'No description provided for this repository.';

    const badges = document.createElement('div');
    badges.className = 'skills-container';
    badges.style.marginBottom = '20px';

    const language = escapeText(repo.language) || 'Unknown';
    const languageBadgeClass = getLanguageBadgeClass(language);
    badges.appendChild(createBadge(language, languageBadgeClass));
    badges.appendChild(createBadge(`Updated ${formatUpdatedDate(repo.updated_at)}`));

    const actions = document.createElement('div');
    actions.className = 'skills-container';
    actions.style.marginTop = 'auto';
    actions.style.gap = '12px';
    actions.style.flexWrap = 'wrap';

    actions.appendChild(createButton('GitHub →', repo.html_url, true));

    if (hasGitHubPages(repo)) {
      const liveDemoUrl = `${LIVE_DEMO_BASE}/${encodeURIComponent(repo.name)}/`;
      actions.appendChild(createButton('Live Demo →', liveDemoUrl));
    }

    card.appendChild(title);
    card.appendChild(description);
    card.appendChild(badges);
    card.appendChild(actions);

    return card;
  }

  function hasGitHubPages(repo) {
    if (repo && repo.has_pages === true) {
      return true;
    }

    if (typeof repo?.homepage === 'string' && repo.homepage.trim().length > 0) {
      return /github\.io|pages\.github\.com/i.test(repo.homepage);
    }

    return false;
  }

  function observeRevealTargets(root = document) {
    const targets = root.querySelectorAll('.reveal-3d');

    if (!targets.length) {
      return;
    }

    if (typeof IntersectionObserver === 'undefined') {
      targets.forEach((target) => target.classList.add('is-visible'));
      return;
    }

    if (!revealObserver) {
      revealObserver = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            revealObserver.unobserve(entry.target);
          }
        });
      }, { threshold: 0.12 });
    }

    targets.forEach((target) => revealObserver.observe(target));
  }

  function initializeTilt() {
    if (typeof initTilt === 'function') {
      initTilt('.project-card', { maxTilt: 14 });
    }
  }

  function initializePageMotion() {
    if (typeof initHeadingParallax === 'function') {
      initHeadingParallax('heading');
    }
  }

  function filterAndSortRepositories(repositories) {
    return repositories
      .filter((repo) => repo)
      .filter((repo) => !IGNORED_REPOS.has(escapeText(repo.name).toLowerCase()))
      .sort((left, right) => new Date(right.updated_at).getTime() - new Date(left.updated_at).getTime());
  }

  async function fetchRepositoryPagesStatus(repositoryName) {
    const pagesEndpoint = `https://api.github.com/repos/${GITHUB_USERNAME}/${encodeURIComponent(repositoryName)}/pages`;

    try {
      const response = await fetch(pagesEndpoint, {
        headers: {
          Accept: 'application/vnd.github+json',
        },
      });

      return response.ok;
    } catch (error) {
      console.warn(`Unable to verify GitHub Pages for ${repositoryName}.`, error);
      return false;
    }
  }

  async function enrichRepositoriesWithPagesInfo(repositories) {
    return Promise.all(
      repositories.map(async (repo) => {
        if (typeof repo.has_pages === 'boolean') {
          return repo;
        }

        const hasPages = await fetchRepositoryPagesStatus(repo.name);
        return { ...repo, has_pages: hasPages };
      })
    );
  }

  function renderRepositories(repositories) {
    clearGrid();

    if (!repositories.length) {
      renderEmptyState();
      observeRevealTargets(grid);
      initializeTilt();
      return;
    }

    const fragment = document.createDocumentFragment();

    repositories.forEach((repo) => {
      fragment.appendChild(createProjectCard(repo));
    });

    grid.appendChild(fragment);
    observeRevealTargets(grid);
    initializeTilt();
  }

  async function fetchRepositories() {
    const collectedRepositories = [];
    let page = 1;

    while (true) {
      const pageEndpoint = `${REPOS_ENDPOINT}?per_page=100&page=${page}&sort=updated&direction=desc`;
      const response = await fetch(pageEndpoint, {
        headers: {
          Accept: 'application/vnd.github+json',
        },
      });

      if (!response.ok) {
        throw new Error(`GitHub request failed with status ${response.status}.`);
      }

      const repositories = await response.json();
      collectedRepositories.push(...repositories);

      if (repositories.length < 100) {
        break;
      }

      page += 1;
    }

    return collectedRepositories;
  }

  async function bootstrapProjectsPage() {
    grid.setAttribute('aria-busy', 'true');
    renderLoadingState();
    observeRevealTargets(grid);

    try {
      const repositories = await fetchRepositories();
      const visibleRepositories = filterAndSortRepositories(repositories);
      const repositoriesWithPagesInfo = await enrichRepositoriesWithPagesInfo(visibleRepositories);
      renderRepositories(repositoriesWithPagesInfo);
    } catch (error) {
      renderErrorState('We could not load the repository list from GitHub right now.');
      observeRevealTargets(grid);
      console.error('Failed to load GitHub repositories for the Projects page:', error);
    }

    grid.setAttribute('aria-busy', 'false');
    initializePageMotion();
  }

  window.addEventListener('load', () => {
    bootstrapProjectsPage();
  });
})();