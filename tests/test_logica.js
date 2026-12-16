// Esegui con: node tests/test_logica.js  — prova la logica della coda e il controllo orari estraendo il codice reale da app.js
const fs = require('fs');
const assert = require('assert');
const src = fs.readFileSync(__dirname + '/../app.js', 'utf8');
const estrai = (da, a) => src.slice(src.indexOf(da), src.indexOf(a));
const store = {};
const loadJSON = (k, f) => (store[k] ? JSON.parse(store[k]) : f);
const saveJSON = (k, v) => { store[k] = JSON.stringify(v); return true; };
const STATE = { profile: { municipio: '09', sezione: '0595' } };
const LS = { QUEUE_AFF: 'q' };
const orariAffluenza = () => [{ giorno: 'D', orario: '12:00' }, { giorno: 'D', orario: '19:00' }, { giorno: 'L', orario: '12:00' }];
const idsSostituiti = () => new Set();
eval(estrai('function salvaItemInCoda_', 'async function provaSvuotaCode') + estrai('function controlloCoerenzaOrari_', 'function totaleAffluenzaCorrente') + ';globalThis.salva=salvaItemInCoda_;globalThis.coer=controlloCoerenzaOrari_;');

// 1) un invio accodato durante la sincronizzazione non va perso
saveJSON('q', [{ idInvio: 'a', payload: { x: 1 }, status: 'pending' }]);
const item = loadJSON('q', [])[0]; const firma = JSON.stringify(item.payload);
const c = loadJSON('q', []); c.push({ idInvio: 'b', payload: { x: 2 }, status: 'pending' }); saveJSON('q', c);
item.status = 'synced'; salva('q', item, firma);
assert.deepStrictEqual(loadJSON('q', []).map((i) => i.idInvio + ':' + i.status), ['a:synced', 'b:pending']);
// 2) modifica dell'utente durante l'invio: non viene sovrascritta
const c2 = loadJSON('q', []); c2[1].payload = { x: 9 }; saveJSON('q', c2);
assert.strictEqual(salva('q', { idInvio: 'b', payload: { x: 2 }, status: 'synced' }, JSON.stringify({ x: 2 })), false);
assert.deepStrictEqual(loadJSON('q', [])[1].payload, { x: 9 });
// 3) coerenza tra orari
saveJSON('q', [{ idInvio: 'm', payload: { municipio: '09', sezione: '0595', giorno: 'D', orario: '12:00', totale: 100 } },
               { idInvio: 'n', payload: { municipio: '09', sezione: '0595', giorno: 'L', orario: '12:00', totale: 300 } }]);
assert.ok(coer(80, 'D', '19:00', null), 'calo rispetto alle 12:00');
assert.ok(coer(350, 'D', '19:00', null), 'oltre il valore del lunedì');
assert.strictEqual(coer(200, 'D', '19:00', null), '');
assert.strictEqual(coer(150, 'D', '12:00', 'm'), '', 'correzione dello stesso orario');
console.log('Tutti i test superati');

// ---- 14.2.0: quarantena, esito incerto, revisione dati ----
{
  const store2 = {};
  const load = (k, f) => (store2[k] ? JSON.parse(store2[k]) : f);
  const save = (k, v) => { store2[k] = JSON.stringify(v); return true; };
  const remove = (k) => { delete store2[k]; };
  const QUEUE_STATUS = { LOCAL: 'pending', SENDING: 'syncing', CONFIRMED: 'synced', ACTION_REQUIRED: 'error' };
  const LS2 = { QUEUE_AFF: 'qa', QUEUE_SCR: 'qs', QUARANTENA: 'qq', DATA_REVISION: 'rev' };
  const toasts = [];
  const mk = new Function('loadJSON', 'saveJSON', 'removeJSON', 'QUEUE_STATUS', 'LS', 'showToast', 'setTimeout', 'sincronizzazioneInCorso',
    estrai('function pulisciDatiOperativiLocali', 'function showToast').replace(/^[\s\S]*?(?=function pulisciDatiOperativiLocali)/, '') +
    ';return {pulisci: pulisciDatiOperativiLocali, revisione: gestisciRevisioneDati, incerto: typeof invioEsitoIncerto_ === "function" ? invioEsitoIncerto_ : null};');
  // estrazione robusta: pulisci + gestisciRevisione stanno prima di showToast
  const srcFns = src.slice(src.indexOf('function pulisciDatiOperativiLocali') - 400, src.indexOf('function pulisciDatiOperativiLocali'));
  const blocco = src.slice(src.indexOf('function pulisciDatiOperativiLocali'), src.indexOf('function migraStorageSicurezza')) +
                 src.slice(src.indexOf('function gestisciRevisioneDati'), src.indexOf('let toastTimer'));
  const f2 = new Function('loadJSON', 'saveJSON', 'removeJSON', 'QUEUE_STATUS', 'LS', 'showToast', 'setTimeout',
    blocco + ';return {pulisci: pulisciDatiOperativiLocali, revisione: gestisciRevisioneDati};')(load, save, remove, QUEUE_STATUS, LS2, (m) => toasts.push(m), (fn) => fn());
  save(LS2.QUEUE_AFF, [{ idInvio: 'ok', status: 'synced' }, { idInvio: 'attesa', status: 'pending' }]);
  save(LS2.QUEUE_SCR, [{ idInvio: 'scr', status: 'error' }]);
  save(LS2.DATA_REVISION, 'r1');
  assert.strictEqual(f2.revisione('r2'), true);
  const q = load(LS2.QUARANTENA, []);
  assert.deepStrictEqual(q.map((x) => x.invio.idInvio).sort(), ['attesa', 'scr'], 'gli invii non confermati devono essere conservati');
  assert.strictEqual(load(LS2.QUEUE_AFF, []).length, 0, 'la coda attiva viene azzerata (solo ora che gli invii sono al sicuro)');
  assert.ok(/conservat/.test(toasts[0]));
  // spazio esaurito: nessuna cancellazione
  save(LS2.QUEUE_AFF, [{ idInvio: 'x', status: 'pending' }]);
  const saveKO = (k, v) => (k === LS2.QUARANTENA ? false : save(k, v));
  const f3 = new Function('loadJSON', 'saveJSON', 'removeJSON', 'QUEUE_STATUS', 'LS', 'showToast', 'setTimeout',
    blocco + ';return {pulisci: pulisciDatiOperativiLocali};')(load, saveKO, remove, QUEUE_STATUS, LS2, () => {}, (fn) => fn());
  assert.strictEqual(f3.pulisci(), -1);
  assert.strictEqual(load(LS2.QUEUE_AFF, []).length, 1, 'senza spazio per la quarantena la coda non va toccata');

  // esito incerto
  let sincronizzazioneInCorso = false;
  const inc = new Function('QUEUE_STATUS', 'sincronizzazioneInCorso', estrai('function invioEsitoIncerto_', 'async function riconciliaInvioIncerto_') + ';return invioEsitoIncerto_;')(QUEUE_STATUS, false);
  assert.strictEqual(inc({ status: 'pending', esitoIncerto: true }), true);
  assert.strictEqual(inc({ status: 'pending', esitoIncerto: false }), false);
  assert.strictEqual(inc({ status: 'synced', esitoIncerto: true }), false);
  assert.strictEqual(inc({ status: 'syncing' }), true, 'app chiusa durante un invio');
}
console.log('Test 14.2.0 superati');
