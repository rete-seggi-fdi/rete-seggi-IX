# Backend: stato dopo l'analisi del Code.gs di produzione 14.1.10

## Già nel Code.gs di questo pacchetto (14.1.11-livello-hardening)
- Il campo `livello` di liste e preferenze viene scritto sul foglio solo come "Comune" o "Municipio" (prima un testo che contenesse "comun" poteva iniziare con "=" ed essere eseguito come formula nel foglio centrale).
- Il controllo "somma liste ≤ schede valide" riconosce anche "comunale/capitolina" (prima poteva essere aggirato).
- I duplicati si confrontano normalizzati ("Lista-A" = "lista a").

## Già presenti in produzione (non serve fare nulla)
- Valore "Attivo" interpretato in un solo modo (`valoreAttivo_`).
- Sistema di backup/snapshot su Drive con trigger (Control Center), quindi NON serve un backup aggiuntivo.
- Rifiuto degli ID SIM-.

## Ancora da decidere / verificare sul codice di produzione (non modificato)
1. Regola "schede = votanti" (riga ~2707): se un elettore può rifiutare una scheda, cambiare in "non superiore ai votanti" **e insieme** cambiare `validaScrutinio` in app.js.
2. Rate limit del login: verificare che anche i tentativi con credenziale giusta dopo molti errori siano limitati (non riesaminato in dettaglio).
3. Elettori: oggi derivano dall'invio del telefono (`recuperaElettoriSezione_`); meglio una colonna "Elettori" per sezione nel foglio.
4. Controllo di coerenza tra orari anche lato server (l'app lo fa già).
5. Correzione tra colleghi della stessa sezione.
6. Account individuali + 2FA per il Control Center.
