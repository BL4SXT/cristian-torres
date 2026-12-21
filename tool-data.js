/* Shared, dependency-free data validation for the portfolio's browser tools. */
(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.PortfolioData = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';
  function parseCSV(input) {
    const text = String(input || '').replace(/^\uFEFF/, '');
    const counts = { ',': 0, ';': 0, '\t': 0 };
    let quoted = false;
    for (let i = 0; i < text.length; i++) {
      const c = text[i];
      if (c === '"') {
        if (quoted && text[i + 1] === '"') i++;
        else quoted = !quoted;
      } else if (!quoted) {
        if (c === '\r' || c === '\n') break;
        if (Object.hasOwn(counts, c)) counts[c]++;
      }
    }
    const delimiter = Object.keys(counts).sort((a, b) => counts[b] - counts[a])[0];
    const records = [];
    let row = [], field = '', state = 'start', line = 1, start = 1;
    const finishField = () => { row.push(field); field = ''; state = 'start'; };
    const finishRow = () => {
      finishField();
      if (row.some(v => v.trim())) records.push({ values: row, line: start });
      row = []; start = line + 1;
    };
    for (let i = 0; i < text.length; i++) {
      const c = text[i];
      if (state === 'quoted') {
        if (c === '"') {
          if (text[i + 1] === '"') { field += '"'; i++; }
          else state = 'closed';
        } else { field += c; if (c === '\n' || (c === '\r' && text[i + 1] !== '\n')) line++; }
        continue;
      }
      if (c === delimiter) { finishField(); continue; }
      if (c === '\n' || c === '\r') {
        if (c === '\r' && text[i + 1] === '\n') i++;
        finishRow(); line++; continue;
      }
      if (state === 'closed' || (c === '"' && state !== 'start')) throw new Error('csv_quote');
      if (c === '"') state = 'quoted';
      else { field += c; state = 'plain'; }
    }
    if (state === 'quoted') throw new Error('csv_quote');
    if (row.length || field || state === 'closed') finishRow();
    if (!records.length) throw new Error('csv_empty');
    const header = records.shift().values.map(v => v.trim());
    if (!records.length) throw new Error('csv_empty');
    const valid = [], invalid = [];
    for (const record of records) (record.values.length === header.length ? valid : invalid).push(record);
    return { header, rows: valid.map(r => r.values), lines: valid.map(r => r.line), invalid: invalid.map(r => r.line) };
  }
  // Locale is chosen by the user; malformed or missing values never become zero.
  function parseNumber(value, locale = 'en') {
    const raw = String(value ?? '').trim();
    const es = locale === 'es';
    const group = es ? '\\.' : ',';
    const decimal = es ? ',' : '\\.';
    const valid = new RegExp('^[+-]?(?:\\d+|\\d{1,3}(?:' + group + '\\d{3})+)(?:' + decimal + '\\d+)?$');
    if (!valid.test(raw)) return null;
    const normalized = raw.split(es ? '.' : ',').join('').replace(es ? ',' : '.', '.');
    const result = Number(normalized);
    return Number.isFinite(result) ? result : null;
  }
  function parseDate(value, format = 'dmy') {
    const s = String(value ?? '').trim();
    let y, m, d, match;
    if ((match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s))) [, y, m, d] = match;
    else if ((match = /^(\d{1,2})[\/.\-](\d{1,2})[\/.\-](\d{4})$/.exec(s))) {
      y = match[3]; [d, m] = format === 'mdy' ? [match[2], match[1]] : [match[1], match[2]];
    } else return null;
    y = +y; m = +m; d = +d;
    if (y < 1000 || m < 1 || m > 12 || d < 1 || d > 31) return null;
    const date = new Date(y, m - 1, d);
    return date.getFullYear() === y && date.getMonth() === m - 1 && date.getDate() === d ? date : null;
  }
  function toCSV(rows) {
    return rows.map(row => row.map(value => {
      let s = String(value ?? '');
      // Neutralize spreadsheet formulas in text; actual numeric values stay numeric.
      if (typeof value === 'string' && /^[\s\uFEFF]*[=+@\-]/.test(s)) s = "'" + s;
      return /[",\r\n;\t]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s;
    }).join(',')).join('\r\n');
  }
  function normalizeContact(value) {
    const s = String(value ?? '').trim();
    if (/^[^\s@<>"]+@[^\s@<>"]+\.[^\s@<>"]+$/.test(s)) return s.toLowerCase();
    if (!/^\+?[\d\s().-]+$/.test(s)) return '';
    const digits = s.replace(/\D/g, '');
    return digits.length >= 7 && digits.length <= 15 ? digits : '';
  }
  function contactLink(value, country, subject, message) {
    const contact = normalizeContact(value);
    if (!contact) return null;
    if (contact.includes('@')) {
      return { label: 'Email', url: 'mailto:' + encodeURIComponent(contact).replace(/%40/i, '@') + '?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(message) };
    }
    const digits = !String(value).trim().startsWith('+') && contact.length === 10 && /^\d{1,3}$/.test(country) ? country + contact : contact;
    if (digits.length < 8 || digits.length > 15) return null;
    return { label: 'WhatsApp', url: 'https://wa.me/' + digits + '?text=' + encodeURIComponent(message) };
  }
  function buildUTM(base, entries) {
    const encode = value => encodeURIComponent(value).replace(/%7B%7B([\w.]+)%7D%7D/gi, '{{$1}}');
    const pairs = entries.filter(([key, value]) => ['source', 'medium', 'campaign', 'content', 'term'].includes(key) && String(value).trim()).map(([key, value]) => ['utm_' + key, encode(String(value).trim())]);
    const params = pairs.map(([key, value]) => key + '=' + value).join('&');
    if (!String(base).trim()) return { url: '', params, invalid: false };
    try {
      const url = new URL(base);
      if (!['http:', 'https:'].includes(url.protocol) || url.username || url.password) throw Error('invalid');
      const keys = new Set(pairs.map(([key]) => key));
      const existing = url.search.slice(1).split('&').filter(Boolean).filter(pair => {
        try { return !keys.has(decodeURIComponent(pair.split('=')[0]).toLowerCase()); } catch { return true; }
      });
      url.search = existing.concat(params ? [params] : []).join('&');
      return { url: url.href, params, invalid: false };
    } catch { return { url: '', params, invalid: true }; }
  }
  return { parseCSV, parseNumber, parseDate, toCSV, normalizeContact, contactLink, buildUTM };
});
