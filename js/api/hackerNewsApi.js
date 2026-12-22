import axios from 'axios';

// Layer API: l'unico file dell'app che sa COME si parla con Hacker News
// (indirizzi, endpoint, libreria HTTP). Il resto dell'app usa solo
// le due funzioni restituite da createHackerNewsApi().

export const BASE_URL = 'https://hacker-news.firebaseio.com/v0';

// Crea un client Axios già configurato: tutte le richieste partiranno da BASE_URL
// e verranno interrotte se il server non risponde entro 10 secondi.
export function createHttpClient() {
  return axios.create({
    baseURL: BASE_URL,
    timeout: 10000,
  });
}

// Factory function: restituisce un oggetto con i metodi dell'API.
// Il client HTTP viene "iniettato" come parametro (dependency injection):
// nell'app si usa quello vero di Axios, nei test se ne passa uno finto.
export function createHackerNewsApi(httpClient = createHttpClient()) {
  // Prima chiamata: la lista (~500) degli ID delle ultime news.
  async function getNewStoryIds() {
    const response = await httpClient.get('/newstories.json');
    // Controllo difensivo: se la risposta non è un array, restituisco una lista vuota.
    return Array.isArray(response.data) ? response.data : [];
  }

  // Seconda chiamata: i dettagli di una singola news.
  // L'API può restituire null se l'elemento non esiste.
  async function getItem(id) {
    const response = await httpClient.get(`/item/${id}.json`);
    return response.data ?? null;
  }

  // Gli errori di rete NON vengono gestiti qui: vengono propagati
  // a chi chiama, che deciderà come mostrarli all'utente.
  return { getNewStoryIds, getItem };
}
