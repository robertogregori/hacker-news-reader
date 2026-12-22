import { getPage, hasNextPage, PAGE_SIZE } from '../utils/pagination.js';
import { normalizeStory } from '../utils/formatters.js';

// Service Layer: contiene la logica dei dati dell'applicazione.
// - Sa che servono due passaggi (lista di ID → dettagli delle news).
// - Ricorda a che punto è arrivata la paginazione.
// - NON sa nulla di HTML/DOM e NON sa come si fanno le richieste HTTP:
//   per queste usa l'oggetto "api" ricevuto nel costruttore (dependency injection).
export class NewsService {
  // Campi privati (#): accessibili solo dall'interno della classe.
  // Nessun altro file può modificare lo stato della paginazione per errore.
  #api;
  #pageSize;
  #ids = [];        // tutti gli ID ricevuti da newstories (~500)
  #nextIndex = 0;   // indice del primo ID non ancora caricato
  #loaded = false;  // true quando la lista di ID è stata scaricata

  constructor(api, { pageSize = PAGE_SIZE } = {}) {
    if (!api) {
      throw new Error('NewsService richiede un oggetto api');
    }
    this.#api = api;
    this.#pageSize = pageSize;
  }

  // Primo passaggio: scarica la lista degli ID e azzera la paginazione.
  async init() {
    this.#ids = await this.#api.getNewStoryIds();
    this.#nextIndex = 0;
    this.#loaded = true;
  }

  // Secondo passaggio: restituisce le prossime news (10 per volta) già pronte per la UI.
  async loadNextPage() {
    // Alla prima chiamata scarica la lista degli ID (una sola volta).
    if (!this.#loaded) {
      await this.init();
    }

    const pageIds = getPage(this.#ids, this.#nextIndex, this.#pageSize);

    // Tutte le richieste di dettaglio partono INSIEME (in parallelo):
    // Promise.all aspetta che finiscano tutte e mantiene l'ordine degli ID.
    const items = await Promise.all(pageIds.map((id) => this.#api.getItem(id)));

    // L'indice avanza solo DOPO il successo: se una richiesta fallisce,
    // Promise.all lancia un errore, questa riga non viene eseguita
    // e al tentativo successivo si riprova la stessa pagina.
    this.#nextIndex += pageIds.length;

    return items
      .map((item) => normalizeStory(item))
      .filter((story) => story !== null); // scarta news cancellate o inesistenti
  }

  // Ci sono ancora news da caricare?
  hasMore() {
    return hasNextPage(this.#ids.length, this.#nextIndex);
  }
}
