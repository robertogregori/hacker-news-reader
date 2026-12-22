// Test di INTEGRAZIONE: controller + service + view veri, insieme.
// L'unica cosa finta è l'API (niente rete): così verifichiamo
// l'intero flusso "avvio → 10 news → Load more → altre 10".
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { createApp, ERROR_MESSAGE } from '../js/app.js';
import { NewsService } from '../js/services/newsService.js';
import { createNewsView } from '../js/ui/newsView.js';

const IDS = Array.from({ length: 15 }, (_, i) => i + 1);

function createFakeApi() {
  return {
    getNewStoryIds: vi.fn().mockResolvedValue(IDS),
    getItem: vi.fn(async (id) => ({ id, title: `News ${id}`, url: `https://example.com/${id}`, time: 1627000000 })),
  };
}

let api;
let app;
let list;
let button;
let message;

beforeEach(() => {
  document.body.innerHTML = `
    <ul id="news-list"></ul>
    <p id="message" hidden></p>
    <button id="load-more" hidden>Load more</button>
  `;
  list = document.querySelector('#news-list');
  button = document.querySelector('#load-more');
  message = document.querySelector('#message');

  api = createFakeApi();
  const view = createNewsView({ list, loadMoreButton: button, message });
  app = createApp({ service: new NewsService(api), view });

  // Nasconde dalla console gli errori che provochiamo apposta nei test.
  vi.spyOn(console, 'error').mockImplementation(() => {});
});

describe('flusso completo dell\'applicazione', () => {
  it('all\'avvio mostra le prime 10 news e il pulsante "Load more"', async () => {
    await app.start();

    expect(list.children).toHaveLength(10);
    expect(button.hidden).toBe(false);
    expect(button.disabled).toBe(false);
    expect(message.hidden).toBe(true);
  });

  it('con "Load more" aggiunge le news successive e a fine lista nasconde il pulsante', async () => {
    await app.start();
    await app.loadNews(); // come un clic su "Load more"

    expect(list.children).toHaveLength(15);
    expect(list.lastElementChild.textContent).toContain('News 15');
    expect(button.hidden).toBe(true);
  });

  it('il clic sul pulsante carica davvero altre news', async () => {
    await app.start();

    button.click();
    await vi.waitFor(() => expect(list.children).toHaveLength(15));
  });

  it('in caso di errore mostra un messaggio e permette di riprovare', async () => {
    api.getNewStoryIds.mockRejectedValueOnce(new Error('Network Error'));

    await app.start();

    expect(list.children).toHaveLength(0);
    expect(message.textContent).toBe(ERROR_MESSAGE);
    expect(button.hidden).toBe(false);

    await app.loadNews(); // l'utente riprova

    expect(list.children).toHaveLength(10);
    expect(message.hidden).toBe(true);
  });
});
