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

## Control Center 14.1.9
- Dettaglio sezione: le "Vie assegnate" erano vuote (anagrafica `sezioni-ix-control.json` senza vie). Ora sono ricavate da `data/municipio-09.json` (nomi delle vie per sezione). Cache dell'anagrafica rinnovata (?v=1420).

## 14.2.1 / Control Center 14.1.11 — Elettori di riferimento
- Nuovo `data/elettori-ix.json`: elettori per sezione (171 su 174; mancano 2579, 2584, 2585), ricavati da votanti e % di affluenza per sezione del referendum 22-23/03/2026 (fonte: Ministero dell'Interno/Eligendo, tramite il progetto gabrielepinto/referendum2026_mappepersezione). È una STIMA provvisoria: sostituire con il dato ufficiale dell'Ufficio Elettorale appena disponibile (stesso formato).
- App: se il rappresentante non ha indicato gli elettori, usa la stima (mostrata come "NNN (stima)"); l'inserimento manuale la sostituisce sempre. L'affluenza % viene così calcolata dal backend.
- Control Center: se manca la percentuale, la calcola con la stima e lo segnala.

## 14.2.2 / Control Center 14.1.12
- Anagrafica allineata all'elenco ufficiale del Comune (CSV "Sezioni elettorali Municipio IX marzo 2026"): 176 sezioni. Aggiunte 1294 (Via Pincherle 140, plesso P39 senza coordinate: da geocodificare) e 1415 (Largo Bignotti 3, senza elenco vie); la 2579 diventa 2582. Rimosse 1415 e 2582 da municipio-12.json.
- Mappa e dettaglio sezione: nuovi "dati storici" per sezione (Sì/No, bianche, nulle, affluenza lunedì ore 15 del referendum 2026; CDX e CSX+M5S Politiche 2022) da `data/storico-ix.json`. Dati non in tempo reale.
- Elettori: 173 sezioni su 176 stimate (mancano 2582, 2584, 2585). La colonna "Elettori iscritti" del CSV ufficiale è vuota.
- Test: `tests/storico_test.js`.

### Iscritti (14.2.2)
- `data/elettori-ix.json` aggiornato dall'elenco ufficiale con iscritti (173 sezioni, 142.275 elettori): 126 sezioni "trascrizione pubblica di dati Eligendo" (esatti), 47 "ricostruiti da votanti e affluenza" (campo `stimate`). L'app e il Control Center mostrano "(stima)" solo per queste 47. Le sezioni ospedaliere 2582, 2584, 2585 non hanno iscritti indicati.

### 14.2.3
- Corretto: aggiungendo un nuovo seggio da "Aggiungi un nuovo seggio" l'app chiedeva di nuovo nome e telefono (campi nascosti e vuoti). Ora usa i dati già salvati. Test: `tests/aggiungi_seggio_test.js`.

## Control Center 14.3.0 + Backend 14.3.0-preferenze
- Nuova grafica: barra di navigazione in alto, tema scuro (predefinito) e chiaro con pulsante, schede arrotondate.
- Nuova vista **Preferenze**: sceglie un candidato e mostra, per ogni seggio o sezione, la posizione ("2° / 12"), i voti di distacco dal primo, i primi 3 e il candidato scelto. Ordine "Più forte / Meno forte", voto Comune o Municipio. Totale Municipio IX in cima.
- Backend: nuovo campo `preferenzeCandidati` nella risposta dei risultati del Control Center (sola lettura, solo invii attivi). Vedi `backend/MODIFICHE_Code_14.3.0.diff`. Senza l'aggiornamento del backend la vista resta vuota ("in attesa dei dati"); il resto funziona.

### 14.2.4 — sezioni solo da assegnazione
- Nuova impostazione `allowManualSectionSelection` in `config.js` (predefinita `false`). In produzione il rappresentante non può più aggiungere o scegliere sezioni a mano: vede solo quelle assegnate nel foglio Rappresentanti (Rete Seggi). Se il codice non ha sezioni, l'app mostra "Nessuna sezione assegnata" con il pulsante Esci. Nascosti il form di scelta, la ricerca per via, "Rimuovi" e il pulsante di gestione seggi.
- Per le prove in locale: impostare `allowManualSectionSelection: true`.
- Test: `tests/aggiungi_seggio_test.js` aggiornato.

### 14.2.5 + Backend 14.3.1
- **Scarto schede**: un piccolo scarto (fino a 5) tra totale schede e votanti non blocca più l'invio. L'app lo mostra come avviso, il riepilogo lo evidenzia, e l'invio parte con `scartoSchedeConfermato`. Il backend lo accetta solo con quel flag e scarto ≤ 5, e antepone alle note `[SCARTO SCHEDE DA VERIFICARE: …]` così il coordinamento lo vede. Oltre 5 resta bloccato. Test: `tests/test_scarto_schede.js`, `tests/scarto_frontend_test.js`.
- **Elettori anomali**: se gli elettori inseriti differiscono di oltre il 20% dall'elenco ufficiale, l'app avvisa (nello scrutinio) o chiede conferma (nella modifica elettori). Non blocca.
- Docs: `docs/BACKUP_E_AMBIENTE_DI_PROVA.md`.
- Non fatti, di proposito: account personali + 2FA per il Control Center e controllo server-side degli orari (modifiche delicate al backend di produzione, da fare con un ambiente di prova); avvisi automatici per orario (dipendono dagli orari configurati).
