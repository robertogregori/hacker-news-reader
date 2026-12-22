import { describe, it, expect, vi } from 'vitest';
import { NewsService } from '../js/services/newsService.js';

// ID di prova: [1, 2, ..., 25] → 3 pagine (10 + 10 + 5)
const IDS = Array.from({ length: 25 }, (_, i) => i + 1);

// API finta: stessa "forma" di quella vera (getNewStoryIds, getItem),
// ma restituisce dati preparati da noi, senza usare la rete.
function createFakeApi(ids = IDS) {
  return {
    getNewStoryIds: vi.fn().mockResolvedValue(ids),
    getItem: vi.fn(async (id) => ({
      id,
      title: `News ${id}`,
      url: `https://example.com/${id}`,
      time: 1627000000,
    })),
  };
}

describe('NewsService', () => {
  it('lancia un errore se non riceve un oggetto api', () => {
    expect(() => new NewsService()).toThrow('NewsService richiede un oggetto api');
  });

  it('alla prima pagina scarica la lista di ID e i dettagli delle prime 10 news', async () => {
    const api = createFakeApi();
    const service = new NewsService(api);

    const stories = await service.loadNextPage();

    expect(api.getNewStoryIds).toHaveBeenCalledTimes(1);
    expect(api.getItem).toHaveBeenCalledTimes(10);
    expect(stories.map((s) => s.id)).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);
    expect(stories[0]).toMatchObject({ title: 'News 1', url: 'https://example.com/1' });
    expect(typeof stories[0].date).toBe('string');
  });

  it('con "Load more" carica i 10 ID successivi senza riscaricare la lista', async () => {
    const api = createFakeApi();
    const service = new NewsService(api);

    await service.loadNextPage();
    const second = await service.loadNextPage();

    expect(second.map((s) => s.id)).toEqual([11, 12, 13, 14, 15, 16, 17, 18, 19, 20]);
    expect(api.getNewStoryIds).toHaveBeenCalledTimes(1);
  });

  it('hasMore() diventa falso quando tutte le news sono state caricate', async () => {
    const service = new NewsService(createFakeApi());

    await service.loadNextPage();
    expect(service.hasMore()).toBe(true);
    await service.loadNextPage();
    expect(service.hasMore()).toBe(true);

    const last = await service.loadNextPage();
    expect(last).toHaveLength(5);
    expect(service.hasMore()).toBe(false);
  });

  it('mantiene l\'ordine degli ID anche se le risposte arrivano in ordine diverso', async () => {
    const api = createFakeApi([1, 2, 3]);
    // La news 1 risponde per ultima, la 3 per prima.
    api.getItem.mockImplementation(
      (id) => new Promise((resolve) => setTimeout(() => resolve({ id, title: `News ${id}`, time: 0 }), (4 - id) * 10)),
    );
    const service = new NewsService(api);

    const stories = await service.loadNextPage();

    expect(stories.map((s) => s.id)).toEqual([1, 2, 3]);
  });

  it('scarta le news inesistenti o cancellate', async () => {
    const api = createFakeApi([1, 2, 3]);
    api.getItem.mockImplementation(async (id) => {
      if (id === 2) return null;
      if (id === 3) return { id, deleted: true };
      return { id, title: 'Valida', time: 0 };
    });
    const service = new NewsService(api);

    const stories = await service.loadNextPage();

    expect(stories.map((s) => s.id)).toEqual([1]);
  });

  it('se una richiesta fallisce, propaga l\'errore e al tentativo successivo riprova la stessa pagina', async () => {
    const api = createFakeApi();
    api.getItem.mockRejectedValueOnce(new Error('Network Error'));
    const service = new NewsService(api);

    await expect(service.loadNextPage()).rejects.toThrow('Network Error');

    const retry = await service.loadNextPage();
    expect(retry.map((s) => s.id)).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);
  });

  it('se la lista di ID non si scarica, al tentativo successivo la richiede di nuovo', async () => {
    const api = createFakeApi();
    api.getNewStoryIds.mockRejectedValueOnce(new Error('Network Error'));
    const service = new NewsService(api);

    await expect(service.loadNextPage()).rejects.toThrow('Network Error');
    const stories = await service.loadNextPage();

    expect(api.getNewStoryIds).toHaveBeenCalledTimes(2);
    expect(stories).toHaveLength(10);
  });

  it('permette di configurare la dimensione della pagina', async () => {
    const service = new NewsService(createFakeApi(), { pageSize: 5 });

    const stories = await service.loadNextPage();

    expect(stories).toHaveLength(5);
  });
});
