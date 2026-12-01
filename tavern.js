/* Local exploration, pathfinding and accessible activity shortcuts. */
let walkTarget=null, route=[];
const SOLIDS=[[6,1,14,3],[1,5,3,7],[23,2,3,3],[27,5,4,6],[3,9,7,5],[16,9,7,5],[27,13,4,5],[1,13,3,4],[3,15,5,4]];
function blocked(x,y){if(x<2||x>98||y<5||y>98)return true;const tx=x*32/100,ty=y*20/100;return SOLIDS.some(([a,b,w,h])=>tx>=a&&tx<a+w&&ty>=b&&ty<b+h);}
function setWalkTarget(x,y){
 const sx=Math.floor(myX*32/100),sy=Math.floor(myY*20/100),gx=Math.floor(x*32/100),gy=Math.floor(y*20/100);
 const key=(a,b)=>b*32+a, start=key(sx,sy), goal=key(gx,gy), q=[[sx,sy]],prev=new Map([[start,null]]);
 if(blocked(x,y))return;
 for(let i=0;i<q.length&&!prev.has(goal);i++){const [a,b]=q[i];for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]]){const nx=a+dx,ny=b+dy,k=key(nx,ny);if(nx<0||nx>=32||ny<0||ny>=20||prev.has(k)||blocked((nx+.5)*100/32,(ny+.5)*100/20))continue;prev.set(k,key(a,b));q.push([nx,ny]);}}
 if(!prev.has(goal)){walkTarget=null;route=[];return;}
 route=[];for(let k=goal;k!==start;k=prev.get(k))route.unshift({x:(k%32+.5)*100/32,y:(Math.floor(k/32)+.5)*100/20});route.push({x,y});walkTarget=route.shift();
}
function advanceWalk(dt){const t=walkTarget;if(!t)return;const dx=t.x-myX,dy=t.y-myY,d=Math.hypot(dx,dy),step=.48*dt;if(d<=step){myX=t.x;myY=t.y;walkTarget=route.shift()||null;moveSelf();return;}const x=myX+dx/d*step,y=myY+dy/d*step;if(blocked(x,y)){walkTarget=null;route=[];return;}myX=x;myY=y;moveSelf();}
const VISITS={bar:'Order at the bar',fire:'Warm by the hearth',shelf:'Discover the library',barrel:'Inspect the legacy barrel',board:'Visit the notice board',table1:'Rest at the corner table',table2:'Find the game table',cauldron:'Explore the cauldron',music:'Discover the music box'};
let memories=new Set();try{memories=new Set(JSON.parse(localStorage.getItem('bugpub.visits')||'[]'))}catch{}
function recordVisit(id){if(!VISITS[id]||memories.has(id))return;memories.add(id);try{localStorage.setItem('bugpub.visits',JSON.stringify([...memories]))}catch{}renderJournal();sysMsg('✦ Journal unlocked: '+VISITS[id]);}
function renderJournal(){const list=document.getElementById('journal-items');list.replaceChildren();for(const [id,label] of Object.entries(VISITS)){const row=document.createElement('div');row.textContent=(memories.has(id)?'✓ ':'○ ')+label;row.className=memories.has(id)?'done':'';list.append(row);}}
function renderPresence(){const list=document.getElementById('presence-list');list.replaceChildren();Object.values(players).slice(0,8).forEach(p=>{const el=document.createElement('button');el.type='button';el.textContent=p.emoji+' '+p.nick+(p.isSelf?' (you)':'');el.disabled=p.isSelf;el.onclick=()=>openWhisper(p.id);list.append(el);});if(typeof refreshRecipients==='function')refreshRecipients();}
function initTavern(){document.getElementById('profile-name').textContent=myNickname;document.getElementById('profile-role').textContent=BUG_NAMES[myEmoji];document.getElementById('profile-sprite').replaceChildren(makeBugSprite(myEmoji));renderJournal();document.getElementById('journal-toggle').onclick=()=>{closeAllPopups();document.getElementById('journal').hidden=!document.getElementById('journal').hidden;};document.getElementById('journal-close').onclick=()=>document.getElementById('journal').hidden=true;document.querySelectorAll('[data-place]').forEach(b=>b.onclick=()=>{const o=OBJECTS.find(o=>o.id===b.dataset.place);if(!o)return;document.getElementById('journal').hidden=true;const r=canvas.getBoundingClientRect();onCanvasClick({clientX:r.left+(o.x+.5)*r.width/32,clientY:r.top+(o.y+.5)*r.height/20});});window.addEventListener('keydown',e=>{if(e.key==='Escape'){closeAllPopups();closeBook();document.getElementById('journal').hidden=true;}});}
