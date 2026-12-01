/* Collision-aware navigation. All coordinates use a 32 × 20 world grid. */
let walkTarget=null,route=[],pendingActivity=null,activeActivity=null;
const SOLIDS=[[6,1,14,3],[1,5,3,7],[23,2,3,3],[27,5,4,6],[3,9,7,5],[16,9,7,5],[27,13,4,5],[1,13,3,4],[3,15,5,4]];
const BODY_RADIUS=.22;
function blocked(x,y){const tx=x*32/100,ty=y*20/100;if(tx<.5||tx>31.5||ty<1||ty>19.5)return true;return SOLIDS.some(([a,b,w,h])=>tx+BODY_RADIUS>a&&tx-BODY_RADIUS<a+w&&ty+BODY_RADIUS>b&&ty-BODY_RADIUS<b+h);}
function navNotice(s){document.getElementById('navigation-status').textContent=s;}
function cancelWalk(){route=[];walkTarget=null;pendingActivity=null;}
function clearSegment(ax,ay,bx,by){const steps=Math.max(1,Math.ceil(Math.hypot((bx-ax)*.32,(by-ay)*.2)/.12));for(let i=1;i<=steps;i++){if(blocked(ax+(bx-ax)*i/steps,ay+(by-ay)*i/steps))return false;}return true;}
function findRoute(x,y){
 if(blocked(x,y))return null;
 const key=(a,b)=>b*32+a, center=k=>({x:(k%32+.5)*100/32,y:(Math.floor(k/32)+.5)*100/20});
 const sx=Math.floor(myX*.32),sy=Math.floor(myY*.2),gx=Math.floor(x*.32),gy=Math.floor(y*.2),start=key(sx,sy),goal=key(gx,gy);
 if(clearSegment(myX,myY,x,y))return [{x,y}];
 const sc=center(start),gc=center(goal);if(!clearSegment(myX,myY,sc.x,sc.y)||!clearSegment(gc.x,gc.y,x,y))return null;
 const q=[start],prev=new Map([[start,null]]);
 for(let i=0;i<q.length&&!prev.has(goal);i++){const k=q[i],a=k%32,b=Math.floor(k/32);for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]]){const nx=a+dx,ny=b+dy,n=key(nx,ny);if(nx<0||nx>=32||ny<0||ny>=20||prev.has(n))continue;const p=center(k),v=center(n);if(!clearSegment(p.x,p.y,v.x,v.y))continue;prev.set(n,k);q.push(n);}}
 if(!prev.has(goal))return null;const result=[];for(let k=goal;k!==start;k=prev.get(k))result.unshift(center(k));return [sc,...result,{x,y}];
}
function setWalkTarget(x,y){cancelWalk();const path=findRoute(x,y);if(!path){navNotice('That spot is blocked. Choose an open floor tile.');return false;}route=path;walkTarget=route.shift();navNotice('Walking…');return true;}
function distanceToObject(o){const x=myX*.32,y=myY*.2;return Math.hypot(Math.max(o.x-x,0,x-o.x-o.w),Math.max(o.y-y,0,y-o.y-o.h));}
function requestActivity(o){if(!o||!players[myId])return;closeAllPopups();cancelWalk();if(distanceToObject(o)<=1.05){openActivity(o);return;}
 const candidates=[];for(let y=1;y<20;y++)for(let x=0;x<32;x++){const tx=x+.5,ty=y+.5,d=Math.hypot(Math.max(o.x-tx,0,tx-o.x-o.w),Math.max(o.y-ty,0,ty-o.y-o.h));if(d<=1.05&&!blocked(tx*100/32,ty*5)){const path=findRoute(tx*100/32,ty*5);if(path){let len=0,px=myX,py=myY;for(const p of path){len+=Math.hypot((p.x-px)*.32,(p.y-py)*.2);px=p.x;py=p.y;}candidates.push({path,len});}}}
 candidates.sort((a,b)=>a.len-b.len);if(!candidates.length){navNotice('No clear path to this activity.');return;}route=candidates[0].path;walkTarget=route.shift();pendingActivity=o;navNotice('Walking to '+o.label.replace(/^\S+\s/,'').toLowerCase()+'…');
}
function advanceWalk(dt){const t=walkTarget;if(!t)return;const dx=(t.x-myX)*.32,dy=(t.y-myY)*.2,d=Math.hypot(dx,dy),step=.085*dt;const x=d<=step?t.x:myX+dx/d*step/.32,y=d<=step?t.y:myY+dy/d*step/.2;if(!clearSegment(myX,myY,x,y)){cancelWalk();navNotice('Path blocked.');return;}myX=x;myY=y;moveSelf();if(d<=step){walkTarget=route.shift()||null;if(!walkTarget){const o=pendingActivity;pendingActivity=null;navNotice('Ready • choose an activity');if(o&&distanceToObject(o)<=1.05)openActivity(o);}}}
function openActivity(o){if(distanceToObject(o)>1.05)return;recordVisit(o.id);activeActivity=o.id;navNotice('At '+o.label.replace(/^\S+\s/,''));if(o.popup){const pop=document.getElementById(o.popup);pop.style.display='flex';pop.querySelector('button')?.focus();if(o.id==='board')loadBoardNotes();if(o.id==='shelf')loadBookshelf();if(o.id==='table2')loadDiceLeaderboard();}else{activeActivity=null;navNotice({fire:'The hearth is warm and welcoming.',barrel:'A dusty barrel of legacy code.',table1:'You rest beside the corner table.'}[o.id]||'Ready');}}
function interactionAllowed(id){const o=OBJECTS.find(v=>v.id===id);return !!o&&activeActivity===id&&distanceToObject(o)<=1.05;}
const VISITS={bar:'Order at the bar',fire:'Warm by the hearth',shelf:'Discover the library',barrel:'Inspect the legacy barrel',board:'Visit the notice board',table1:'Rest at the corner table',table2:'Find the game table',cauldron:'Explore the cauldron',music:'Discover the music box'};
let memories=new Set();try{memories=new Set(JSON.parse(localStorage.getItem('bugpub.visits')||'[]'))}catch{}
function recordVisit(id){if(!VISITS[id]||memories.has(id))return;memories.add(id);try{localStorage.setItem('bugpub.visits',JSON.stringify([...memories]))}catch{}renderJournal();sysMsg('✦ Journal unlocked: '+VISITS[id]);}
function renderJournal(){document.getElementById('journal-count').textContent=Object.keys(VISITS).filter(id=>memories.has(id)).length+' / 9 discovered';document.getElementById('journal-progress').value=Object.keys(VISITS).filter(id=>memories.has(id)).length;const list=document.getElementById('journal-items');list.replaceChildren();for(const [id,label] of Object.entries(VISITS)){const row=document.createElement('div');row.textContent=(memories.has(id)?'✓ ':'○ ')+label;row.className=memories.has(id)?'done':'';list.append(row);}}
function renderPresence(){const list=document.getElementById('presence-list');list.replaceChildren();Object.values(players).slice(0,8).forEach(p=>{const el=document.createElement('button');el.type='button';el.textContent=p.emoji+' '+p.nick+(p.isSelf?' (you)':'');el.disabled=p.isSelf;el.onclick=()=>openWhisper(p.id);list.append(el);});if(typeof refreshRecipients==='function')refreshRecipients();}
function initTavern(){document.getElementById('profile-name').textContent=myNickname;document.getElementById('profile-role').textContent=BUG_NAMES[myEmoji];document.getElementById('profile-sprite').replaceChildren(makeBugSprite(myEmoji));renderJournal();document.getElementById('journal-toggle').onclick=()=>{cancelWalk();closeAllPopups();document.getElementById('journal').hidden=!document.getElementById('journal').hidden;};document.getElementById('journal-close').onclick=()=>document.getElementById('journal').hidden=true;document.querySelectorAll('[data-place]').forEach(b=>b.onclick=()=>{const o=OBJECTS.find(o=>o.id===b.dataset.place);if(!o)return;document.getElementById('journal').hidden=true;requestActivity(o);});window.addEventListener('keydown',e=>{if(e.key==='Escape'){cancelWalk();closeAllPopups();closeBook();document.getElementById('journal').hidden=true;navNotice('Ready');}});}
