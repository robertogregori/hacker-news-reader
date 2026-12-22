// Funzioni pure che trasformano i dati grezzi dell'API
// nel formato che serve all'interfaccia.

// Pagina di discussione di una news su Hacker News (usata quando la news non ha un link esterno).
export const HN_ITEM_URL = 'https://news.ycombinator.com/item?id=';

// Converte un timestamp Unix (in SECONDI, come lo fornisce Hacker News)
// in una data leggibile, per esempio "23 lug 2021, 02:26".
// Il secondo parametro è un oggetto con valori predefiniti (destructuring):
// nei test si passa timeZone: 'UTC' per avere un risultato sempre uguale.
export function formatDate(unixSeconds, { locale = 'it-IT', timeZone } = {}) {
  if (!Number.isFinite(unixSeconds)) {
    return 'Data non disponibile';
  }
  // JavaScript lavora in millisecondi, quindi moltiplico per 1000.
  const date = new Date(unixSeconds * 1000);

  return new Intl.DateTimeFormat(locale, {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    timeZone,
  }).format(date);
}

// Estrae il dominio da un indirizzo, per esempio "https://www.github.com/x" → "github.com".
// Se l'indirizzo non è valido, new URL() lancia un errore: lo intercetto e restituisco ''.
export function getDomain(url) {
  try {
    return new URL(url).hostname.replace(/^www\./, '');
  } catch {
    return '';
  }
}

// Trasforma un item dell'API in un oggetto "pulito" con solo i campi che servono alla UI.
// Restituisce null per gli elementi da non mostrare (inesistenti, cancellati o "morti").
export function normalizeStory(item, options) {
  if (!item || item.deleted || item.dead) {
    return null;
  }

  // Le news "Ask HN" non hanno un url: in quel caso rimando alla pagina su Hacker News.
  const url = item.url || `${HN_ITEM_URL}${item.id}`;

  return {
    id: item.id,
    title: item.title || '(senza titolo)',
    url,
    domain: getDomain(url),
    date: formatDate(item.time, options),
  };
}
