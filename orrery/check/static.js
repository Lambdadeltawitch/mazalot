// Static checks on the built orrery page: the structural guarantees a browser test cannot reach,
// because the page is one self-contained file. Plain node, no deps; exits nonzero on any failure.
// Usage: node check/static.js [path]   (default: the orrery.html beside this checkout's orrery/)
const fs = require('fs'), path = require('path');
const file = process.argv[2] || path.join(__dirname, '..', 'orrery.html');
const page = fs.readFileSync(file, 'utf8');
let failed = 0;
const check = (name, ok, detail) => { console.log((ok ? 'ok  ' : 'FAIL') + ' ' + name + (detail ? ' — ' + detail : '')); if (!ok) failed++; };

// Window from a class~click match to the end of its tag or attribute string. The matches sit inside
// JS template literals, where a bare '>' scan is noise ('=>' arrows, '${a > b}'): the scan walks
// forward from the match, skipping ${...} interpolations by brace depth, and stops at the first
// '>' or backtick outside one — the tag's closing '>' for the SVG and inspector templates, the
// terminating backtick for the tr attribute-string templates.
const winEnd = (from) => {
  for (let i = from, depth = 0; i < page.length; i++) {
    const c = page[i];
    if (depth > 0) { if (c === '{') depth++; else if (c === '}') depth--; }
    else if (c === '$' && page[i + 1] === '{') { depth = 1; i++; }
    else if (c === '>' || c === '`') return i;
  }
  return page.length;
};

// self-contained: nothing is fetched from the network (the page inlines every script and style)
const scriptSrc = (page.match(/<script[^>]*\ssrc=/gi) || []).length;
const linkHref = (page.match(/<link[^>]*\shref=/gi) || []).length;
check('self-contained (no <script src=>, no <link href=)', scriptSrc === 0 && linkHref === 0, scriptSrc + ' script src=, ' + linkHref + ' link href=');

// every element whose class carries "click" is keyboard-reachable: its tag or attribute string carries tabindex
const classClick = /class="[^"]*\bclick\b[^"]*"/g;
let clickCount = 0, bareClick = 0, noRole = 0, rows = 0, rowsNoHint = 0, m;
while ((m = classClick.exec(page))) {
  clickCount++;
  const win = page.slice(m.index + m[0].length, winEnd(m.index + m[0].length));
  if (win.indexOf('tabindex=') < 0) bareClick++;
  // the tr row templates carry class="click" alone and keep their row semantics; every other click
  // target (the wheel and diamond SVG shapes, the inspector heading) must be announced as a button
  if (m[0] === 'class="click"') {
    rows++;
    if (win.indexOf('aria-describedby="kb-hint"') < 0) rowsNoHint++;
  } else if (win.indexOf('role="button"') < 0) noRole++;
}
check('every class~click element carries tabindex', bareClick === 0, clickCount + ' checked, ' + bareClick + ' without tabindex');
check('every non-row class~click target carries role="button"', noRole === 0, (clickCount - rows) + ' checked, ' + noRole + ' without role');
check('every row template references kb-hint', rows > 0 && rowsNoHint === 0, rows + ' row template(s), ' + rowsNoHint + ' without the hint');

// the keyboard bridge serves every routed action attribute (ROW_ATTRS covers the click delegate)
const rowAttrs = (page.match(/ROW_ATTRS\s*=\s*\[([^\]]*)\]/) || [])[1] || '';
const missing = ['asp', 'natasp', 'key', 'house'].filter(k => rowAttrs.indexOf("'" + k + "'") < 0);
check("ROW_ATTRS serves 'asp', 'natasp', 'key' and 'house'", missing.length === 0, missing.length ? 'missing ' + missing.join(', ') : '');

// the row keydown bridge ignores key auto-repeat (holding Enter must not re-fire the action):
// the guard statement itself, so a mention in a comment alone does not satisfy it
check('row keydown bridge guards ev.repeat', /if \(ev\.repeat\)/.test(page));

// the footer's Source link target
check('repo URL present', page.indexOf('github.com/lbds137/mazalot') >= 0);

// the keyboard hint span exists and is referenced by at least one row (per-row coverage is above)
const hint = page.indexOf('id="kb-hint"') >= 0, refs = (page.match(/aria-describedby="kb-hint"/g) || []).length;
check('kb-hint span present and referenced', hint && refs > 0, hint ? refs + ' aria-describedby reference(s)' : 'span missing');

if (failed) { console.log(failed + ' check(s) failed'); process.exit(1); }
console.log('all static checks passed');
