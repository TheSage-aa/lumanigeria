(() => {
'use strict';
const form = document.getElementById('luma-contact-form');
if (!form) return;
const to = 'luma.nigeria@gmail.com';
const topics = {
  general:'General question', volunteer:'Volunteering', campus:'Campus collaboration',
  partnership:'Partnership', 'in-kind':'In-kind support', giving:'Giving enquiry'
};
const topic = document.getElementById('luma-topic');
const msg = document.getElementById('luma-message');
const status = document.getElementById('draft-status');
const initial = new URLSearchParams(window.location.search).get('topic');
if (Object.prototype.hasOwnProperty.call(topics, initial)) topic.value = initial;
function current() {
  const body = msg.value.trim();
  if (body.length < 10 || body.length > 1200) {
    msg.setCustomValidity('Write a short message of 10 to 1,200 characters.');
    msg.reportValidity();
    return null;
  }
  return {subject:'[LUMA Website] ' + (topics[topic.value] ?? topics.general), body};
}
msg.addEventListener('input', () => msg.setCustomValidity(''));
form.addEventListener('submit', (event) => {
  event.preventDefault();
  const draft = current();
  if (!draft) return;
  status.textContent = 'No message has been sent by this website. If a draft opens, press Send there. If nothing opens, copy the message and send it to ' + to + '.';
  window.location.href = 'mailto:' + to + '?subject=' + encodeURIComponent(draft.subject) + '&body=' + encodeURIComponent(draft.body);
});
document.getElementById('copy-message').addEventListener('click', async () => {
  const draft = current();
  if (!draft) return;
  try {
    await navigator.clipboard.writeText(draft.body);
    status.textContent = 'Message copied, not sent. Paste it into an email to ' + to + '.';
  } catch (_error) {
    msg.focus(); msg.select();
    status.textContent = 'Your message is selected. Use your device’s Copy command and paste it into an email to ' + to + '.';
  }
});
})();
