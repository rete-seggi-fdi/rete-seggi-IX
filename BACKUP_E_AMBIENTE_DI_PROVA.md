# Backup automatici e ambiente di prova

## 1. Verificare che i backup siano attivi (da fare prima del giorno del voto)
Il backend ha già un sistema di snapshot del foglio (cartella di backup su Drive).
1. Nel foglio **Rete Seggi** apri il menu **🗳️ Rete Seggi** e usa la voce per creare uno snapshot manuale. Controlla su Drive che compaia il file nella cartella di backup.
2. In Apps Script apri **Attivatori** (icona orologio): deve esserci un attivatore legato allo snapshot automatico. Se manca, dal menu del foglio usa la voce per attivare lo snapshot automatico (funzione `attivaSnapshotAutomatico`).
3. Il giorno prima: snapshot manuale, e conserva una copia del foglio.

## 2. Ambiente di prova separato (consigliato)
Per non mischiare mai dati di prova e dati reali:
1. Nel tuo Drive fai **File → Crea una copia** del foglio Rete Seggi e chiamala "Rete Seggi PROVA".
2. Dal foglio PROVA apri **Estensioni → Apps Script**: contiene già una copia del codice. Imposta le proprietà script come per la produzione (password Control Center, chiave codici) **diverse** da quelle reali.
3. Distribuisci come app web (Esegui come: Me, Accesso: Chiunque). Prendi il nuovo indirizzo.
4. Su GitHub crea un secondo repository (o una cartella di Pages) con una copia dell'app, e in `config.js` cambia `backendUrl` con l'indirizzo PROVA e `environment` con `'test'`. Per le prove puoi anche mettere `allowManualSectionSelection: true`.
5. Nel foglio PROVA inserisci rappresentanti finti (codici e telefoni inventati) assegnati a sezioni vere.

Regola: i rappresentanti reali ricevono solo il link di produzione; il link PROVA resta tuo e dei coordinatori.
