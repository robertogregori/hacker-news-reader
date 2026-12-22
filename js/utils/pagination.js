// Funzioni pure per la paginazione: ricevono dati, restituiscono un risultato,
// non modificano nulla all'esterno e non dipendono da rete o DOM.

// Quante news caricare a ogni pagina (all'avvio e a ogni "Load more").
export const PAGE_SIZE = 10;

// Restituisce il "pezzo" di lista che parte dall'indice start e contiene
// al massimo size elementi. Esempio: getPage([1..25], 20) → [21, 22, 23, 24, 25]
export function getPage(ids, start, size = PAGE_SIZE) {
  if (!Array.isArray(ids) || start < 0 || size <= 0) {
    return [];
  }
  // slice() non modifica l'array originale: ne crea uno nuovo.
  // Se start + size supera la lunghezza, slice si ferma alla fine dell'array.
  return ids.slice(start, start + size);
}

// Dice se ci sono altri elementi da caricare dopo l'indice nextIndex.
export function hasNextPage(totalItems, nextIndex) {
  return nextIndex < totalItems;
}
