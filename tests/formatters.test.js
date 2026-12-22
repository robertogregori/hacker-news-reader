import { describe, it, expect } from 'vitest';
import { formatDate, getDomain, normalizeStory, HN_ITEM_URL } from '../js/utils/formatters.js';

// Fuso orario fisso: così i test danno lo stesso risultato su qualsiasi computer.
const UTC = { timeZone: 'UTC' };

// 1627000000 secondi = 23 luglio 2021, 00:26:40 UTC
const TIMESTAMP = 1627000000;

describe('formatDate', () => {
  it('converte i secondi Unix in una data leggibile in italiano', () => {
    const result = formatDate(TIMESTAMP, UTC);
    expect(result).toContain('23');
    expect(result).toContain('lug');
    expect(result).toContain('2021');
    expect(result).toContain('00:26');
  });

  it('supporta altre lingue', () => {
    const result = formatDate(TIMESTAMP, { locale: 'en-US', timeZone: 'UTC' });
    expect(result).toContain('Jul');
  });

  it('restituisce un messaggio se la data manca o non è valida', () => {
    expect(formatDate(undefined)).toBe('Data non disponibile');
    expect(formatDate('abc')).toBe('Data non disponibile');
  });
});

describe('getDomain', () => {
  it('estrae il dominio e rimuove "www."', () => {
    expect(getDomain('https://www.github.com/utente/repo')).toBe('github.com');
    expect(getDomain('https://news.ycombinator.com/item?id=1')).toBe('news.ycombinator.com');
  });

  it('restituisce una stringa vuota se l\'indirizzo non è valido', () => {
    expect(getDomain('non è un url')).toBe('');
    expect(getDomain(undefined)).toBe('');
  });
});

describe('normalizeStory', () => {
  const item = {
    id: 27933223,
    title: 'Titolo della news',
    url: 'https://example.com/articolo',
    time: TIMESTAMP,
    by: 'autore',
    score: 42,
    type: 'story',
  };

  it('tiene solo i campi utili alla UI, con la data già formattata', () => {
    expect(normalizeStory(item, UTC)).toEqual({
      id: 27933223,
      title: 'Titolo della news',
      url: 'https://example.com/articolo',
      domain: 'example.com',
      date: formatDate(TIMESTAMP, UTC),
    });
  });

  it('usa il link alla pagina di Hacker News se la news non ha un url', () => {
    const { url, ...askHn } = item;
    expect(normalizeStory(askHn).url).toBe(`${HN_ITEM_URL}27933223`);
  });

  it('usa un titolo di riserva se il titolo manca', () => {
    expect(normalizeStory({ ...item, title: '' }).title).toBe('(senza titolo)');
  });

  it('restituisce null per elementi inesistenti, cancellati o morti', () => {
    expect(normalizeStory(null)).toBeNull();
    expect(normalizeStory({ ...item, deleted: true })).toBeNull();
    expect(normalizeStory({ ...item, dead: true })).toBeNull();
  });
});
