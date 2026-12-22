import { describe, it, expect } from 'vitest';
import { getPage, hasNextPage, PAGE_SIZE } from '../js/utils/pagination.js';

// Lista di prova: [1, 2, 3, ..., 25]
const ids = Array.from({ length: 25 }, (_, i) => i + 1);

describe('getPage', () => {
  it('usa una pagina da 10 elementi come valore predefinito', () => {
    expect(PAGE_SIZE).toBe(10);
    expect(getPage(ids, 0)).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);
  });

  it('restituisce la pagina successiva partendo dall\'indice indicato', () => {
    expect(getPage(ids, 10)).toEqual([11, 12, 13, 14, 15, 16, 17, 18, 19, 20]);
  });

  it('restituisce meno elementi se la lista sta per finire', () => {
    expect(getPage(ids, 20)).toEqual([21, 22, 23, 24, 25]);
  });

  it('restituisce una lista vuota se la lista è finita', () => {
    expect(getPage(ids, 25)).toEqual([]);
  });

  it('non modifica la lista originale', () => {
    getPage(ids, 0);
    expect(ids).toHaveLength(25);
  });

  it('gestisce input non validi restituendo una lista vuota', () => {
    expect(getPage(null, 0)).toEqual([]);
    expect(getPage(ids, -1)).toEqual([]);
    expect(getPage(ids, 0, 0)).toEqual([]);
  });
});

describe('hasNextPage', () => {
  it('è vero se ci sono ancora elementi da caricare', () => {
    expect(hasNextPage(25, 10)).toBe(true);
    expect(hasNextPage(25, 20)).toBe(true);
  });

  it('è falso quando tutti gli elementi sono stati caricati', () => {
    expect(hasNextPage(25, 25)).toBe(false);
    expect(hasNextPage(0, 0)).toBe(false);
  });
});
