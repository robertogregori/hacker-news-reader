// View: l'unico modulo che tocca il DOM.
// Riceve dati già pronti (dal service) e li mostra; non sa da dove arrivano.
// Gli elementi HTML vengono passati come parametri, così nei test
// si possono usare elementi creati al volo con jsdom.

const LOAD_MORE_LABEL = 'Load more';
const LOADING_LABEL = 'Caricamento…';

// Crea l'elemento <li> di una singola news.
function createStoryElement(story) {
  const item = document.createElement('li');
  item.className = 'news-card';

  const link = document.createElement('a');
  link.className = 'news-card__title';
  link.href = story.url;
  link.target = '_blank';           // apre la news in una nuova scheda
  link.rel = 'noopener noreferrer'; // sicurezza: la nuova pagina non può controllare la nostra
  // textContent (e NON innerHTML): il titolo viene trattato come testo,
  // quindi eventuale codice HTML nel titolo non viene eseguito (protezione da XSS).
  link.textContent = story.title;

  const meta = document.createElement('p');
  meta.className = 'news-card__meta';

  const domain = document.createElement('span');
  domain.className = 'news-card__domain';
  domain.textContent = story.domain;

  const date = document.createElement('span');
  date.className = 'news-card__date';
  date.textContent = story.date;

  meta.append(domain, date);
  item.append(link, meta);
  return item;
}

export function createNewsView({ list, loadMoreButton, message }) {
  // Aggiunge le news in fondo alla lista (quelle già presenti restano).
  function renderStories(stories) {
    // DocumentFragment: costruisco tutte le card "fuori" dalla pagina
    // e le inserisco con un'unica operazione sul DOM (più efficiente).
    const fragment = document.createDocumentFragment();
    stories.forEach((story) => fragment.append(createStoryElement(story)));
    list.append(fragment);
  }

  // Durante il caricamento il pulsante è disabilitato: niente doppi clic.
  function setLoading(isLoading) {
    loadMoreButton.disabled = isLoading;
    loadMoreButton.textContent = isLoading ? LOADING_LABEL : LOAD_MORE_LABEL;
    list.setAttribute('aria-busy', String(isLoading));
  }

  // Mostra o nasconde il pulsante "Load more".
  function toggleLoadMore(isVisible) {
    loadMoreButton.hidden = !isVisible;
  }

  // Mostra un messaggio informativo o di errore sopra il pulsante.
  function showMessage(text, type = 'info') {
    message.textContent = text;
    message.className = `message message--${type}`;
    message.hidden = false;
  }

  function clearMessage() {
    message.textContent = '';
    message.hidden = true;
  }

  // Collega una funzione al clic del pulsante (la view non decide cosa fare).
  function onLoadMore(handler) {
    loadMoreButton.addEventListener('click', handler);
  }

  return { renderStories, setLoading, toggleLoadMore, showMessage, clearMessage, onLoadMore };
}
