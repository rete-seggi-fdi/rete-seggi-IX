// Backend 14.3.1: scarto schede ammesso solo con conferma esplicita e <= 5.
const fs = require('fs'), vm = require('vm'), assert = require('assert');
const src = fs.readFileSync(__dirname + '/../Code.gs', 'utf8');
const ctx = vm.createContext({ console });
vm.runInContext(src, ctx);
vm.runInContext('validaVociControConfigurazione_ = function () { return null; }', ctx); // la configurazione liste non è oggetto di questo test
const base = () => ({
  elettori: 1000, votanti: 100, note: 'x',
  schedaComune: { valide: 95, bianche: 2, nulle: 3, contestate: 0 },
  schedaMunicipio: { valide: 95, bianche: 2, nulle: 3, contestate: 0 },
  liste: [], preferenze: [], sindaci: [], presidenti: []
});
const run = (b) => vm.runInContext('validaDatiScrutinio', ctx)(b);
const e0 = run(base());
assert.ok(!e0, 'caso corretto accettato: ' + e0);
const sc = base(); sc.schedaComune.valide = 97; // +2
assert.match(run(sc) || '', /deve coincidere/, 'senza conferma: rifiutato');
const conf = base(); conf.schedaComune.valide = 97; conf.scartoSchedeConfermato = true;
const eConf = run(conf);
assert.strictEqual(eConf, e0, 'con conferma e scarto 2: accettato come il caso corretto');
assert.match(conf.note, /^\[SCARTO SCHEDE DA VERIFICARE: Comune \+2, Municipio 0/, conf.note);
const grande = base(); grande.schedaComune.valide = 120; grande.scartoSchedeConfermato = true;
assert.match(run(grande) || '', /deve coincidere/, 'scarto > 5 rifiutato anche con conferma');
const falso = base(); falso.schedaMunicipio.valide = 94; falso.scartoSchedeConfermato = 'true';
assert.match(run(falso) || '', /deve coincidere/, 'flag non booleano rifiutato');
console.log('Test scarto schede OK (baseline:', e0, ')');
