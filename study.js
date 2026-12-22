const search = document.querySelector('#search');
const searchStatus = document.querySelector('#search-status');
const modules = Array.from(document.querySelectorAll('article.module'));
const checks = Array.from(document.querySelectorAll('[data-module]'));
const links = Array.from(document.querySelectorAll('.modules a'));
const progress = document.querySelector('#progress');
const label = document.querySelector('#progress-label');
const storageKey = '1c-demo-progress';

function updateProgress() {
  const completed = checks.filter(check => check.checked);
  progress.value = completed.length;
  label.textContent = `Выполнено ${completed.length} из ${checks.length}`;
  try {
    localStorage.setItem(storageKey, JSON.stringify(completed.map(check => check.dataset.module)));
  } catch {
    // The tracker still works for the current page when storage is disabled.
  }
}

try {
  const saved = new Set(JSON.parse(localStorage.getItem(storageKey) || '[]'));
  checks.forEach(check => { check.checked = saved.has(check.dataset.module); });
} catch {
  // Start with an empty tracker if saved data cannot be read.
}
checks.forEach(check => check.addEventListener('change', updateProgress));
updateProgress();

function normalize(text) {
  return text.toLowerCase().replaceAll('ё', 'е');
}

const moduleText = modules.map(module => normalize(module.textContent));

function filterModules() {
  const terms = normalize(search.value).trim().split(/\s+/).filter(Boolean);
  let visible = 0;
  modules.forEach((module, index) => {
    const matches = terms.every(term => moduleText[index].includes(term));
    module.hidden = !matches;
    links[index].hidden = !matches;
    if (matches) visible += 1;
  });
  searchStatus.textContent = terms.length ? `Модулей найдено: ${visible}` : '';
}

function markLocation() {
  const target = document.getElementById(location.hash.slice(1));
  const active = target?.closest('article.module');
  if (active?.hidden) {
    search.value = '';
    filterModules();
    active.scrollIntoView();
  }
  links.forEach(link => {
    if (link.hash === `#${active?.id}`) link.setAttribute('aria-current', 'location');
    else link.removeAttribute('aria-current');
  });
}

search.addEventListener('input', filterModules);
window.addEventListener('hashchange', markLocation);
markLocation();
