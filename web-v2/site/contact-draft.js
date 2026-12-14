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
const subject = document.getElementById('luma-subject');
const msg = document.getElementById('luma-message');
const send = document.getElementById('send-enquiry');
const status = document.getElementById('draft-status');
const initial = new URLSearchParams(window.location.search).get('topic');
if (Object.prototype.hasOwnProperty.call(topics, initial)) topic.value = initial;
document.getElementById('draft-tools').hidden = false;
let attempted = false;
function subjectLine() {
  return '[LUMA Website] ' + (topics[topic.value] ?? topics.general);
}
function current() {
  const body = msg.value.trim();
  if (body.length < 10 || body.length > 1200) {
    msg.setCustomValidity('Write a short message of 10 to 1,200 characters.');
    msg.reportValidity();
    return null;
  }
  return body;
}
function approveFallback() {
  return !attempted || window.confirm('FormSubmit may already have accepted your enquiry. Only continue if you intend to prepare another copy.');
}
msg.addEventListener('input', () => msg.setCustomValidity(''));
topic.addEventListener('change', () => { subject.value = subjectLine(); });
subject.value = subjectLine();
form.addEventListener('submit', event => {
  if (attempted || !current()) {
    event.preventDefault();
    return;
  }
  attempted = true;
  subject.value = subjectLine();
  send.disabled = true;
  send.textContent = 'Awaiting confirmation…';
  status.textContent = 'Waiting for FormSubmit. This website has not confirmed delivery.';
  window.setTimeout(() => {
    status.textContent = 'Still waiting for FormSubmit. If the page stops loading without confirmation, your enquiry may still have gone through. Please do not send it again right away.';
  }, 12000);
  // The one allowed action is the browser's native HTML POST. Do not fetch,
  // redirect to a local success page or resend from this script.
});
window.addEventListener('pageshow', () => {
  // Browsers may restore the button's runtime disabled state across navigation.
  send.disabled = attempted;
  if (attempted) {
    status.textContent = 'This page can’t verify the previous attempt. If you saw FormSubmit’s confirmation, do not submit again.';
  }
});
document.getElementById('open-draft').addEventListener('click', () => {
  if (!approveFallback()) return;
  const body = current();
  if (!body) return;
  status.textContent = 'An email draft is not sent until you press Send in your email app.';
  window.location.href = 'mailto:' + to + '?subject=' + encodeURIComponent(subjectLine()) + '&body=' + encodeURIComponent(body);
});
document.getElementById('copy-message').addEventListener('click', async () => {
  if (!approveFallback()) return;
  const body = current();
  if (!body) return;
  try {
    await navigator.clipboard.writeText(body);
    status.textContent = 'Message copied by LUMA’s page, not sent. You can paste it into your own email.';
  } catch (_error) {
    msg.focus();
    msg.select();
    status.textContent = 'Message selected. Use your device’s Copy command.';
  }
});
})();
