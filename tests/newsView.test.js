import { describe, it, expect, vi, beforeEach } from 'vitest';
import { createNewsView } from '../js/ui/newsView.js';

// Grazie a environment: 'jsdom' (vite.config.js) qui esistono document e gli elementi HTML.
let list;
let loadMoreButton;
let message;
let view;

const story = {
  id: 1,
  title: 'Una news interessante',
  url: 'https://example.com/articolo',
  domain: 'example.com',
  date: '23 lug 2021, 00:26',
};

// Prima di ogni test ricreo una pagina "pulita".
beforeEach(() => {
  document.body.innerHTML = `
    <ul id="news-list"></ul>
    <p id="message" hidden></p>
    <button id="load-more" hidden>Load more</button>
  `;
  list = document.querySelector('#news-list');
  loadMoreButton = document.querySelector('#load-more');
  message = document.querySelector('#message');
  view = createNewsView({ list, loadMoreButton, message });
});

describe('renderStories', () => {
  it('crea una card con titolo, link, dominio e data', () => {
    view.renderStories([story]);

    const link = list.querySelector('a');
    expect(list.children).toHaveLength(1);
    expect(link.textContent).toBe('Una news interessante');
    expect(link.href).toBe('https://example.com/articolo');
    expect(link.target).toBe('_blank');
    expect(link.rel).toBe('noopener noreferrer');
    expect(list.querySelector('.news-card__domain').textContent).toBe('example.com');
    expect(list.querySelector('.news-card__date').textContent).toBe('23 lug 2021, 00:26');
  });

  it('aggiunge le nuove news in fondo senza cancellare quelle già presenti', () => {
    view.renderStories([story]);
    view.renderStories([{ ...story, id: 2 }, { ...story, id: 3 }]);

    expect(list.children).toHaveLength(3);
  });

  it('mostra il titolo come testo, senza eseguire codice HTML (protezione XSS)', () => {
    view.renderStories([{ ...story, title: '<img src=x onerror="alert(1)">' }]);

    expect(list.querySelector('img')).toBeNull();
    expect(list.querySelector('a').textContent).toBe('<img src=x onerror="alert(1)">');
  });
});

describe('stato del pulsante', () => {
  it('durante il caricamento il pulsante è disabilitato e cambia testo', () => {
    view.setLoading(true);
    expect(loadMoreButton.disabled).toBe(true);
    expect(loadMoreButton.textContent).toBe('Caricamento…');

    view.setLoading(false);
    expect(loadMoreButton.disabled).toBe(false);
    expect(loadMoreButton.textContent).toBe('Load more');
  });

  it('il pulsante può essere mostrato o nascosto', () => {
    view.toggleLoadMore(true);
    expect(loadMoreButton.hidden).toBe(false);

    view.toggleLoadMore(false);
    expect(loadMoreButton.hidden).toBe(true);
  });

  it('onLoadMore esegue la funzione indicata al clic', () => {
    const handler = vi.fn();
    view.onLoadMore(handler);

    loadMoreButton.click();

    expect(handler).toHaveBeenCalledTimes(1);
  });
});

describe('messaggi', () => {
  it('mostra un messaggio di errore con lo stile corretto', () => {
    view.showMessage('Errore!', 'error');

    expect(message.hidden).toBe(false);
    expect(message.textContent).toBe('Errore!');
    expect(message.classList.contains('message--error')).toBe(true);
  });

  it('nasconde il messaggio', () => {
    view.showMessage('Caricamento…');
    view.clearMessage();

    expect(message.hidden).toBe(true);
    expect(message.textContent).toBe('');
  });
});
