// Controller: coordina service (dati) e view (interfaccia).
// È l'unico punto che conosce entrambi; service e view non si conoscono tra loro.

export const LOADING_MESSAGE = 'Caricamento delle news…';
export const ERROR_MESSAGE = 'Impossibile caricare le news. Controlla la connessione e riprova.';

export function createApp({ service, view }) {
  // Carica la pagina successiva di news e aggiorna l'interfaccia.
  async function loadNews() {
    view.setLoading(true);
    view.showMessage(LOADING_MESSAGE);

    try {
      const stories = await service.loadNextPage();
      view.clearMessage();
      view.renderStories(stories);
      view.toggleLoadMore(service.hasMore()); // a fine lista il pulsante sparisce
    } catch (error) {
      console.error(error); // dettaglio tecnico per lo sviluppatore (console)
      view.showMessage(ERROR_MESSAGE, 'error'); // messaggio comprensibile per l'utente
      view.toggleLoadMore(true); // il pulsante resta visibile per riprovare
    } finally {
      // finally viene eseguito sia in caso di successo sia di errore.
      view.setLoading(false);
    }
  }

  // Avvio: collega il pulsante e carica subito le prime 10 news.
  function start() {
    view.onLoadMore(loadNews);
    return loadNews();
  }

  return { start, loadNews };
}
