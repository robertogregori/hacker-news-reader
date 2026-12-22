import { describe, it, expect, vi } from 'vitest';
import { createHackerNewsApi, createHttpClient, BASE_URL } from '../js/api/hackerNewsApi.js';

// Crea un client HTTP finto: get() è una funzione mock di Vitest che
// restituisce una Promise risolta con { data }, come farebbe Axios.
function createFakeClient(data) {
  return { get: vi.fn().mockResolvedValue({ data }) };
}

describe('createHttpClient', () => {
  it('configura Axios con l\'indirizzo base di Hacker News', () => {
    const client = createHttpClient();
    expect(client.defaults.baseURL).toBe(BASE_URL);
    expect(client.defaults.timeout).toBe(10000);
  });
});

describe('getNewStoryIds', () => {
  it('chiama l\'endpoint newstories e restituisce la lista di ID', async () => {
    const client = createFakeClient([3, 2, 1]);
    const api = createHackerNewsApi(client);

    const ids = await api.getNewStoryIds();

    expect(client.get).toHaveBeenCalledWith('/newstories.json');
    expect(ids).toEqual([3, 2, 1]);
  });

  it('restituisce una lista vuota se la risposta non è un array', async () => {
    const api = createHackerNewsApi(createFakeClient(null));
    expect(await api.getNewStoryIds()).toEqual([]);
  });

  it('propaga l\'errore se la richiesta fallisce', async () => {
    const client = { get: vi.fn().mockRejectedValue(new Error('Network Error')) };
    const api = createHackerNewsApi(client);

    await expect(api.getNewStoryIds()).rejects.toThrow('Network Error');
  });
});

describe('getItem', () => {
  it('chiama l\'endpoint di dettaglio con l\'ID corretto', async () => {
    const story = { id: 27933223, title: 'Una news', url: 'https://example.com', time: 1627000000 };
    const client = createFakeClient(story);
    const api = createHackerNewsApi(client);

    const result = await api.getItem(27933223);

    expect(client.get).toHaveBeenCalledWith('/item/27933223.json');
    expect(result).toEqual(story);
  });

  it('restituisce null se l\'elemento non esiste', async () => {
    const api = createHackerNewsApi(createFakeClient(null));
    expect(await api.getItem(1)).toBeNull();
  });
});
