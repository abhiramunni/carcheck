/* CarCheck QA — headless jsdom, no external resources.
   Ground truth (hand-verified 30 Nov 2026, CC.NOW='2026-11-30'):
   - Sample car: Swift VXi 2019, new 749000, km 84300, ask 485000.
   - age 7; factor 0.85 x 0.93^6 = 0.54994166; 749000 x factor = 411906.30;
     expected km 84000, excess 300, kmAdj -150 -> fairRaw 411756.30 -> 412000.
   - band +-7%: low 383160 -> 383000; high 440840 -> 441000.
   - offer fair x 0.92 = 379040 -> 379000; walk-away 441000; room 485000-379000 = 106000.
   - Seeded checks: 12 done, 10 pass, 2 issues (tyres tread 8000, AC 2500) -> fixes 10500.
   - Ring 12/28 = 42.857% -> 43%; verdict 'Worth a closer look'.
   - Day-one total: 485000 + 4000 + 12500 + 10500 = 512000.
   - Docs seeded: 2 done (rc, insurance), 1 flag (puc), 3 todo.
   - Zones 6, checks 6+4+5+5+4+4 = 28, drive 10, guides 6, flags 6.
*/
const fs = require('fs');
const { JSDOM, VirtualConsole } = require('/home/hatch/workspace/publish/washkit/node_modules/jsdom');

const html = fs.readFileSync(__dirname + '/index.html', 'utf8');
const errors = [];
const vc = new VirtualConsole();
vc.on('jsdomError', e => errors.push('jsdomError: ' + (e.detail && e.detail.stack ? e.detail.stack.split('\n')[0] : e.message)));
vc.on('error', e => errors.push('console.error: ' + e));

const dom = new JSDOM(html, {
  url: 'https://example.com/',
  runScripts: 'dangerously',
  virtualConsole: vc,
  beforeParse(window) {
    window.confirm = () => true;
    window.scrollIntoView = function () {};
    if (window.Element && window.Element.prototype) {
      window.Element.prototype.scrollIntoView = function () {};
    }
  }
});
const { window } = dom;
const { document } = window;
window.CarCheck.NOW = '2026-11-30';
window.renderAll();

let pass = 0, fail = 0;
function t(name, cond, extra) {
  if (cond) { pass++; }
  else { fail++; console.log('FAIL: ' + name + (extra !== undefined ? ' :: ' + extra : '')); }
}
function txt(sel) { const el = document.querySelector(sel); return el ? el.textContent.trim() : null; }
function $(sel) { return document.querySelector(sel); }
function $$(sel) { return Array.from(document.querySelectorAll(sel)); }

/* ---- static content ---- */
t('title mentions CarCheck', document.title.includes('CarCheck'));
t('hero headline present', !!txt('.hero h1') && txt('.hero h1').includes('story'));
t('hero img is data URI', $(' .hero img') && $('.hero img').getAttribute('src').startsWith('data:image/webp;base64,'));
t('flat-lay img is data URI', $$('img').length === 2 && $$('img')[1].getAttribute('src').startsWith('data:image/webp;base64,'));
t('no pictographic emoji in html', !/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/u.test(html), 'emoji/dingbat found');
t('no literal undefined in rendered text', !document.body.textContent.includes('undefined'));
t('esc() regex exact once, no corrupted variant', (html.split('replace(/[&<>"]/g').length - 1) === 1 && !html.includes("replace(/[&<>\"/g"));
t('intro exists with skip', !!$('#intro') && !!$('#skipIntro'));
t('coach exists', !!$('#coach'));

/* ---- price detective (seeded) ---- */
t('fair value 412000', txt('#fairVal') === '₹4,12,000', txt('#fairVal'));
t('price pill Overpriced', txt('#pricePill') === 'Overpriced', txt('#pricePill'));
t('fair note mentions band', txt('#fairNote').includes('₹3,83,000') && txt('#fairNote').includes('₹4,41,000'), txt('#fairNote'));
t('offer 379000', txt('#offerVal') === '₹3,79,000', txt('#offerVal'));
t('walk-away 441000', txt('#walkVal') === '₹4,41,000', txt('#walkVal'));
t('room 106000', txt('#roomVal') === '₹1,06,000', txt('#roomVal'));
t('dep line 7 yrs', txt('#depLine').includes('7 yrs old'), txt('#depLine'));
t('km line 300 over, -150', txt('#kmLine').includes('300 km over') && txt('#kmLine').includes('150'), txt('#kmLine'));
t('band labels', txt('#bandLowLbl') === '₹3.83L' && txt('#bandHighLbl') === '₹4.41L', txt('#bandLowLbl') + ' / ' + txt('#bandHighLbl'));
t('ask marker label', txt('#askLbl') === 'Ask ₹4.85L', txt('#askLbl'));

/* ---- verdict (seeded) ---- */
t('ring 43%', txt('#ringPct') === '43%', txt('#ringPct'));
t('verdict Worth a closer look', txt('#verdictTitle') === 'Worth a closer look', txt('#verdictTitle'));
t('checked 12 / 28', txt('#stChecked') === '12 / 28', txt('#stChecked'));
t('issues 2', txt('#stIssues') === '2 issues', txt('#stIssues'));
t('fixes 10500', txt('#stFixes') === '₹10,500', txt('#stFixes'));
t('car chip Maruti Swift 2019', txt('#stCar') === 'Maruti Swift 2019', txt('#stCar'));

/* ---- zones ---- */
t('6 zone cards', $$('.zone').length === 6, $$('.zone').length);
t('6 hotspots on car svg', $$('.hot').length === 6, $$('.hot').length);
t('zone body 2/6', $$('.zone')[0].textContent.includes('2/6'), $$('.zone')[0].textContent.slice(0, 60));
t('zone tyres 2/4 + 1 issue', $$('.zone')[1].textContent.includes('2/4') && $$('.zone')[1].textContent.includes('1 issue'));
t('zone engine 2/5', $$('.zone')[2].textContent.includes('2/5'));
t('zone interior 3/5 + 1 issue', $$('.zone')[3].textContent.includes('3/5') && $$('.zone')[3].textContent.includes('1 issue'));
t('zone under 2/4', $$('.zone')[4].textContent.includes('2/4'));
t('zone lights 1/4', $$('.zone')[5].textContent.includes('1/4'));

/* ---- sheet + cycling ---- */
window.openZone('body');
t('sheet opens for body', $('#sheet').classList.contains('open'));
t('sheet title Body & paint', txt('#sheetTitle') === 'Body & paint', txt('#sheetTitle'));
t('sheet has 6 checks', $$('#sheetBody .check').length === 6, $$('#sheetBody .check').length);
t('sheet first check is pass', $$('#sheetBody .check')[0].classList.contains('pass'));
t('sheet rust check shows fix cost', $$('#sheetBody .check')[4].textContent.includes('₹6,000'));
const before = window.checkStats();
window.cycleCheck('body', 1); /* unchecked -> pass */
t('cycle unchecked->pass increases done', window.checkStats().done === before.done + 1, window.checkStats().done + ' vs ' + before.done);
t('verdict still closer look after 13th check', txt('#verdictTitle') === 'Worth a closer look');
window.cycleCheck('body', 1); /* pass -> issue */
t('cycle pass->issue increases issues', window.checkStats().issues === before.issues + 1, window.checkStats().issues);
window.cycleCheck('body', 1); /* issue -> unchecked */
t('cycle issue->unchecked restores counts', window.checkStats().done === before.done && window.checkStats().issues === before.issues);
window.markZoneAll('pass');
t('markZoneAll passes all 6 body checks', window.checkStats().done === before.done + 4, window.checkStats().done); /* body had 2 done, now 6 */
window.closeSheet();
t('sheet closes', !$('#sheet').classList.contains('open'));
/* restore seeded state for later assertions (the page keeps `state` as a
   top-level var, reachable through window.eval) */
window.eval('state.checks = ' + JSON.stringify(window.CarCheck.SAMPLE.checks) + '; state.docs = ' + JSON.stringify(window.CarCheck.SAMPLE.docs) + '; state.drive = {};');
window.renderAll();
t('state restored: 12 checked again', txt('#stChecked') === '12 / 28', txt('#stChecked'));

/* ---- documents ---- */
t('6 doc rows', $$('#docList .doc').length === 6, $$('#docList .doc').length);
t('doc rc Checked', $$('#docList select')[0].value === 'done');
t('doc puc Problem', $$('#docList select')[2].value === 'flag');
t('doc summary line 2 of 6 checked, 1 flagged', txt('#docList > p').includes('2 of 6') && txt('#docList > p').includes('1 flagged'), txt('#docList > p'));
const hypoSel = document.querySelectorAll('#docList select')[3];
hypoSel.value = 'done'; window.setDoc(hypoSel);
t('setDoc updates summary to 3 of 6', txt('#docList > p').includes('3 of 6'), txt('#docList > p'));
const hypoSel2 = document.querySelectorAll('#docList select')[3];
hypoSel2.value = 'todo'; window.setDoc(hypoSel2);

/* ---- flags / drive / guides ---- */
t('6 red flags', $$('#flagList .flag').length === 6, $$('#flagList .flag').length);
t('flag 1 odometer tell', $$('#flagList .flag')[0].textContent.includes('92,000 km'));
t('10 drive checks', $$('#driveList .check').length === 10, $$('#driveList .check').length);
window.cycleDrive(0);
t('drive check cycles to pass', $$('#driveList .check')[0].classList.contains('pass'));
window.cycleDrive(0); window.cycleDrive(0);
t('drive check cycles back to unchecked', !$$('#driveList .check')[0].classList.contains('pass') && !$$('#driveList .check')[0].classList.contains('issue'));
t('6 guides', $$('#guideGrid .guide').length === 6, $$('#guideGrid .guide').length);
t('guide 1 depreciation', $$('#guideGrid .guide')[0].textContent.includes('15%'));

/* ---- totals ---- */
t('total ask 485000', txt('#totAsk') === '₹4,85,000', txt('#totAsk'));
t('total fixes 10500', txt('#totFix') === '₹10,500', txt('#totFix'));
t('day-one total 512000', txt('#totAll') === '₹5,12,000', txt('#totAll'));

/* ---- price recalc paths ---- */
document.getElementById('inAsk').value = '400000';
window.recalcPrice();
t('ask 400000 inside band -> Fair price', txt('#pricePill') === 'Fair price', txt('#pricePill'));
document.getElementById('inAsk').value = '300000';
window.recalcPrice();
t('ask 300000 below band -> Below the band', txt('#pricePill').includes('Below the band'), txt('#pricePill'));
document.getElementById('inAsk').value = '485000';
window.recalcPrice();
t('ask restored -> Overpriced again', txt('#pricePill') === 'Overpriced');
/* km change: 50000 km (under expected by 34000) -> fair rises */
document.getElementById('inKm').value = '50000';
window.recalcPrice();
t('low km raises fair value above 412000', txt('#fairVal') !== '₹4,12,000' && parseInt(txt('#fairVal').replace(/[^0-9]/g, ''), 10) > 412000, txt('#fairVal'));
document.getElementById('inKm').value = '84300';
window.recalcPrice();
t('km restored -> fair 412000', txt('#fairVal') === '₹4,12,000', txt('#fairVal'));

/* ---- coach / intro / settings ---- */
window.openCoach(true);
t('coach opens step 1', $('#coach').classList.contains('open') && txt('#coachTitle') === 'Tap the car');
window.coachNext();
t('coach step 2 price', txt('#coachTitle') === 'Price it honestly', txt('#coachTitle'));
window.coachNext();
t('coach step 3 papers', txt('#coachTitle') === 'Check the papers', txt('#coachTitle'));
window.coachNext();
t('coach closes after step 3', !$('#coach').classList.contains('open'));
window.hideIntro();
t('intro hides', $('#intro').classList.contains('hide'));
let threw = false;
try { window.copySummary(); } catch (e) { threw = true; }
t('copySummary does not throw', !threw);
try { window.eraseAll(); } catch (e) { threw = true; }
t('eraseAll does not throw (confirm stubbed)', !threw);
t('eraseAll restores seeded 12 checked', txt('#stChecked') === '12 / 28', txt('#stChecked'));

/* ---- js errors ---- */
t('zero uncaught JS errors', errors.length === 0, errors.slice(0, 3).join(' | '));

console.log(`\nQA: ${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
