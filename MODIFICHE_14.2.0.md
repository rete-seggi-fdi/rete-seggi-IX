# 14.2.0 — Reliability release (nessuna perdita di dati, nessuna duplicazione, continuità offline)

## Frontend (app.js, index.html, config.js, service-worker.js, build-info.json, manifest.json)
1. **Invii non confermati mai cancellati.** Se il coordinamento azzera i dati di prova, gli invii NON ricevuti vengono messi in "quarantena" (isolati, mai inviati in automatico) e mostrati in "Stato invii" con "Copia dati" / "Elimina". Se manca lo spazio per metterli al sicuro, non si cancella nulla. Le bozze non vengono più toccate.
2. **Esito incerto.** Se la rete cade durante un invio, l'invio è "a esito incerto". Prima di poterlo modificare l'app chiede al server cosa ha ricevuto: se c'è, diventa "ricevuto" e si può solo correggere (tracciato); se non c'è, si può modificare con lo stesso ID. Senza connessione/accesso la modifica è bloccata con un messaggio chiaro. Questo evita che un "duplicato" confermi dati vecchi al posto di quelli modificati.
3. **Sincronizzazione automatica dopo il login** (prima partiva solo se l'app si apriva già con sessione valida): timer ogni 45 s, controllo immediato al ritorno dal background / riapertura, ferma al logout.
4. **Bozze scrutinio complete:** salvano e ripristinano anche i voti ai sindaci e ai presidenti (prima tornavano a 0). Un aggiornamento della configurazione non azzera più i valori già digitati.
(Dalla 14.1.11: coda offline senza perdite, riapertura offline, controllo orari affluenza, timeout service worker, 1294 rimossa.)

## Control Center 14.1.8
- Leaflet 1.9.4 incluso nel repository (`vendor/leaflet`, hash verificato come quello del CDN); CSP senza unpkg. Restano esterne solo le tessere OpenStreetMap.

## Test
- `node tests/test_logica.js` (logica coda, quarantena, esito incerto, orari)
- `npm i jsdom@24 && node tests/dom_test.js` (bozze e rigenerazione campi sul vero app.js/index.html). Verificato: il test fallisce sul codice 14.1.11 e passa sul 14.2.0.

## Da pubblicare
app.js, index.html, config.js, service-worker.js, build-info.json, manifest.json, control-center.js, control-center.html, cartella vendor/ (nuova).
Il backend non cambia.

## Backend (aggiunto dopo la ricezione del Code.gs di produzione)
`Code.gs` = produzione 14.1.10 + patch 14.1.11 sul campo `livello` (vedi `backend/MODIFICHE_Code_14.1.11.diff`, 21 righe). Test: `node tests/test_backend.js Code.gs`. Rimosso `Backup.gs` aggiuntivo: la produzione ha già il suo sistema di backup.
