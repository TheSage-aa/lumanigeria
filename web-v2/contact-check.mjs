import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import vm from 'node:vm';
const src = await fs.readFile(new URL('./site/contact-draft.js', import.meta.url), 'utf8');
const html = await fs.readFile(new URL('./site/contact/index.html', import.meta.url), 'utf8');
assert.match(html, /name="_honey"/);
assert.match(html, /name="email"/);
assert.match(html, /name="Message"/);
assert.match(html, /type="submit">Send enquiry/);
assert.doesNotMatch(html, /name="_next"|name="_captcha"/);
assert.doesNotMatch(src, /\bfetch\s*\(|XMLHttpRequest/);
function setUp(text = 'Synthetic check. This message is not submitted.') {
 const ids = ['luma-contact-form','luma-topic','luma-subject','luma-message','send-enquiry',
  'draft-status','draft-tools','open-draft','copy-message'];
 const items = Object.fromEntries(ids.map(id => [id, {
  value: '', hidden: true, disabled: false, textContent: '', handlers: {},
  addEventListener(key, fn) { this.handlers[key] = fn; },
  setCustomValidity(s) { this.invalid = s; }, reportValidity() {}, focus() {}, select() {}
 }]));
 items['luma-message'].value = text;
 const timers = [], listeners = {};
 const window = {
  location: {search:'?topic=partnership', href:'https://lumanigeria.org/contact/?topic=partnership'},
  addEventListener(name, fn) { listeners[name] = fn; },
  setTimeout(fn) {timers.push(fn);},
  confirm() { return false; }
 };
 const navigator = { clipboard: { writeText() {} } };
 const document = { getElementById: id => items[id] };
 vm.runInNewContext(src, {window,document,navigator,URLSearchParams});
 let nativePosts = 0;
 function mockSubmit(providerMessage) {
  let prevented = false;
  items['luma-contact-form'].handlers.submit({preventDefault() { prevented = true; }});
  if (!prevented) nativePosts++;
  // A browser performs native navigation; success and failure belong to the
  // destination, not to a synthetic local receipt.
  return {nativePosts, providerPage: prevented ? null : providerMessage};
 }
 return {items, timers, window, listeners, mockSubmit};
}
const fresh = setUp();
assert.equal(fresh.items['luma-topic'].value,'partnership');
assert.equal(fresh.items['luma-subject'].value,'[LUMA Website] Partnership');
assert.equal(fresh.items['draft-tools'].hidden,false);
assert.deepEqual(fresh.mockSubmit('FormSubmit confirmed'),{nativePosts:1,providerPage:'FormSubmit confirmed'});
assert.match(fresh.items['draft-status'].textContent,/not confirmed/);
assert.deepEqual(fresh.mockSubmit('duplicate'),{nativePosts:1,providerPage:null});
assert.equal(fresh.items['send-enquiry'].disabled,true);
assert.equal(fresh.timers.length,1);
fresh.timers[0]();
assert.match(fresh.items['draft-status'].textContent,/may still have gone through/);
fresh.items['open-draft'].handlers.click();
assert.match(fresh.window.location.href,/^https:/);
fresh.listeners.pageshow();
assert.match(fresh.items['draft-status'].textContent,/can’t verify/);
const refused = setUp();
assert.deepEqual(refused.mockSubmit('FormSubmit error'),{nativePosts:1,providerPage:'FormSubmit error'});
assert.doesNotMatch(refused.items['draft-status'].textContent,/thank you|successfully sent/i);
const draft = setUp();
draft.items['open-draft'].handlers.click();
assert.match(draft.window.location.href,/^mailto:luma\.nigeria@gmail\.com\?/);
assert.match(draft.items['draft-status'].textContent,/not sent until/);
const bad = setUp('           ');
assert.equal(bad.mockSubmit('should not submit').nativePosts,0);
console.log('Direct contact: valid native POST; no duplicate, fake receipt or hidden resend; timeout, refusal and manual draft checks passed.');
