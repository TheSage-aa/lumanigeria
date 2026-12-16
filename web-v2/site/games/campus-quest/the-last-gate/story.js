const T = {
  "8": "One screenshot, forty forwards",
  "9": "Simi stands under the noticeboard shaking rain off the programme. Her phone buzzes again. Tobi’s screenshot reads “WEST GATE CLOSED UNTIL FURTHER NOTICE.” The top and bottom are cropped. Someone has added: “No Open Yard today. Tell your people.”",
  "10": "Simi: “Forty forwards. That must mean something.”",
  "11": "You: “It means forty people saw the same screenshot.”",
  "15": "The person at the ramp",
  "16": "Rain pushes everyone towards the awning. Dara has her script folded into eighths. “Don’t move the programme on my account,” she tells Simi. “Just don’t pick a room people can’t get into.”",
  "22": "What the group hears",
  "27": "Two routes and a locked door",
  "28": "The student forum has a plastic chair wedged into its door because the handle sticks. Simi pushes the speaker through it sideways. Kemi brings a key ring and checks the clock. “The west gate stays closed. Ask me for something I can actually do.”",
  "32": "The north entrance",
  "33": "Walk the path from the actual approach rather than teleporting straight to the courtyard. The first turn is wide. At the next one a drainage grate sits against a tight bend. The green awning route cuts around the bend but looks like a staff-only entrance.",
  "37": "The library studio",
  "38": "The lift door opens with a three-second chime. The host has cleared the room, but points to the number on the wall. “Thirty seats. You can’t announce a room for a hundred.” Water drips off the speaker onto a folded copy of the old programme.",
  "42": "A sign is only useful where people get lost",
  "47": "The microphone",
  "52": "When the chairs go back"
};
const scene = (chapter, place, title, text, choices) => ({chapter,place,title,text,choices});
const pick = (label, next, patch, response) => ({label,next,patch,response});
const end = (s) => s.venue === 'postponed' ? 'end4' : s.venue === 'studio' ? 'end3'
  : (s.way === 'both' && s.comms !== 'silent') || (s.way === 'relay' && s.comms === 'relays') ? 'end1' : 'end2';
const plan = (s) => s.venue === 'north' ? 'OPEN YARD · NORTH ENTRANCE UNTIL 6 P.M. · FOLLOW THE GREEN AWNING'
  : s.venue === 'studio' ? 'OPEN YARD · LIBRARY STUDIO VIA LIFT · 30 SEATS PER SESSION'
  : 'OPEN YARD POSTPONED · NEXT UPDATE FROM THE GATE DESK ON FRIDAY';
const titles = ['The gate with a name','Open, but not for everyone','A smaller room','What we owe next Friday'];
const gates = {
 start:s=>scene(1,'board',T[8],T[9]+'\n\n'+T[10]+'\n'+T[11],[
  pick('Go to the gate desk first','ramp',{proof:true},'Kemi shows you the dated notice. A jammed latch closed the west gate. Nobody cancelled the event.'),
  pick('Forward the screenshot with a warning','ramp',{rumor:true},'You type, “Looks like it’s off, but I’m checking.” Someone replies, “Thanks, I’m heading home.”'),
  pick('Ask where people are actually coming from','ramp',{witness:true},'At the library ramp Dara points to the covered route. “People keep calling stairs a shortcut.” Simi holds the announcement while you check.')
 ]),
 ramp:s=>scene(2,'ramp',T[15],T[16]+'\n\n'+(s.witness?'Dara hands you a route she drew in the margin of her script.':'“Are you trying to get me there,” Dara asks, “or make sure the people coming after me can get there too?”')+(s.rumor?'\n\nA student heading out stops beside you. “I thought you told us not to come.”':''),[
  pick('Invite Dara to check the route with you','group',{partner:'together',witness:true},'She’ll show you the turn. She agrees you can share the directions, but not her name or photo.'),
  pick('Ask if Dara wants to speak at the meeting','group',{partner:'speaking',witness:true},'“If they let me finish a sentence, sure.” She agrees to speak to staff, not to be named in the group chat.'),
  pick('Offer to handle it while Dara rehearses','group',{partner:'solo'},'“Okay. Ask whether they’ve checked the whole route, not just the first ramp.” She heads back to rehearsal.')
 ]),
 group:s=>scene(3,'desk',T[22],(s.proof?'The words match the dated notice Kemi showed you.':'Kemi puts a dated notice where everyone can see it.')+'\n\nWEST GATE CLOSED. EVENT VENUE NOT YET CONFIRMED.\n\nNobody has authorised the north gate or the library studio yet.',[
  pick('Post a correction and ask Tobi to pin it','forum',{proof:true,comms:'pinned'},(s.rumor?'You own the mistake: “I shared an unverified cancellation earlier. That was wrong.” ':'')+'Tobi pins the correction. A few students come back to wait under the awning.'),
  pick('Send the confirmed wording to two student groups','forum',{proof:true,comms:'relays'},'Their groups hear the news, but the old screenshot stays in the main chat. Both groups offer volunteers.'),
  pick('Wait until you have a confirmed venue','forum',{proof:true,comms:'silent'},'Some students wait. A few leave. Tobi says, “If people have a screenshot and you’ve got silence, the screenshot wins.”')
 ]),
 forum:s=>scene(4,'forum',T[27],T[28]+(s.partner==='speaking'?'\n\nYou give Dara the floor. She tells Kemi where the approach narrows.':''),[
  pick('Ask to staff the north entrance','north',{},'“Check the approach all the way to the courtyard,” Kemi says. “If it works, put a steward by the turn. Then I can authorise it until six.”'),
  pick('Ask to use the library studio','studio',{},'“Ask the library host, test the lift and count the seats.” Kemi holds off on announcing a venue.'),
  pick('Postpone and ask for a written follow-up','sign',{venue:'postponed',ticket:true},'Kemi logs the fault, gives you a desk contact, and puts a route review on next Friday’s list.')
 ]),
 north:s=>scene(5,'north',T[32],T[33]+'\n\n'+(s.partner==='together'?'Dara points past the grate. “That’s the one. A sign here means more than a sign where we’re standing.”':s.partner==='speaking'?'Kemi asks you to confirm the turn Dara described at the meeting.':'You follow Dara’s advice and check beyond the first ramp.'),[
  pick('Check the full approach and put a steward at the turn','sign',{venue:'north'},'Kemi authorises the north entrance until six. The steward takes their place by the green awning.'),
  ...(!s.delay?[pick('Put up a sign without checking the turn','repair',{delay:true},'A student reaches the grate and comes straight back. “Then what?” Kemi won’t open a route you haven’t checked.')]:[])
 ]),
 repair:s=>scene(5,'turn','Back at the grate','The sign gave people a direction, but not a usable route. You’ve lost a few minutes. Nobody goes through until the desk approves a route.',[
  pick('Go back and actually check the whole approach','north',{},'Simi takes the unconfirmed sign down while you retrace the path.'),
  pick('Call the library host instead','studio',{},'The host can still offer the studio, but there’s only time for one session.'),
  pick('Postpone and log the access problem','sign',{venue:'postponed',ticket:true},'Kemi logs the gate and the bend together for Friday’s review.')
 ]),
 studio:s=>scene(5,'studio',T[37],T[38],[
  pick('Ask whether a second small session is possible','sign',{venue:'studio',plan:s.delay?'single':'repeat'},s.delay?'The host confirms one 30-seat session. There isn’t time to turn the room around for a second.':'The host confirms two 30-seat sessions and a covered waiting area.'),
  pick('Announce one small session and request a follow-up','sign',{venue:'studio',plan:'single',ticket:true},'The host confirms one 30-seat session and agrees to put a follow-up on the board. No extra places are promised.'),
  pick('Postpone rather than run a smaller programme','sign',{venue:'postponed',ticket:true},'You agree not to advertise the studio. The host asks for a dated postponement notice instead.')
 ]),
 sign:s=>scene(6,'notice',T[42],plan(s)+'\n\nSimi asks, “Who’s going to tell the people who stopped checking their phones?”',[
  pick('Update the group chat and put a notice at the old gate','mic',{way:'both'},s.comms==='pinned'?'Tobi updates the pinned post. Simi replaces the old notice.':s.comms==='relays'?'Both groups share the confirmed plan. Simi replaces the old notice.':'Simi replaces the old notice and Tobi posts your first correction. Some students have already headed home.'),
  pick('Send volunteers to explain the plan in person','mic',{way:'relay'},s.comms==='relays'?'Both groups send someone. You cover the old gate and the library approach.':'Simi covers the old gate. You find one other volunteer, but a student group never hears about the change.'),
  pick('Post the update in the group chat only','mic',{way:'chat'},'The main chat now has the plan. A student with no data keeps reading the old paper sign.')
 ]),
 mic:s=>scene(7,s.venue==='north'?'yard':s.venue==='studio'?'studio':'notice',T[47],(s.venue==='postponed'?'The mic stays in its box. Under the awning, Simi explains the delay.':'The rain goes quiet just as Simi turns on the mic.')+' Someone asks who worked out the route.',[
  pick('Ask if Dara wants to speak','chairs',{credit:s.partner==='solo'?'protected':'shared'},s.partner==='solo'?'Dara chooses to rehearse. She asks you not to name her, and you don’t.':s.venue==='postponed'?'Dara explains the access problem in her own words. She saves her piece for next week.':'Dara gives the access update, then unfolds the first page of her piece.'),
  pick('Thank everyone without naming individuals','chairs',{credit:'protected'},'You thank the people at the desk, the people who checked the route, and everyone who waited. Nobody is put on the spot.'),
  pick('Tell the crowd you saved the event','chairs',{credit:'claimed'},s.venue==='north'?'Kemi reminds you who authorised the entrance and who stayed in the rain to steward it.':'Simi quietly reminds you that no gate opened.')
 ]),
 chairs:s=>scene(8,'yard',T[52],(s.venue==='postponed'?'The last students leave the awning.':'The last chairs are being stacked.')+' '+(s.way==='both'?'Your notice is still taped at the old gate.':'An old arrow still points people towards the west entrance.')+' What should the next team find when they get here?',[
  pick('Log a dated route check with a responsible team','finish',{follow:true},(s.ticket?'The desk dates the existing request.':'Kemi logs a request for the desk and student organisers.')+(s.credit==='claimed'?' You correct the record: “I didn’t do it alone.”':'')),
  pick('Leave a note with tonight’s confirmed details','finish',{follow:false},'You leave the next team something useful, but nobody has agreed to check if it will still be true next week.')
 ])
};
export function chapter(run) {
 const s=run.flags;
 if (gates[run.id]) return gates[run.id](s);
 if (run.id==='week') return scene(8,'desk','One week later',
  s.follow?'The desk and student organisers walk the full route. The gate still needs repair. The new board lists a checked entrance, hours and where to report changes.'+(s.credit==='claimed'?' Simi hands you a pen. “Put everyone’s job down this time.”':'')
   :'Someone took down your arrows. The next volunteer reads your note: “Is this route still the one?” You can only say, “It worked last Friday. Let’s check today.”'+(s.credit==='claimed'?' Simi asks someone else to lead the meeting.':''),[]);
 const id=Number(run.id.slice(-1))-1;
 const paragraphs=[
  'The north entrance stays open until six. From the courtyard you can see the green awning and a student guiding people round the turn.'+(s.credit==='shared'?' Dara finishes the first part of her piece under the light.':' Simi calls the next act.'),
  'The north gate works, but the courtyard doesn’t fill. A message arrives: “I was right there. The notice sent me home.” Simi stacks the unused chairs.',
  'The lift chimes. The room is small enough for everyone to hear without a mic. '+(s.plan==='repeat'?'The last arrivals wait under cover for a confirmed second session.':'There’s only one session. The host gives people a place to check for the next update.')+' '+(s.way==='chat'?'A few people see the message after the doors close.':'A steward tells people what to expect before they come up.'),
  'Simi never turns on the mic. The notice reads POSTPONED, not CANCELLED, and tells people where to find Friday’s update. '+(s.way==='chat'?'One student still shows up holding the old programme.':'Students hear why the programme moved before they head home.')
 ];
 return scene(8,s.venue==='studio'?'studio':s.venue==='north'?'yard':'notice',titles[id],paragraphs[id],[]);
}
export const blank = ()=>({v:1,id:'start',flags:{},history:[],forum:null,response:''});
export function choose(run,i){
 const choice=chapter(run).choices[i];
 if(!choice)return run;
 const flags={...run.flags,...choice.patch};
 const history=[...run.history,{from:run.id,label:choice.label}];
 const forum=choice.next==='forum'?{flags:{...flags},history:[...history],response:choice.response}:run.forum;
 return {v:1,id:choice.next==='finish'?end(flags):choice.next,flags,history,forum,response:choice.response};
}
export const replayForum = (run)=>run.forum?{...blank(),...run.forum,id:'forum',forum:run.forum}:blank();
