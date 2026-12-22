<div align="center">

<img src="img/favicon.svg" alt="Logo" width="72" height="72">

# Hacker News Reader

Le ultime news dal mondo tech, sempre aggiornate, in un'interfaccia semplice e colorata.

### 🚀 [Prova l'applicazione online → hacker-news-reader.vercel.app](https://hacker-news-reader.vercel.app/)

![JavaScript](https://img.shields.io/badge/JavaScript-ES6+-F7DF1E?logo=javascript&logoColor=black)
![Vite](https://img.shields.io/badge/Vite-8-646CFF?logo=vite&logoColor=white)
![Vitest](https://img.shields.io/badge/Vitest-44%20test-6E9F18?logo=vitest&logoColor=white)
![Axios](https://img.shields.io/badge/Axios-1.x-5A29E4?logo=axios&logoColor=white)
![Vercel](https://img.shields.io/badge/Deploy-Vercel-000000?logo=vercel&logoColor=white)

</div>

![Screenshot dell'applicazione](img/screenshot.png)

## Indice

- [Il progetto](#il-progetto)
- [Funzionalità](#funzionalità)
- [Tecnologie](#tecnologie)
- [Avvio in locale](#avvio-in-locale)
- [Struttura del progetto](#struttura-del-progetto)
- [Architettura e design pattern](#architettura-e-design-pattern)
- [Test](#test)
- [Deploy](#deploy)
- [Note di sviluppo](#note-di-sviluppo)

## Il progetto

L'obiettivo è **democratizzare la diffusione delle informazioni nel settore tech**: l'applicazione mostra le ultime notizie pubblicate su [Hacker News](https://news.ycombinator.com/), utilizzandone le [API pubbliche](https://github.com/HackerNews/API).

Il recupero dei dati segue il flusso previsto dalla documentazione:

1. **Lista degli ID**: all'avvio l'app chiama [`/v0/newstories.json`](https://hacker-news.firebaseio.com/v0/newstories.json), che restituisce circa 500 ID delle ultime news.
2. **Dettaglio delle news**: per ognuno dei primi 10 ID chiama `/v0/item/{id}.json` per ottenere titolo, link e data di pubblicazione.
3. **Load more**: a ogni clic sul pulsante l'app prende i 10 ID successivi dalla lista già scaricata e ne recupera i dettagli.

Caricare solo 10 news alla volta evita di effettuare 500 richieste all'avvio e mantiene l'interfaccia veloce.

## Funzionalità

- Elenco delle ultime news con **titolo** (link cliccabile, si apre in una nuova scheda), **dominio** del sito e **data di pubblicazione** in italiano.
- Caricamento progressivo di 10 news per volta con il pulsante **Load more**.
- Richieste di dettaglio eseguite **in parallelo** per caricare ogni pagina più rapidamente.
- Stato di **caricamento**: il pulsante si disabilita per evitare doppi clic.
- Gestione degli **errori**: messaggio chiaro per l'utente e possibilità di riprovare senza perdere né saltare news.
- Il pulsante scompare automaticamente quando le news sono finite.
- Le news senza link esterno (per esempio "Ask HN") rimandano alla discussione su Hacker News; quelle cancellate vengono scartate.
- Layout **responsive**: griglia di card su desktop, colonna singola su smartphone.

## Tecnologie

| Tecnologia | Utilizzo |
| --- | --- |
| **JavaScript ES6+** | Moduli ES, classi con campi privati, `async/await`, `Promise.all`, destructuring, template literal |
| **[Vite](https://vite.dev/)** | Server di sviluppo e bundling per la produzione, con gestione nativa dei moduli ES |
| **[Vitest](https://vitest.dev/)** + **jsdom** | Test unitari e di integrazione, con il DOM simulato |
| **[Axios](https://axios-http.com/)** | Chiamate HTTP verso le API di Hacker News |
| **Intl.DateTimeFormat** | Formattazione delle date in italiano (API nativa del browser, nessuna libreria aggiuntiva) |
| **HTML5 + CSS3** | Variabili CSS, Grid, Flexbox, contatori CSS, media query |
| **Git + GitHub** | Versionamento del codice |
| **Vercel** | Hosting e deploy automatico a ogni push |

## Avvio in locale

**Requisiti:** [Node.js](https://nodejs.org/) 22 o superiore.

```bash
# 1. Clona il repository
git clone https://github.com/robertogregori/hacker-news-reader.git
cd hacker-news-reader

# 2. Installa le dipendenze
npm install

# 3. Avvia il server di sviluppo (http://localhost:5173)
npm run dev
```

### Script disponibili

| Comando | Descrizione |
| --- | --- |
| `npm run dev` | Avvia il server di sviluppo con ricaricamento automatico |
| `npm run build` | Crea la versione ottimizzata per la produzione nella cartella `dist/` |
| `npm run preview` | Serve in locale la build di produzione |
| `npm test` | Esegue tutti i test una volta |
| `npm run test:watch` | Esegue i test a ogni modifica dei file |

## Struttura del progetto

```
hacker-news-reader/
├── index.html                 # Struttura della pagina (punto di ingresso per Vite)
├── vite.config.js             # Configurazione di Vite e Vitest
├── package.json               # Dipendenze e script npm
├── css/
│   └── style.css              # Stili dell'applicazione
├── img/
│   ├── favicon.svg            # Logo e icona
│   └── screenshot.png         # Screenshot per il README
├── js/
│   ├── main.js                # Avvio: crea i moduli e li collega
│   ├── app.js                 # Controller: coordina service e view
│   ├── api/
│   │   └── hackerNewsApi.js   # Chiamate HTTP alle API (Axios)
│   ├── services/
│   │   └── newsService.js     # Logica dei dati e paginazione
│   ├── ui/
│   │   └── newsView.js        # Creazione e aggiornamento del DOM
│   └── utils/
│       ├── pagination.js      # Funzioni pure di paginazione
│       └── formatters.js      # Funzioni pure di formattazione dei dati
└── tests/                     # Test automatici con Vitest
```

## Architettura e design pattern

Il codice è organizzato in **livelli con responsabilità separate**. Il design pattern principale è il **Service Layer con Dependency Injection**.

```
                 main.js  (crea i moduli e li collega)
                    │
                 app.js   (controller)
               ┌────┴─────────────┐
               ▼                  ▼
       newsService.js        newsView.js
   (logica e paginazione)   (solo DOM)
               │
               ▼
      hackerNewsApi.js
     (solo HTTP con Axios)
```

**Il problema da risolvere:** senza separazione, il codice del pulsante "Load more" dovrebbe conoscere gli URL delle API, Axios, il flusso in due passaggi, la paginazione e la creazione dell'HTML. Il risultato sarebbe difficile da leggere, da modificare e soprattutto da testare, perché ogni test richiederebbe la rete e un browser.

**La soluzione:**

- **`hackerNewsApi.js`** (layer API) è l'unico modulo che sa come comunicare con Hacker News. Se cambiassero l'API o la libreria HTTP, si modificherebbe solo questo file.
- **`NewsService`** (service layer) contiene la logica dei dati: scarica la lista degli ID una sola volta, tiene traccia della paginazione, scarica i dettagli in parallelo e restituisce dati già puliti. Non conosce né il DOM né Axios.
- **`newsView.js`** (view) si occupa solo del DOM: riceve dati pronti e li mostra.
- **`app.js`** (controller) è l'unico punto che conosce sia il service sia la view e li fa collaborare.

**Dependency Injection:** ogni modulo riceve le proprie dipendenze dall'esterno invece di crearle al proprio interno:

```js
// main.js
const api = createHackerNewsApi();      // API reale con Axios
const service = new NewsService(api);   // l'API viene "iniettata" nel service
```

Nei test, al posto dell'API reale si inietta un'API finta (mock) che restituisce dati preparati. In questo modo tutta la logica viene verificata **senza connessione a internet**, in modo veloce e sempre ripetibile. Allo stesso modo la view riceve gli elementi HTML come parametri, quindi può essere testata con elementi creati da jsdom.

## Test

Il progetto contiene **44 test automatici** scritti con Vitest, organizzati per modulo:

| File | Tipo | Cosa verifica |
| --- | --- | --- |
| `pagination.test.js` | Unit | Suddivisione in pagine da 10, fine della lista, input non validi |
| `formatters.test.js` | Unit | Conversione delle date (secondi Unix → data italiana), estrazione del dominio, news senza link o cancellate |
| `hackerNewsApi.test.js` | Unit | Endpoint chiamati, risposte non valide, propagazione degli errori (client HTTP mockato) |
| `newsService.test.js` | Unit | Paginazione, chiamate in parallelo con ordine mantenuto, scarto delle news non valide, nuovo tentativo dopo un errore |
| `newsView.test.js` | Unit (DOM) | Creazione delle card, protezione da XSS, stati del pulsante, messaggi |
| `app.test.js` | Integrazione | Flusso completo: avvio → 10 news → Load more → fine lista; errore → nuovo tentativo |

```bash
npm test
```

## Deploy

L'applicazione è pubblicata su **Vercel**, collegato a questo repository GitHub. A ogni `git push` sul ramo `main`, Vercel esegue automaticamente `npm install` e `npm run build` e pubblica la cartella `dist/`.

👉 **[hacker-news-reader.vercel.app](https://hacker-news-reader.vercel.app/)**

## Note di sviluppo

- **Prestazioni:** le 10 richieste di dettaglio partono insieme grazie a `Promise.all`, invece che una dopo l'altra. Il tempo di caricamento di una pagina è quindi simile a quello di una singola richiesta.
- **Robustezza:** l'indice della paginazione avanza solo dopo che tutte le richieste sono andate a buon fine. In caso di errore, il nuovo tentativo ricarica esattamente le stesse news.
- **Sicurezza:** i testi provenienti dall'API vengono inseriti con `textContent` e non con `innerHTML`, per prevenire attacchi XSS. I link esterni usano `rel="noopener noreferrer"`.
- **Date:** Hacker News fornisce timestamp Unix in secondi, mentre JavaScript lavora in millisecondi; la conversione (`× 1000`) e la formattazione sono isolate in `formatters.js` e coperte da test.
- **Accessibilità:** i messaggi di stato usano `aria-live` per essere annunciati dagli screen reader, e gli elementi interattivi hanno uno stile di focus visibile.

## Autore

**Roberto Gregori**, progetto realizzato per il modulo *JavaScript Advanced* del master.

GitHub: [@robertogregori](https://github.com/robertogregori)
