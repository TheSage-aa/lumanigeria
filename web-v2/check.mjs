import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import path from 'node:path';
import worker from './worker.mjs';
import './contact-check.mjs';
const root = new URL('./site/', import.meta.url);
const all = await fs.readdir(root,{recursive:true,withFileTypes:true});
const allPaths = all.filter(f => f.isFile()).map(f => path.join(f.parentPath ?? f.path, f.name));
const htmlFiles = allPaths.filter(p => p.endsWith('.html'));
assert(htmlFiles.length >= 28);
for (const p of htmlFiles) {
 const s = await fs.readFile(p,'utf8');
 assert(!/55\.5\d?\s*%|96\.85\s*%|registered in Nigeria|enregistrée au Nigeria/i.test(s),p);
 assert(!/private draft|existing LUMA site to practise|https:\/\/lumanigeria\.org\/games/i.test(s),p);
 for (const match of s.matchAll(/(?:href|src)="(\/[^"<>]+)"/g)) {
  const u = new URL(match[1].replaceAll('&amp;','&'), 'https://lumanigeria.org');
  if (u.hostname !== 'lumanigeria.org') continue;
  const candidate = u.pathname.endsWith('/') ? u.pathname + 'index.html' : u.pathname;
  await fs.access(new URL('.' + candidate,root)).catch(() => { throw new Error(p + ' broken local path ' + u.pathname); });
 }
}
for (const path of ['/api/submit','/api/stories','/api/newsletter/subscribe','/admin/']) {
 const resp = await worker.fetch(new Request('https://lumanigeria.org'+path,{method:'POST'}),{ASSETS:{fetch(){throw new Error('Legacy endpoint leaked');}}});
 assert.equal(resp.status,410);
}
const contact = await fs.readFile(new URL('./contact/index.html',root),'utf8');
assert.match(contact,/Open email draft/);
assert.match(contact, /action="https:\/\/formsubmit\.co\/luma\.nigeria@gmail\.com" method="post"/);
assert.match(contact, /Send once and wait/);
assert.match(contact, /FormSubmit forwards/);
assert.match(contact, /leave out medical records, HIV status/i);
assert.doesNotMatch(contact, /name="_(?:next|captcha|autoresponse)"|type="file"|method="get"/i);
assert.match(contact,/luma\.nigeria@gmail\.com/);
const support = await fs.readFile(new URL('./support/index.html',root),'utf8');
assert.match(support,/Online donations are not open/);
assert.doesNotMatch(support,/paystack|flutterwave|stripe|paypal/i);
const circle = await fs.readFile(new URL('./circle/index.html',root),'utf8');
assert.doesNotMatch(circle,/<form\b|<input\b/i);
const fr = await fs.readFile(new URL('./fr/index.html',root),'utf8');
assert.match(fr,/<html lang="fr"/);
assert.match(fr,/initiative portée par des jeunes au Nigeria/);
console.log('Checked ' + htmlFiles.length + ' public pages, internal links, four retired endpoints, the direct contact form and explicit fallback, no payment and FR legal/footer copy.');
