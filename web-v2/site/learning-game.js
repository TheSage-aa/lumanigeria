(() => {
'use strict';
const root = document.getElementById('learning-game');
if (!root) return;
const banks = {
 'myth-or-fact': [
  ['You can get HIV from sharing a classroom.', ['Myth','Fact'], 0, 'Ordinary contact such as sitting beside someone does not transmit HIV.'],
  ['Sharing a meal is not an HIV transmission route.', ['Myth','Fact'], 1, 'Sharing food or a drink does not transmit HIV.'],
  ['You can tell someone’s HIV status by looking at them.', ['Myth','Fact'], 0, 'You cannot tell someone’s status by appearance. Do not guess or ask them to prove it.']
 ],
 'ally-choices': [
  ['A classmate tells you a rumour about someone else’s HIV status. What do you do?', ['Ask the person if it is true','Do not repeat it or change how you treat them'], 1, 'Rumours are not permission to discuss someone’s private information.'],
  ['A friend tells you about their HIV status in private. How do you start?', ['Thank them and ask what support they want','Tell another friend who can help'], 0, 'Let your friend decide who knows and what support, if any, they want.'],
  ['Someone asks a young person to explain personal health details in public. What is a better response?', ['Insist they answer to clear things up','Offer a private route and let them decide'], 1, 'People can ask for support without sharing a diagnosis publicly.']
 ]
};
const bank = banks[root.dataset.game];
if (!bank) return;
let index = 0, correct = 0;
const el = (tag, text, className) => {
 const n = document.createElement(tag);
 if (text) n.textContent = text;
 if (className) n.className = className;
 return n;
};
function render(focus) {
 root.replaceChildren();
 const label = el('p', 'Decision ' + Math.min(index+1, bank.length) + ' of ' + bank.length,'eyebrow');
 const done = index >= bank.length;
 const heading = el('h2', done ? 'Take it back to campus.' : bank[index][0]);
 heading.tabIndex = -1;
 root.append(label, heading);
 if (done) {
   root.append(el('p','You chose ' + correct + ' of ' + bank.length + ' preferred answers. No responses were sent or saved.'));
   const again = el('button','Play again','button'); again.onclick = () => {index=0;correct=0;render(true);}; root.append(again);
 } else {
   const [, answers, preferred, explanation] = bank[index];
   const controls = el('div', '', 'contact-actions');
   const feedback = el('p'); feedback.setAttribute('role','status');
   const next = el('button',index + 1 === bank.length ? 'Finish' : 'Next','button'); next.hidden = true;
   next.onclick = () => {index++; render(true);};
   const buttons = answers.map((answer, i) => {
     const button = el('button',answer,'button');
     button.onclick = () => {
       buttons.forEach(b => b.disabled = true);
       if (i === preferred) correct++;
       feedback.textContent = (i === preferred ? 'Good call. ' : 'Try this instead: ' + answers[preferred] + '. ') + explanation;
       next.hidden = false;
       next.focus();
     };
     return button;
   });
   controls.append(...buttons);
   root.append(controls, feedback, next);
 }
 if (focus) heading.focus();
}
render(false);
})();
