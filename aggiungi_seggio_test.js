// Regressione 14.2.3: aggiungere un seggio con "I tuoi dati" nascosti non deve chiedere di nuovo nome e telefono.
const { JSDOM } = require('jsdom'); const fs = require('fs'); const vm = require('vm'); const assert = require('assert');
const dir = require('path').join(__dirname, '..');
const html = fs.readFileSync(dir + '/index.html', 'utf8').replace(/<script[^>]*src=[^>]*><\/script>/g, '');
const dom = new JSDOM(html, { url: 'https://test.example/', runScripts: 'outside-only', pretendToBeVisual: true });
const w = dom.window, ctx = dom.getInternalVMContext(); w.eval = (c) => vm.runInContext(c, ctx);
w.fetch = () => Promise.reject(new Error('offline'));
w.eval(fs.readFileSync(dir + '/config.js', 'utf8')); w.eval(fs.readFileSync(dir + '/app.js', 'utf8'));
assert.strictEqual(w.eval('selezioneManualeAbilitata_()'), false, 'in produzione la scelta manuale è disattivata');
w.eval('window.SEGGI_CONFIG = Object.freeze(Object.assign({}, window.SEGGI_CONFIG, { allowManualSectionSelection: true }))');
w.eval(`STATE.persona={nome:'Mario Rossi',telefono:'3331234567'};STATE.seggi=[];
STATE.municipioData={m:'09',sezioni:[{s:'1667',addr:'VIA X',cap:'00128',v:[]}]}; mostraDashboard=()=>{};`);
const $ = (id) => w.document.getElementById(id);
$('selectMunicipio').innerHTML = '<option value="09">IX</option>'; $('selectMunicipio').value = '09';
$('inputSezione').value = '1667'; $('inputNome').value = ''; $('inputTelefono').value = '';
w.eval('onConfermaSetup()');
assert.strictEqual($('setupErrore').hidden, true, 'nessun errore: ' + $('setupErrore').textContent);
assert.strictEqual(w.eval('STATE.seggi.length'), 1);
// senza dati salvati l'errore deve restare
w.eval(`STATE.persona=null;STATE.seggi=[];`); $('inputSezione').value = '1667'; $('selectMunicipio').value = '09';
w.eval('onConfermaSetup()');
assert.strictEqual($('setupErrore').hidden, false);
// Produzione (scelta manuale disattivata): form nascosto, messaggio se non ci sono sezioni, nessuna aggiunta
w.eval('window.SEGGI_CONFIG = Object.freeze(Object.assign({}, window.SEGGI_CONFIG, { allowManualSectionSelection: false }))');
w.eval("STATE.persona={nome:'M',telefono:'3331234567'};STATE.seggi=[];predisponiSchermataSetup(false)");
assert.strictEqual($('cardNuovoSeggio').hidden, true); assert.strictEqual($('cardCercaVia').hidden, true);
assert.strictEqual($('cardDatiPersona').hidden, true); assert.strictEqual($('cardNessunaSezione').hidden, false);
w.eval("STATE.seggi=[{id:'09-1667',municipio:'09',sezione:'1667',addr:'X',cap:'00128'}];predisponiSchermataSetup(true)");
assert.strictEqual($('cardNessunaSezione').hidden, true);
assert.ok(!w.document.querySelector('#elencoSeggi .rimuovi'), 'niente Rimuovi in produzione');
$('selectMunicipio').value = '09'; $('inputSezione').value = '1667'; w.eval('STATE.seggi=[]'); w.eval('onConfermaSetup()');
assert.strictEqual(w.eval('STATE.seggi.length'), 0, 'onConfermaSetup non aggiunge sezioni in produzione');
console.log('Aggiunta seggio OK'); process.exit(0);
