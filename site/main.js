// Keep the footer year current without a rebuild.
document.querySelectorAll('[data-year]').forEach((el) => {
  el.textContent = String(new Date().getFullYear());
});

// Theme toggle: a "Light theme" switch. The initial theme is set before first
// paint by the inline script in index.html; this keeps the button in sync and
// remembers the Visitor's choice when storage is available.
// The storage key 'theme' and values 'light' / 'dark' are also hard-coded in
// that inline <head> script: change both together.
document.querySelectorAll('[data-theme-toggle]').forEach((toggle) => {
  const root = document.documentElement;
  const sync = () => toggle.setAttribute('aria-pressed', String(root.dataset.theme === 'light'));

  sync();
  toggle.addEventListener('click', () => {
    const theme = root.dataset.theme === 'light' ? 'dark' : 'light';
    root.dataset.theme = theme;
    sync();
    try {
      localStorage.setItem('theme', theme);
    } catch (e) {
      // Storage unavailable (private mode, blocked): the toggle still works for this visit.
    }
  });
});

// Projects: rendered from projects.json. The static "Projects coming soon"
// message in the markup stays if the list is empty or anything fails.
const PROJECT_LINKS = [
  ['github', 'GitHub'],
  ['demo', 'Live demo'],
  ['video', 'Video'],
];

const PROJECT_DETAILS = [
  ['problem', 'Problem'],
  ['built', 'What I built'],
  ['result', 'Result'],
];

// Build an element whose content is plain text (never parsed as HTML).
function createTextElement(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = String(text);
  return node;
}

function renderProject(project, index) {
  const headingId = `project-${index}-title`;
  const card = createTextElement('article', 'project');
  card.setAttribute('aria-labelledby', headingId);

  if (project.image && project.image.src) {
    const img = createTextElement('img', 'project__image');
    img.src = project.image.src;
    img.alt = project.image.alt || '';
    img.loading = 'lazy';
    card.append(img);
  }

  const title = createTextElement('h3', 'project__title', project.title);
  title.id = headingId;
  card.append(title, createTextElement('p', 'project__summary', project.summary));

  const details = createTextElement('dl', 'project__details');
  for (const [key, label] of PROJECT_DETAILS) {
    details.append(createTextElement('dt', null, label), createTextElement('dd', null, project[key]));
  }
  card.append(details);

  if (Array.isArray(project.stack) && project.stack.length) {
    const tags = createTextElement('ul', 'tags');
    tags.setAttribute('aria-label', 'Tech stack');
    project.stack.forEach((tag) => tags.append(createTextElement('li', 'tag', tag)));
    card.append(tags);
  }

  const links = project.links || {};
  const present = PROJECT_LINKS.filter(([key]) => links[key]);
  if (present.length) {
    const list = createTextElement('ul', 'project__links');
    for (const [key, label] of present) {
      const a = createTextElement('a', null, label);
      a.href = links[key];
      a.target = '_blank';
      a.rel = 'noopener noreferrer';
      const item = createTextElement('li');
      item.append(a);
      list.append(item);
    }
    card.append(list);
  }

  return card;
}

async function renderProjects() {
  const container = document.querySelector('[data-projects]');
  if (!container) return;
  try {
    const response = await fetch('projects.json', { cache: 'no-cache' });
    if (!response.ok) return;
    const projects = await response.json();
    if (!Array.isArray(projects) || projects.length === 0) return;
    const cards = projects.map(renderProject);
    container.replaceChildren(...cards);
  } catch {
    // Leave the "coming soon" message in place.
  }
}

renderProjects();
