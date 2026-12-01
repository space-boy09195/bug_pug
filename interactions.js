/* ================================================================
   interactions.js
   Handles: bar drink/eat, dice game, notice board,
            bookshelf reader, cauldron stir, music box
================================================================ */

/* ── shared helper ── */
function escapeMarkup(value){return String(value ?? '').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));}
function closeAllPopups() {
  endActivityCamera();
  document.querySelectorAll('.popup').forEach(p => p.style.display = 'none');
  activeActivity=null;
  standUp();setActivityPose('idle');
  Object.keys(keysDown).forEach(k=>keysDown[k]=false);
  if(players[myId])roomFocus();
}
function closeBook() {
  setActivityPose('idle');
  document.getElementById('book-reader').style.display = 'none';
  document.getElementById('book-frame').src = '';
}

/* ================================================================
   BAR — Drink / Eat gestures
================================================================ */
const DRINK_LINES = [
  'orders a Dark Mode Stout 🍺',
  'sips a Recursive Ale 🍺',
  'downs a pint of Legacy Code Porter 🍺',
  'chugs a Segmentation Fault IPA 🍺',
  'requests "something strong" after a prod deploy 🍺',
];
const EAT_LINES = [
  'munches on Pixel Pretzels 🥨',
  'devours a Stack Overflow Sandwich 🥪',
  'snacks on Crunchy Callback Chips 🍟',
  'enjoys the Mystery Bug Stew 🍲',
  'eats a slice of Deploy Day Pizza 🍕',
];

function barAction(type) {
  if(!interactionAllowed('bar'))return;
  const lines = type === 'drink' ? DRINK_LINES : EAT_LINES;
  const line  = lines[Math.floor(Math.random() * lines.length)];
  const gesture = type === 'drink' ? 'drinking' : 'eating';

  // animate local player
  playGesture(myId, gesture);
  showBubble(myId, type === 'drink' ? '🍺 *glug glug*' : '🍖 *nom nom*');

  document.getElementById('bar-receipt').textContent='Served! '+line;
}

/* ================================================================
   DICE GAME — Binary Dice (roll two d6, track scores per session)
================================================================ */
let diceRolling = false;
let myDiceScore = null;

function rollDice() {
  if (!interactionAllowed('table2')||diceRolling) return;
  diceRolling = true;document.getElementById('dice-roll').disabled=true;document.getElementById('dice-reset').disabled=true;
  playGesture(myId,'rolling');

  const d1el = document.getElementById('die1');
  const d2el = document.getElementById('die2');
  d1el.classList.add('rolling'); d2el.classList.add('rolling');
  document.getElementById('dice-status').textContent = 'Rolling…';
  document.getElementById('dice-score').textContent  = '';

  // animate for 600ms then resolve
  let ticks = 0;
  const interval = setInterval(() => {
    d1el.textContent = 1 + Math.floor(Math.random()*6);
    d2el.textContent = 1 + Math.floor(Math.random()*6);
    ticks++;
    if (ticks >= 10) {
      clearInterval(interval);
      const r1 = 1 + Math.floor(Math.random()*6);
      const r2 = 1 + Math.floor(Math.random()*6);
      d1el.textContent = r1; d2el.textContent = r2;
      d1el.classList.remove('rolling'); d2el.classList.remove('rolling');
      myDiceScore = r1 + r2;
      document.getElementById('dice-score').textContent = `Total: ${myDiceScore}`;
      document.getElementById('dice-status').textContent = myDiceScore >= 10 ? '🎉 Big roll!' : myDiceScore <= 3 ? '😬 Rough luck…' : 'Not bad!';
      diceRolling = false;document.getElementById('dice-roll').disabled=false;document.getElementById('dice-reset').disabled=false;
      updatePersonalBest(myDiceScore);
      if(interactionAllowed('table2')&&myDiceScore>=10)playGesture(myId,'celebrate');

      // save score
      if (supabaseClient) {
        supabaseClient.from('dice_scores').upsert({
          player_id: myId, nickname: myNickname, emoji: myEmoji, score: personalBest
        }, { onConflict: 'player_id' }).then(() => loadDiceLeaderboard());
      } else {
        loadDiceLeaderboard();
      }
      sysMsg(`🎲 ${escapeMarkup(myNickname)} rolled ${r1} + ${r2} = ${myDiceScore}!`);
    }
  }, 60);
}

function resetDice() {
  if(diceRolling) return;
  document.getElementById('die1').textContent = '?';
  document.getElementById('die2').textContent = '?';
  document.getElementById('dice-score').textContent  = '';
  document.getElementById('dice-status').textContent = 'Roll the dice — highest total wins!';
  myDiceScore = null;loadDiceLeaderboard();
}

async function loadDiceLeaderboard() {
  const board = document.getElementById('dice-leaderboard');
  if (!supabaseClient) {
    if (personalBest > 0) {
      board.innerHTML = `<h4>🏆 SCOREBOARD</h4><div class="dice-entry"><span class="winner">${escapeMarkup(myEmoji)} ${escapeMarkup(myNickname)}</span><span>${personalBest}</span></div>`;
    }
    return;
  }
  const { data } = await supabaseClient
    .from('dice_scores').select('*').order('score', { ascending: false }).limit(8);
  if (!data || !data.length) { board.textContent = 'No scores available yet.'; return; }
  board.innerHTML = '<h4>🏆 SCOREBOARD</h4>' + data.map((row, i) =>
    `<div class="dice-entry">
      <span class="${i===0?'winner':''}">${escapeMarkup(row.emoji)} ${escapeMarkup(row.nickname)}${i===0?' 👑':''}</span>
      <span>${escapeMarkup(row.score)}</span>
    </div>`
  ).join('');
}

/* ================================================================
   NOTICE BOARD — Pin notes (stored in Supabase `notes` table)
================================================================ */
async function loadBoardNotes() {
  const container = document.getElementById('board-notes');
  container.innerHTML = '';

  if (!supabaseClient) {
    container.innerHTML = '<p style="color:var(--mist);font-size:15px">Connect Supabase to save notes!</p>';
    return;
  }
  const { data } = await supabaseClient
    .from('notes').select('*').order('created_at', { ascending: false }).limit(30);
  if(data) data.reverse().forEach(n=>renderNote(n));
  if(!data?.length)container.textContent='No notes available yet.';
}

function renderNote(note) {
  const container = document.getElementById('board-notes');
  if (!container) return;
  if(note.id&&[...container.children].some(el=>el.dataset.noteId===String(note.id)))return;
  if(!container.children.length)container.textContent='';const div = document.createElement('div');
  div.className = 'board-note';if(note.id)div.dataset.noteId=String(note.id);
  const time = new Date(note.created_at).toLocaleString([], {
    month:'short', day:'numeric', hour:'2-digit', minute:'2-digit'
  });
  div.innerHTML = `
    <div>${escapeMarkup(note.content)}</div>
    <div class="note-meta">📌 <span class="note-author">${escapeMarkup(note.emoji)} ${escapeMarkup(note.nickname)}</span> · ${time}</div>
  `;
  container.insertBefore(div, container.firstChild);
}

async function pinNote() {
  if(!interactionAllowed('board'))return;
  const inp  = document.getElementById('board-input');
  const text = inp.value.trim();
  if (!text||text.length>120||inp.disabled) return;
  inp.disabled=true;playGesture(myId,'pinning');

  if (!supabaseClient) {
    // demo mode — just render locally
    renderNote({ content: text, nickname: myNickname, emoji: myEmoji, created_at: new Date().toISOString() });
    inp.value='';inp.disabled=false;updateNoteCount();document.getElementById('board-status').textContent='Local note only (offline).';return;
  }
  const {error} = await supabaseClient.from('notes').insert({
    player_id: myId, nickname: myNickname, emoji: myEmoji, content: text
  });
  inp.disabled=false;if(error){document.getElementById('board-status').textContent='Could not save. Try again.';}else{inp.value='';updateNoteCount();document.getElementById('board-status').textContent='Note pinned.';await loadBoardNotes();}
  // renderNote will be called via realtime subscription
}

/* ================================================================
   BOOKSHELF — Book catalogue + iframe reader
   Add books by dropping HTML files in the books/ folder and
   adding entries to the BOOKS array below.
================================================================ */
const BOOKS = [
  {
    title:  'The Art of the Debug',
    author: 'B. Ugsworth',
    emoji:  '🔴',
    file:   'books/art-of-debug.html',
    desc:   'A practical guide to staring at code until it confesses.',
  },
  {
    title:  'Clean Code & Dark Magic',
    author: 'R. C. Martin (the other one)',
    emoji:  '🟣',
    file:   'books/clean-code-dark-magic.html',
    desc:   'Refactoring spells and incantations for the modern developer.',
  },
  {
    title:  'Recursion for Adventurers',
    author: 'A. Nonymous',
    emoji:  '🔵',
    file:   'books/recursion.html',
    desc:   'See: Recursion for Adventurers.',
  },
  {
    title:  'The Night Owl\'s Git Guide',
    author: 'C. Heckout',
    emoji:  '🟢',
    file:   'books/git-guide.html',
    desc:   'Commit messages, branches, and midnight merge conflicts.',
  },
  // ── ADD YOUR OWN BOOKS HERE ──
  // {
  //   title:  'My Book Title',
  //   author: 'Author Name',
  //   emoji:  '🟡',
  //   file:   'books/my-book.html',
  //   desc:   'Short description.',
  // },
];

function loadBookshelf() {
  const container = document.getElementById('shelf-books');
  container.innerHTML = '';
  const search=document.getElementById('book-search').value.trim().toLowerCase();
  const matches=BOOKS.filter(b=>(b.title+' '+b.author+' '+b.desc).toLowerCase().includes(search));
  if(!matches.length)container.textContent='No matching books.';
  matches.forEach(book => {
    const el = document.createElement('button');el.type='button';
    el.className = 'shelf-book';
    el.innerHTML = `
      <div class="book-spine">${book.emoji}</div>
      <div class="book-info">
        <div class="book-title">${book.title}</div>
        <div class="book-author">by ${book.author}</div><div class="book-description">${book.desc}</div><span class="read-link">Read book →</span>
      </div>
    `;
    el.title = book.desc;
    el.onclick = () => openBook(book);
    container.appendChild(el);
  });
}

function openBook(book) {
  if(!interactionAllowed('shelf'))return;
  closeAllPopups();setActivityPose('reading');
  document.getElementById('book-reader-title').textContent = book.emoji + ' ' + book.title;
  document.getElementById('book-frame').src = book.file;
  document.getElementById('book-reader').style.display = 'flex';
  sysMsg(`📖 ${escapeMarkup(myNickname)} is reading "${book.title}"`);
}

/* ================================================================
   CAULDRON — Stir to trigger bubble burst
================================================================ */
const CAULDRON_MSGS = [
  'The brew reacts violently. A frog appears briefly, then disappears.',
  'A face forms in the bubbles and whispers "have you tried turning it off and on again?"',
  'The liquid turns a deeper green. You smell like npm install now.',
  'The cauldron gurgles. It outputs: undefined.',
  'Something stirs back. The cauldron liked it.',
  'The brew bubbles faster. A commit message floats to the surface: "fix: stuff".',
];
let cauldronMsgIndex = 0;

function stirCauldron() {
  if(!interactionAllowed('cauldron'))return;
  // trigger extra bubbles in canvas
  playGesture(myId,'stirring');
  cauldronBubbling = true;
  setTimeout(() => { cauldronBubbling = false; }, 3000);

  const msg = CAULDRON_MSGS[cauldronMsgIndex % CAULDRON_MSGS.length];
  cauldronMsgIndex++;
  document.getElementById('cauldron-msg').textContent = document.getElementById('brew-ingredient').value+': '+msg;
  sysMsg(`🫕 ${escapeMarkup(myNickname)} stirred the cauldron… ${msg}`);
}
const MENU=[['☕','Midnight Coffee','Dark roast for late-night debugging','drink'],['🍵','Recursive Tea','A comforting herbal infusion','drink'],['🍺','Root Beer','Frothy virtual refreshment','drink'],['🥨','Pixel Pretzels','Warm and crunchy','eat'],['🥪','Stack Sandwich','Layered with goodness','eat'],['🍕','Deploy Pizza','A slice after a successful release','eat']];
function orderItem(item){if(!interactionAllowed('bar'))return;const p=players[myId],receipt=document.getElementById('bar-receipt');if(p&&['eating','drinking'].includes(p.gesture)&&performance.now()<p.gestureUntil){receipt.textContent='Finish your current refreshment first.';return;}const gesture=item[3]==='drink'?'drinking':'eating';playGesture(myId,gesture,item[0]);if(autoActivityCamera&&!activityShot)beginActivityCamera(OBJECTS.find(o=>o.id==='bar'));showBubble(myId,item[0]+' '+item[1]);receipt.textContent=(gesture==='eating'?'Eating: ':'Drinking: ')+item[1];const started=p?.gestureAt;setTimeout(()=>{if(interactionAllowed('bar')&&players[myId]?.gestureAt===started)receipt.textContent='Finished '+item[1]+' • Order another whenever you like.';},ACTIVITY_DURATION[gesture]);}
function selectMenuTab(tab){document.querySelectorAll('[data-menu-tab]').forEach(b=>b.classList.toggle('selected',b.dataset.menuTab===tab));document.getElementById('drink-menu').hidden=tab!=='drinks';document.getElementById('food-menu').hidden=tab!=='food';}
function initMenu(){for(const item of MENU){const b=document.createElement('button');b.className='menu-item';b.innerHTML='<span class="menu-icon">'+item[0]+'</span><span><strong>'+item[1]+'</strong><small>'+item[2]+'</small></span><span class="menu-action">Order</span>';b.onclick=()=>orderItem(item);document.getElementById(item[3]==='drink'?'drink-menu':'food-menu').append(b);}}
let personalBest=0;try{personalBest=Number(localStorage.getItem('bugpub.diceBest'))||0;}catch{}
function updatePersonalBest(score){personalBest=Math.max(personalBest,score);document.getElementById('dice-best').textContent='Personal best: '+(personalBest||'—');try{localStorage.setItem('bugpub.diceBest',String(personalBest));}catch{}}
const TRIVIA=[['Which Git command creates a local commit?',['git push','git commit','git clone'],1,'git commit records staged changes locally.'],['What does CSS primarily control?',['Database rows','Visual presentation','Network routing'],1,'CSS styles the layout and appearance.'],['Which value represents a missing object in JavaScript?',['null','true','42'],0,'null represents an intentional absence of a value.'],['What is a function calling itself called?',['Caching','Recursion','Compilation'],1,'Recursion repeats a problem through self-calls.'],['Which HTTP status means not found?',['200','404','201'],1,'404 indicates a requested resource was not found.']];
let triviaIndex=0,triviaCorrect=0,triviaAnswered=false;
function selectGame(game){if(!interactionAllowed('table2'))return;document.querySelectorAll('[data-game]').forEach(b=>b.classList.toggle('selected',b.dataset.game===game));document.getElementById('dice-panel').hidden=game!=='dice';document.getElementById('trivia-panel').hidden=game!=='trivia';}
function renderTrivia(){const q=TRIVIA[triviaIndex];triviaAnswered=false;document.getElementById('trivia-score').textContent='Question '+(triviaIndex+1)+' / '+TRIVIA.length+' • '+triviaCorrect+' correct';document.getElementById('trivia-question').textContent=q[0];document.getElementById('trivia-feedback').textContent='';document.getElementById('trivia-next').disabled=true;document.getElementById('trivia-next').textContent=triviaIndex===TRIVIA.length-1?'Play again':'Next question';const a=document.getElementById('trivia-answers');a.replaceChildren();q[1].forEach((v,i)=>{const b=document.createElement('button');b.className='menu-item';b.textContent=v;b.onclick=()=>{if(triviaAnswered||!interactionAllowed('table2'))return;triviaAnswered=true;playGesture(myId,i===q[2]?'celebrate':'thinking');if(i===q[2])triviaCorrect++;[...a.children].forEach((el,j)=>{el.disabled=true;el.classList.toggle('correct',j===q[2]);el.classList.toggle('incorrect',j===i&&i!==q[2]);});document.getElementById('trivia-feedback').textContent=(i===q[2]?'Correct! ':'Not quite. ')+q[3];document.getElementById('trivia-score').textContent='Question '+(triviaIndex+1)+' / '+TRIVIA.length+' • '+triviaCorrect+' correct';document.getElementById('trivia-next').disabled=false;};a.append(b);});}
function nextTrivia(){if(!triviaAnswered||!interactionAllowed('table2'))return;triviaIndex++;if(triviaIndex===TRIVIA.length){triviaIndex=0;triviaCorrect=0;}renderTrivia();}
function updateNoteCount(){document.getElementById('note-count').textContent=document.getElementById('board-input').value.length+' / 120';}
function loadMusic(){if(!interactionAllowed('music'))return;const frame=document.getElementById('spotify-frame');if(!frame.getAttribute('src'))frame.src='https://open.spotify.com/embed/playlist/37i9dQZF1DX5trt9i14X7j?theme=0';frame.hidden=false;document.getElementById('load-music').hidden=true;}
window.addEventListener('DOMContentLoaded',()=>{initMenu();renderTrivia();updatePersonalBest(0);document.getElementById('book-search').addEventListener('input',loadBookshelf);document.getElementById('board-input').addEventListener('input',updateNoteCount);document.getElementById('notice-form').addEventListener('submit',e=>{e.preventDefault();pinNote();});});
