/* ================================================================
   players.js — Supabase connection, player state, movement
   ================================================================
   SETUP: Replace the two lines below with your credentials.
================================================================ */
const SUPABASE_URL  = 'https://qxibcwgvvltrjfknsufv.supabase.co';
const SUPABASE_ANON = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InF4aWJjd2d2dmx0cmpma25zdWZ2Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODIzMzE4NjcsImV4cCI6MjA5NzkwNzg2N30.bvYDhmLPJegpJvTmID3flY3ph5ccA6UMHzsVLeaBuos';

/* shared player state (used by all modules) */
let myId       = null;
let myNickname = null;
let myEmoji    = null;
let myX        = 50;
let myY        = 50;

let supabaseClient = null;
const players      = Object.create(null);   // { id: { nick, emoji, x, y, el, em } }
const keysDown     = {};
const bubbleTimers = Object.create(null);

const STEP         = 2.5;
function connectionStatus(text) { document.getElementById('connection-status').textContent = text; }
const BUBBLE_TTL   = 5000;
const SYNC_MS      = 150;
let   lastSyncTime = 0;

/* ----------------------------------------------------------------
   initPub — called after the user completes onboarding
---------------------------------------------------------------- */
async function initPub() {
  myId = 'bug_' + (globalThis.crypto?.randomUUID?.() || Math.random().toString(36).slice(2));
  myX = 40 + Math.random()*8;
  myY = 78 + Math.random()*5;

  // canvas + render loop started in game.js
  initCanvas();
  setupInput();

  if (SUPABASE_URL === 'YOUR_SUPABASE_PROJECT_URL') {
    addOrUpdatePlayer(myId, myNickname, myEmoji, myX, myY, true);
    connectionStatus('Offline mode');
    sysMsg('⚠️ Demo mode — add Supabase keys for multiplayer!');
    return;
  }

  try {
    supabaseClient = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON);

    // load existing players
    const { data: existing, error: readError } = await supabaseClient.from('players').select('*').gte('updated_at', new Date(Date.now()-90000).toISOString());
    if (readError) throw readError;
    if (existing) existing.forEach(p => {
      if (p.id !== myId) addOrUpdatePlayer(p.id, p.nickname, p.emoji, p.x, p.y, false);
    });

    // register self
    const { error: joinError } = await supabaseClient.from('players').upsert({
      id: myId, nickname: myNickname, emoji: myEmoji, x: myX, y: myY, updated_at: new Date().toISOString()
    });
    if (joinError) throw joinError;

    // load chat history
    const { data: hist } = await supabaseClient
      .from('messages').select('*')
      .order('created_at', { ascending: false }).limit(20);
    if (hist) hist.reverse().forEach(m => appendChat(m.player_id, m.nickname, m.emoji, m.content));

    // realtime subscriptions
    supabaseClient.channel('players_ch')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'players' }, onPlayerChange)
      .subscribe(status => connectionStatus(status === 'SUBSCRIBED' ? 'Live' : 'Reconnecting…'));

    supabaseClient.channel('messages_ch')
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'messages' }, pl => {
        const m = pl.new;
        if (m.player_id === myId) return;
        appendChat(m.player_id, m.nickname, m.emoji, m.content);
        showBubble(m.player_id, m.content);
      }).subscribe();

    // subscribe to notice board
    supabaseClient.channel('notes_ch')
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'notes' }, pl => {
        renderNote(pl.new);
      }).subscribe();

    // subscribe to dice scores
    supabaseClient.channel('dice_ch')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'dice_scores' }, () => {
        loadDiceLeaderboard();
      }).subscribe();

    window.addEventListener('beforeunload', async () => {
      await supabaseClient.from('players').delete().eq('id', myId);
    });

    setInterval(async () => {
      if (!supabaseClient) return;
      const {error} = await supabaseClient.from('players').update({updated_at:new Date().toISOString()}).eq('id',myId);
      if (error) connectionStatus('Sync error');
      const {data} = await supabaseClient.from('players').select('id').gte('updated_at',new Date(Date.now()-90000).toISOString());
      if (data) {const active = new Set(data.map(p=>p.id)); Object.keys(players).forEach(id=>{if(id!==myId&&!active.has(id))removePlayer(id)});updateCount(Object.keys(players).length);}
    },20000);
    updateCount(Object.keys(players).length + 1);
    sysMsg(`🍺 ${myNickname} scuttled into the pub!`);
  } catch (err) {
    console.error('Supabase connection error:', err);
    if (supabaseClient) await supabaseClient.removeAllChannels();
    supabaseClient = null;
    connectionStatus('Offline mode');
    sysMsg('⚠️ Could not connect to Supabase. Running in demo mode.');
  }

  addOrUpdatePlayer(myId, myNickname, myEmoji, myX, myY, true);
  updateCount(Object.keys(players).length);
}

/* ----------------------------------------------------------------
   Player DOM sprite management
---------------------------------------------------------------- */
function addOrUpdatePlayer(id, nick, emoji, x, y, isSelf) {
  const room = document.getElementById('pub-room');
  let e = players[id];
  if (!e) {
    const el = document.createElement('div');
    el.className = 'player'; el.id = 'p_' + id;
    const ne = document.createElement('div');
    ne.className = 'player-name' + (isSelf ? ' is-self' : '');
    ne.textContent = nick;
    const em = document.createElement('div');
    em.className = 'player-emoji'; em.appendChild(makeBugSprite(emoji));
    el.appendChild(ne); el.appendChild(em);
    room.appendChild(el);
    e = { id, nick, emoji, x, y, el, em, isSelf };
    players[id] = e;
  }
  e.x = x; e.y = y;
  e.el.style.left = x + '%';
  e.el.style.top  = y + '%';
  e.el.style.zIndex = String(10+Math.floor(y));
}

function removePlayer(id) {
  const e = players[id];
  if (e) { e.el.remove(); delete players[id]; }
}

function hop(id) {
  const e = players[id]; if (!e) return;
  e.em.classList.remove('moving');
  void e.em.offsetWidth;
  e.em.classList.add('moving');
}

/* Play a gesture animation on a player's emoji */
function playGesture(id, gesture) {
  const e = players[id]; if (!e) return;
  e.em.classList.remove('drinking', 'eating', 'moving');
  void e.em.offsetWidth;
  e.em.classList.add(gesture);
  setTimeout(() => e.em.classList.remove(gesture), 2000);
}

function onPlayerChange({ eventType: et, new: p, old }) {
  if (et === 'INSERT' && p.id !== myId) {
    addOrUpdatePlayer(p.id, p.nickname, p.emoji, p.x, p.y, false);
    sysMsg(`🐞 ${p.nickname} crawled into the pub`);
  } else if (et === 'UPDATE' && p.id !== myId) {
    const was = players[p.id] ? {x:players[p.id].x,y:players[p.id].y} : null;
    addOrUpdatePlayer(p.id, p.nickname, p.emoji, p.x, p.y, false);
    if (was && (was.x !== p.x || was.y !== p.y)) hop(p.id);
  } else if (et === 'DELETE') {
    const g = players[old.id];
    if (g) { sysMsg(`👋 ${g.nick} left the pub`); removePlayer(old.id); }
  }
  updateCount(Object.keys(players).length);
}

/* ----------------------------------------------------------------
   Input — keyboard + click-to-move
---------------------------------------------------------------- */
function setupInput() {
  document.getElementById('pub-room').focus();

  window.addEventListener('keydown', e => {
    if (e.target === document.getElementById('chat-input')) return;
    if (e.target === document.getElementById('board-input')) return;
    if (e.target.matches?.('input,textarea,button,iframe,[contenteditable]')) return;
    if (['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','w','a','s','d','W','A','S','D'].includes(e.key)) e.preventDefault();
    keysDown[e.key] = true;
  });
  window.addEventListener('keyup', e => { keysDown[e.key] = false; });

  window.addEventListener('blur',()=>Object.keys(keysDown).forEach(k=>keysDown[k]=false));
  let previous = performance.now();
  // movement loop
  (function loop(now = performance.now()) {
    const dt = Math.min(2, Math.max(0,(now-previous)/16.667)); previous = now;
    const ox=myX, oy=myY;
    let moved = false;
    if (keysDown['ArrowUp']    || keysDown['w'] || keysDown['W']) { myY -= STEP * .35 * dt; moved = true; }
    if (keysDown['ArrowDown']  || keysDown['s'] || keysDown['S']) { myY += STEP * .35 * dt; moved = true; }
    if (keysDown['ArrowLeft']  || keysDown['a'] || keysDown['A']) { myX -= STEP * .35 * dt; moved = true; }
    if (keysDown['ArrowRight'] || keysDown['d'] || keysDown['D']) { myX += STEP * .35 * dt; moved = true; }
    if(moved) {walkTarget=null; if(blocked(myX,oy))myX=ox; if(blocked(myX,myY))myY=oy; if(myX!==ox||myY!==oy)moveSelf();}
    else if(walkTarget) advanceWalk(dt);
    requestAnimationFrame(loop);
  })();
}

let positionTail;
function moveSelf() {
  myX = clamp(myX, 2, 98); myY = clamp(myY, 5, 98);
  addOrUpdatePlayer(myId, myNickname, myEmoji, myX, myY, true);
  const nowHop=performance.now(); if(!players[myId].lastHop || nowHop-players[myId].lastHop>260){hop(myId);players[myId].lastHop=nowHop;}
  const now = Date.now();
  clearTimeout(positionTail); if(supabaseClient) positionTail=setTimeout(()=>{if(supabaseClient) supabaseClient.from('players').update({x:myX,y:myY,updated_at:new Date().toISOString()}).eq('id',myId).then(({error})=>{if(error)connectionStatus('Sync error')});},180);
  if (supabaseClient && now - lastSyncTime > SYNC_MS) {
    lastSyncTime = now;
    supabaseClient.from('players')
      .update({ x: myX, y: myY, updated_at: new Date().toISOString() })
      .eq('id', myId).then(({error}) => {if(error) connectionStatus('Sync error');});
  }
}

/* ── helpers ── */
function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
function updateCount(n) { if(typeof renderPresence==='function')renderPresence(); document.getElementById('online-count').textContent = `🟢 ${n} online`; }