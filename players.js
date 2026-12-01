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
  try{const saved=localStorage.getItem('bugpub.guestId');if(saved&&/^bug_[a-z0-9-]{8,80}$/i.test(saved))myId=saved;else localStorage.setItem('bugpub.guestId',myId);}catch{}
  myX = (25+Math.random()*2)/WX;
  myY = (16+Math.random()*2)/WY;
  const restored=restoreUpdatePosition();if(restored&&!blocked(restored.x,restored.y)){myX=restored.x;myY=restored.y;window.addEventListener('bugpub-camera-ready',()=>restoreCameraState(restored),{once:true});}

  // Input starts after registration to avoid moving before identity is resolved.
  loadingStage(40,'Building the tavern…','Preparing room geometry, lighting and camera.','World');await loadingPaint();initCanvas();

  if (SUPABASE_URL === 'YOUR_SUPABASE_PROJECT_URL') {
    addOrUpdatePlayer(myId, myNickname, myEmoji, myX, myY, true);
    setupInput();
    connectionStatus('Offline mode');
    sysMsg('⚠️ Demo mode — add Supabase keys for multiplayer!');
    return;
  }

  try {
    supabaseClient = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON);

    loadingStage(58,'Connecting to the tavern…','Checking your guest identity.','Server');await loadingPaint();await boundedStartup(initChatIdentity(),'Guest authentication');
    // load existing players
    const { data: existing, error: readError } = await boundedStartup(supabaseClient.from('players').select('*').gte('updated_at', new Date(Date.now()-90000).toISOString()),'Player list');
    if (readError) throw readError;
    if (existing) existing.forEach(p => {
      if (p.id !== myId) addOrUpdatePlayer(p.id, p.nickname, p.emoji, p.x, p.y, false);
    });

    // register self
    loadingStage(72,'Finding your place…','Registering your character in the room.','Presence');await loadingPaint();const { error: joinError } = await boundedStartup(supabaseClient.from('players').upsert({
      id: myId, nickname: myNickname, emoji: myEmoji, x: myX, y: myY, updated_at: new Date().toISOString()
    }),'Player registration');
    if (joinError) throw joinError;

    // realtime subscriptions
    supabaseClient.channel('players_ch')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'players' }, onPlayerChange)
      .subscribe(status => connectionStatus(status === 'SUBSCRIBED' ? 'Live' : 'Reconnecting…'));

    loadingStage(85,'Opening social features…','Connecting chat and multiplayer activities.','Chat');await loadingPaint();await boundedStartup(connectChat(),'Chat connection');
    connectActivityAnimations();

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

    // Heartbeat expiry handles refresh/disconnect without a late delete racing the next join.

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
    loadingStage(90,'Starting offline mode…','The server is unavailable or slow. You can still explore locally.','Offline fallback');await loadingPaint();const failedClient=supabaseClient;supabaseClient=null;if(failedClient)try{await boundedStartup(failedClient.removeAllChannels(),'Connection cleanup',2000);}catch{}
    supabaseClient = null;
    connectionStatus('Offline mode');
    sysMsg('⚠️ Could not connect to Supabase. Running in demo mode.');
  }

  loadingStage(96,'Finishing setup…','Spawning your character and enabling movement.','Character spawn');await loadingPaint();addOrUpdatePlayer(myId, myNickname, myEmoji, myX, myY, true);
  updateCount(Object.keys(players).length);
  setupInput();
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
  const dx=(x-e.x)*WX,dy=(y-e.y)*WY;if(Math.hypot(dx,dy)>.005){e.targetHeading=Math.atan2(dx,dy);e.travel=(e.travel||0)+Math.hypot(dx,dy);if(!e.isSelf){e.prevDisplay=e.displayPos||[e.x,e.y];e.displayAt=performance.now();}if(!e.isSelf&&e.pose&&!e.seat){if(!e.freeSit||Math.hypot((x-e.freeSit.x)*WX,(y-e.freeSit.y)*WY)>.25){e.pose='idle';e.freeSit=null;e.gesture=null;}}e.direction=Math.abs(dx)>Math.abs(dy)?(dx>0?'right':'left'):(dy>0?'down':'up');e.lastMotion=performance.now();}
  e.x = x; e.y = y;
  placePlayer(e);
}

function removePlayer(id) {
  const e = players[id];
  if (e) { e.el.remove(); delete players[id]; }
}

function hop(id) {
  const e = players[id]; if (!e) return;
  e.lastMotion=performance.now();
}

/* Activity pose and short gestures are visual-only, never carry chat content. */
const POSES=new Set(['idle','sitting','playing','reading','listening','brewing','writing','warming']);
const GESTURES=new Set(['drinking','eating','rolling','celebrate','stirring','pinning','thinking','stand','jump','dart_throw','rune_flip','fish_cast','fish_reel','fish_catch','dance','dance_goofy','dance_robot','dance_twerk','dance_chicken','dance_disco','dance_moonwalk','dance_worm','wave','clap','laugh','shrug','sleep','sing']);
const ACTIVITY_DURATION={eating:5200,drinking:4100,rolling:1450,celebrate:1800,stirring:3400,pinning:1500,thinking:1900,stand:300,jump:650,dart_throw:1050,rune_flip:650,fish_cast:6100,fish_reel:1100,fish_catch:1800,dance:8200,dance_goofy:8200,dance_robot:8200,dance_twerk:8200,dance_chicken:8200,dance_disco:8200,dance_moonwalk:8200,dance_worm:8200,wave:2400,clap:2600,laugh:2500,shrug:2000,sleep:5500,sing:4200};
const FOOD_PROPS=new Set(['☕','🍵','🍺','🥨','🥪','🍕']);
let activityChannel=null,activityReady=false;
function sendActivity(pose,gesture){if(activityReady&&activityChannel)activityChannel.send({type:'broadcast',event:'pose',payload:{id:myId,pose,gesture,item:gesture?players[myId]?.gestureItem||null:null,seat:players[myId]?.seat||null,freeSit:players[myId]?.freeSit||null,direction:players[myId]?.direction||'down',heading:players[myId]?.targetHeading??0}}).catch(()=>{});}
function setActivityPose(pose='idle',broadcast=true){const p=players[myId];if(!p||!POSES.has(pose))return;if(p.pose!==pose){p.pose=pose;p.poseAt=performance.now();p.gesture=null;if(broadcast)sendActivity(pose,null);}}
function playGesture(id,gesture,item=null){const p=players[id];if(!p||!GESTURES.has(gesture))return;p.gesture=gesture;p.gestureItem=FOOD_PROPS.has(item)?item:null;p.gestureAt=performance.now();if(gesture==='jump')p.jumpAt=p.gestureAt;p.gestureUntil=p.gestureAt+(ACTIVITY_DURATION[gesture]||1600);if(id===myId)sendActivity(p.pose||'idle',gesture);}
function connectActivityAnimations(){activityChannel=supabaseClient.channel('bugpub-activity-v1',{config:{broadcast:{self:false}}});activityChannel.on('broadcast',{event:'pose'},({payload:m})=>{if(!m||m.id===myId||!POSES.has(m.pose))return;const p=players[m.id];if(!p)return;const previousSeat=p.seat;const previousPose=p.pose;const previousAnchor=previousSeat||p.freeSit?playerAnchor(p):null;const previousBlend=seatedWeight(p,performance.now());p.pose=m.pose;p.seat=['sitting','playing'].includes(m.pose)&&OBJECTS.flatMap(seatSlots).some(s=>s.id===m.seat)?m.seat:null;p.freeSit=m.pose==='sitting'&&!p.seat&&Number.isFinite(m.freeSit?.x)&&Number.isFinite(m.freeSit?.y)&&!blocked(m.freeSit.x,m.freeSit.y)?{x:m.freeSit.x,y:m.freeSit.y}:null;if(['up','down','left','right'].includes(m.direction))p.direction=m.direction;if(Number.isFinite(m.heading))p.targetHeading=Math.atan2(Math.sin(m.heading),Math.cos(m.heading));if(previousAnchor&&!p.seat&&!p.freeSit){p.standFrom=previousAnchor;p.standBlend=previousBlend;p.standChair=!!previousSeat;p.standAt=performance.now();}if(p.seat&&previousSeat!==p.seat){p.sitFrom=previousAnchor||[p.x*WX,p.y*WY,0];p.standFrom=null;}if(previousSeat!==p.seat||previousPose!==p.pose)p.poseAt=performance.now();p.gesture=null;if(GESTURES.has(m.gesture))playGesture(m.id,m.gesture,m.item);}).subscribe(s=>{activityReady=s==='SUBSCRIBED';if(activityReady)sendActivity(players[myId]?.pose||'idle',null);});}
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
    if(handleGameKey(e))return;
    if(e.defaultPrevented||e.ctrlKey||e.altKey||e.metaKey||e.isComposing)return;
    if (e.target === document.getElementById('chat-input')) return;
    if (e.target === document.getElementById('board-input')) return;
    if (e.target.matches?.('input,textarea,button,select,iframe,[contenteditable]')) return;
    if (['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','w','a','s','d','W','A','S','D'].includes(e.key)) e.preventDefault();
    if(!['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','w','a','s','d','W','A','S','D'].includes(e.key))return;
    keyboardStation=null;keysDown[e.key] = true;
  });
  window.addEventListener('keyup', e => { keysDown[e.key] = false; });

  window.addEventListener('blur',()=>Object.keys(keysDown).forEach(k=>keysDown[k]=false));
  requestAnimationFrame(animatePlayers);
  let previous = performance.now();
  // movement loop
  (function loop(now = performance.now()) {
    const dt = Math.min(2, Math.max(0,(now-previous)/16.667)); previous = now;
    const locked=!document.getElementById('activity-directory').hidden||!document.getElementById('emote-menu').hidden||!document.getElementById('keyboard-help').hidden||!!activeActivity||!document.getElementById('journal').hidden||document.getElementById('book-reader').style.display==='flex';
    let dx=Number(!!(keysDown.ArrowRight||keysDown.d||keysDown.D))-Number(!!(keysDown.ArrowLeft||keysDown.a||keysDown.A));
    let dy=Number(!!(keysDown.ArrowDown||keysDown.s||keysDown.S))-Number(!!(keysDown.ArrowUp||keysDown.w||keysDown.W));
    if(dx||dy){const a=camera.angle,c=Math.cos(a),s=Math.sin(a),u=dx,v=pov==='overhead'?dy/camera.tilt:dy;if(pov==='third'&&(u||v>0)){const self=players[myId];if(self)self.chaseHoldUntil=now+260;}dx=u*c+v*s;dy=-u*s+v*c;}
    if(!locked&&(dx||dy)){endActivityCamera();if(seatedAt){standUp();requestAnimationFrame(loop);return;}if(seatTransitionActive(players[myId],now)){requestAnimationFrame(loop);return;}const self=players[myId];if(self&&Object.hasOwn(SOCIAL_EMOTES,self.gesture)){self.gesture=null;self.gestureUntil=0;sendActivity(self.pose||'idle',null);}cancelWalk();const length=Math.hypot(dx,dy),x=myX+dx/length*.085*dt/WX,y=myY+dy/length*.085*dt/WY;const ox=myX,oy=myY;if(clearSegment(myX,myY,x,myY))myX=x;if(clearSegment(myX,myY,myX,y))myY=y;if(myX!==ox||myY!==oy){moveSelf();if(pov==='first'){const self=players[myId];if(self)self.targetHeading=camera.angle-Math.PI;}}}
    else if(!locked&&walkTarget&&!seatTransitionActive(players[myId],now))advanceWalk(dt);
    requestAnimationFrame(loop);
  })();
}

let positionTail;
function moveSelf() {
  myX = clamp(myX, 0, 100); myY = clamp(myY, 0, 100);
  addOrUpdatePlayer(myId, myNickname, myEmoji, myX, myY, true);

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