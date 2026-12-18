// Static checks on the built orrery page: the structural guarantees a browser test cannot reach,
// because the page is one self-contained file. Plain node, no deps; exits nonzero on any failure.
// Usage: node check/static.js [path]   (default: the orrery.html beside this checkout's orrery/)
const fs = require('fs'), path = require('path');
const file = process.argv[2] || path.join(__dirname, '..', 'orrery.html');
const page = fs.readFileSync(file, 'utf8');
let failed = 0;
const check = (name, ok, detail) => { console.log((ok ? 'ok  ' : 'FAIL') + ' ' + name + (detail ? ' — ' + detail : '')); if (!ok) failed++; };

// self-contained: nothing is fetched from the network (the page inlines every script and style)
const scriptSrc = (page.match(/<script[^>]*\ssrc=/gi) || []).length;
const linkHref = (page.match(/<link[^>]*\shref=/gi) || []).length;
check('self-contained (no <script src=>, no <link href=)', scriptSrc === 0 && linkHref === 0, scriptSrc + ' script src=, ' + linkHref + ' link href=');

// every element whose class carries "click" is keyboard-reachable: its tag carries tabindex
const classClick = /class="[^"]*\bclick\b[^"]*"/g;
let clickCount = 0, bareClick = 0, m;
while ((m = classClick.exec(page))) {
  clickCount++;
  const from = page.lastIndexOf('>', m.index), to = page.indexOf('>', m.index + m[0].length);
  if (page.slice(from + 1, to + 1).indexOf('tabindex=') < 0) bareClick++;
}
check('every class~click element carries tabindex', bareClick === 0, clickCount + ' checked, ' + bareClick + ' without tabindex');

// the keyboard bridge serves every routed action attribute (ROW_ATTRS covers the click delegate)
const rowAttrs = (page.match(/ROW_ATTRS\s*=\s*\[([^\]]*)\]/) || [])[1] || '';
const missing = ['asp', 'natasp', 'key', 'house'].filter(k => rowAttrs.indexOf("'" + k + "'") < 0);
check("ROW_ATTRS serves 'asp', 'natasp', 'key' and 'house'", missing.length === 0, missing.length ? 'missing ' + missing.join(', ') : '');

// the row keydown bridge ignores key auto-repeat (holding Enter must not re-fire the action)
check('row keydown bridge guards ev.repeat', page.indexOf('ev.repeat') >= 0);

// the footer's Source link target
check('repo URL present', page.indexOf('github.com/lbds137/mazalot') >= 0);

// the keyboard hint span exists and the selectable rows reference it
const hint = page.indexOf('id="kb-hint"') >= 0, refs = (page.match(/aria-describedby="kb-hint"/g) || []).length;
check('kb-hint span present and referenced', hint && refs > 0, hint ? refs + ' aria-describedby reference(s)' : 'span missing');

if (failed) { console.log(failed + ' check(s) failed'); process.exit(1); }
console.log('all static checks passed');
