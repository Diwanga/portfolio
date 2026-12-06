// Keep the footer year current without a rebuild.
document.querySelectorAll('[data-year]').forEach((el) => {
  el.textContent = String(new Date().getFullYear());
});

// Projects: rendered from projects.json. The static "Projects coming soon"
// message in the markup stays if the list is empty or anything fails.
const PROJECT_LINKS = [
  ['github', 'GitHub'],
  ['demo', 'Live demo'],
  ['video', 'Video'],
];

// Build an element whose content is plain text (never parsed as HTML).
function el(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = String(text);
  return node;
}

function renderProject(project, index) {
  const headingId = `project-${index}-title`;
  const card = el('article', 'project');
  card.setAttribute('aria-labelledby', headingId);

  if (project.image && project.image.src) {
    const img = el('img', 'project__image');
    img.src = project.image.src;
    img.alt = project.image.alt || '';
    img.loading = 'lazy';
    card.append(img);
  }

  const title = el('h3', 'project__title', project.title);
  title.id = headingId;
  card.append(title, el('p', 'project__summary', project.summary));

  const details = el('dl', 'project__details');
  for (const [key, label] of [
    ['problem', 'Problem'],
    ['built', 'What I built'],
    ['result', 'Result'],
  ]) {
    details.append(el('dt', null, label), el('dd', null, project[key]));
  }
  card.append(details);

  if (Array.isArray(project.stack) && project.stack.length) {
    const tags = el('ul', 'project__stack');
    tags.setAttribute('aria-label', 'Tech stack');
    project.stack.forEach((tag) => tags.append(el('li', 'project__tag', tag)));
    card.append(tags);
  }

  const links = project.links || {};
  const present = PROJECT_LINKS.filter(([key]) => links[key]);
  if (present.length) {
    const list = el('ul', 'project__links');
    for (const [key, label] of present) {
      const a = el('a', null, label);
      a.href = links[key];
      a.target = '_blank';
      a.rel = 'noopener noreferrer';
      const item = el('li');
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
