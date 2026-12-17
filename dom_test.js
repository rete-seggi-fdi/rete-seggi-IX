const { JSDOM } = require('jsdom'); const fs = require('fs'); const assert = require('assert');
const dir = process.argv[2] || require('path').join(__dirname, '..'); // uso: npm i jsdom@24 && node tests/dom_test.js
const html = fs.readFileSync(dir + '/index.html', 'utf8').replace(/<script[^>]*src=[^>]*><\/script>/g, '');
const dom = new JSDOM(html, { url: 'https://test.example/', runScripts: 'outside-only', pretendToBeVisual: true });
const w = dom.window; const vm = require('vm'); const ctx = dom.getInternalVMContext(); w.eval = (c) => vm.runInContext(c, ctx);
w.fetch = () => Promise.reject(new Error('offline'));
Object.defineProperty(w.navigator, 'onLine', { value: true, configurable: true });
w.eval(fs.readFileSync(dir + '/config.js', 'utf8'));
w.eval(fs.readFileSync(dir + '/app.js', 'utf8'));
w.eval(`
 sindaci = () => ['A','B']; presidentiMunicipioAttuale = () => ['P1'];
 listeCapitolina = () => ['L1']; listeMunicipioAttuale = () => ['M1'];
 candidatiCapitolina = () => ['C1']; candidatiMunicipioAttuale = () => ['D1'];
 STATE.profile = { municipio:'09', sezione:'0595', nome:'T', telefono:'3331234567', elettori:1000 };
 renderScrutinioListeECandidati();
`);
const $ = (id) => w.document.getElementById(id);
$('si_0').value = '120'; $('si_1').value = '30'; $('pr_0').value = '80'; $('lc_0').value = '55'; $('scVotanti').value = '200'; $('scElettori').value = '1000';
w.eval('salvaBozzaScrutinio(true, "bozza")');
w.eval('resetCampiScrutinio()');
assert.strictEqual($('si_0').value, '0', 'reset azzera');
w.eval('caricaBozzaScrutinio()');
assert.strictEqual($('si_0').value, '120'); assert.strictEqual($('si_1').value, '30');
assert.strictEqual($('pr_0').value, '80'); assert.strictEqual($('lc_0').value, '55'); assert.strictEqual($('scVotanti').value, '200');
// aggiornamento configurazione a metà compilazione
$('si_0').value = '7'; $('pr_0').value = '9';
w.eval('applicaConfigAggiornataAllaUI()');
assert.strictEqual($('si_0').value, '7', 'i valori digitati non devono azzerarsi'); assert.strictEqual($('pr_0').value, '9');
// config con un candidato in più: quelli esistenti restano, il nuovo parte da 0
w.eval("sindaci = () => ['A','B','C']; renderScrutinioListeECandidati()");
assert.strictEqual($('si_0').value, '7'); assert.strictEqual($('si_2').value, '0');
// vecchia bozza (senza sindaci/presidenti): non deve sovrascrivere
w.eval(`const k = chiaveBozza(); const d = estraiDocumentoBozza(loadJSON(k, null)); delete d.payload.sindaci; delete d.payload.presidenti; saveJSON(k, d);`);
$('si_0').value = '44';
w.eval('caricaBozzaScrutinio()');
assert.strictEqual($('si_0').value, '0', 'campi ricreati a 0 dal reset, non da bozza mancante');
// timer: dopo login (STATE.profile impostato) la sincronizzazione automatica si arma e si ferma
w.eval('avviaSincronizzazioneAutomatica()'); assert.ok(w.eval('codaTimer') !== null);
w.eval('fermaSincronizzazioneAutomatica()'); assert.strictEqual(w.eval('codaTimer'), null);
// quarantena: UI
w.eval(`saveJSON(LS.QUARANTENA, [{tipo:'affluenza', messoDaParteIl:'x', invio:{payload:{totale:5}}}]); renderTabellaInvii();`);
assert.strictEqual($('quarantenaBox').hidden, false);
w.eval('removeJSON(LS.QUARANTENA); renderQuarantena()'); assert.strictEqual($('quarantenaBox').hidden, true);

// elettori di riferimento: se il rappresentante non li ha indicati, si usa la stima del referendum 2026
w.fetch = async (u) => String(u).includes('elettori-ix.json') ? { ok: true, json: async () => ({ sezioni: { '1667': 691 }, stimate: [1667] }) } : Promise.reject(new Error('offline'));
w.eval("STATE.seggi=[{id:'09-1667',municipio:'09',sezione:'1667',addr:'X',cap:'00128',elettori:null}]; STATE.profile={municipio:'09',sezione:'1667',nome:'T',telefono:'3331234567',elettori:null};");
w.eval('renderElettoriBanner()'); assert.strictEqual($('elettoriValore').textContent, 'non indicati');
w.eval('caricaElettoriRiferimento()').then ? null : null;
(async()=>{ w.eval("STATE.seggi=[{id:'09-1667',municipio:'09',sezione:'1667',addr:'X',cap:'00128',elettori:null}]; STATE.profile={municipio:'09',sezione:'1667',nome:'T',telefono:'3331234567',elettori:null};");
await w.eval('caricaElettoriRiferimento()');
assert.strictEqual($('elettoriValore').textContent, '691 (stima)', 'stima mostrata e marcata');
assert.strictEqual(w.eval('STATE.profile.elettori'), 691);
$('inputModificaElettori').value='700'; w.eval('salvaElettoriDaModal()');
assert.strictEqual($('elettoriValore').textContent, '700', 'il valore inserito a mano sostituisce la stima');
w.eval('applicaElettoriRiferimento_()'); assert.strictEqual(w.eval('STATE.profile.elettori'), 700, 'la stima non sovrascrive un valore indicato');
console.log('DOM test OK'); process.exit(0);})();
