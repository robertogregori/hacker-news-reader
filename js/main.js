// Punto di ingresso dell'applicazione (caricato da index.html).
// Qui si creano i "pezzi" e si collegano tra loro: è l'unico file
// che decide quali implementazioni concrete usare (composition root).
import { createHackerNewsApi } from './api/hackerNewsApi.js';
import { NewsService } from './services/newsService.js';
import { createNewsView } from './ui/newsView.js';
import { createApp } from './app.js';

const api = createHackerNewsApi();      // HTTP reale con Axios
const service = new NewsService(api);   // l'API viene iniettata nel service

const view = createNewsView({
  list: document.querySelector('#news-list'),
  loadMoreButton: document.querySelector('#load-more'),
  message: document.querySelector('#message'),
});

createApp({ service, view }).start();
