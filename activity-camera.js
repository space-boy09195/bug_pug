/* Activity framing is a temporary camera layer, not a change to the user's POV. */
let activityShot=null,activityEye=null,activityFrameTime=0,autoActivityCamera=true,activityBlend=0;
function beginActivityCamera(o){if(!o||!autoActivityCamera||!depthRenderer)return;activityShot={id:o.id,started:performance.now(),side:0};activityEye=null;activityBlend=0;}
function endActivityCamera(){activityShot=null;}
function toggleActivityCamera(){autoActivityCamera=!autoActivityCamera;if(!autoActivityCamera)endActivityCamera();else{const o=OBJECTS.find(v=>v.id===(activeActivity||seatedAt));if(o||seatedAt==='floor')beginActivityCamera(o||{id:'floor'});}const b=document.getElementById('activity-camera-toggle');if(b){b.textContent=autoActivityCamera?'Activity cam: On':'Activity cam: Off';b.setAttribute('aria-pressed',String(autoActivityCamera));}}
function activityCameraActive(){return !!activityEye&&activityBlend>.001;}
function shotClear(a,b){const d=Math.hypot(...b.map((v,i)=>v-a[i]));for(let k=.18;k<d;k+=.18){const t=k/d,x=a[0]+(b[0]-a[0])*t,y=a[1]+(b[1]-a[1])*t,z=a[2]+(b[2]-a[2])*t;if(cameraBlocked(x,y,z))return false;}return !cameraBlocked(...b);}
function shotBasis(pos,target){const d=target.map((v,i)=>v-pos[i]);if(Math.hypot(d[0],d[1])<.001)d[1]=.001;const len=Math.hypot(...d)||1,forward=d.map(v=>v/len),h=Math.hypot(forward[0],forward[1])||1,right=[-forward[1]/h,forward[0]/h,0],up=[-forward[2]*forward[0]/h,-forward[2]*forward[1]/h,h];const focal=1/Math.tan(Math.PI/5);return {x:pos[0],y:pos[1],z:pos[2],forward,right,up,fx:focal*canvas.height/Math.max(1,canvas.width),fy:focal};}
function sideProfile(o,p,now,panelRight,preferred=0){
const slot=o&&p.seat&&seatSlots(o).find(s=>s.id===p.seat),a=slot?[slot.x,slot.y,.61]:playerAnchor(p,now),heading=p.targetHeading??p.heading??0,forward=[Math.sin(heading),Math.cos(heading)],side=[Math.cos(heading),-Math.sin(heading)];
const target=[a[0]+forward[0]*.32,a[1]+forward[1]*.32,a[2]+(p.freeSit?.46:.65)];
const signs=preferred?[preferred,-preferred]:panelRight?[1,-1]:[-1,1];
for(const sign of signs)for(const d of [3.4,2.8,2.2,1.7,1.25])for(const back of [.12,.38,.68]){const pos=[a[0]+side[0]*sign*d-forward[0]*back,a[1]+side[1]*sign*d-forward[1]*back,target[2]+.28];if(shotClear([a[0],a[1],a[2]+.9],pos)&&shotClear(target,pos)){const shot=shotBasis(pos,target);shot.side=sign;return shot;}}
return null;
}
function updateActivityCamera(now){
const dt=Math.min(50,Math.max(0,now-(activityFrameTime||now)));activityFrameTime=now;const p=players[myId];if(!p||!depthRenderer){activityEye=null;activityBlend=0;return;}
if(activityShot&&!activeActivity&&!seatedAt&&!['warming','reading','listening','brewing','writing'].includes(p.pose))endActivityCamera();
if(!activityShot){activityBlend=0;activityEye=null;return;}
const o=OBJECTS.find(v=>v.id===activityShot.id);if(!o&&activityShot.id!=='floor'){endActivityCamera();return;}
const panel=o?.popup&&document.getElementById(o.popup),room=document.getElementById('pub-room'),panelVisible=panel&&panel.getClientRects().length&&getComputedStyle(panel).display!=='none',panelRight=!panelVisible||panel.offsetLeft+panel.offsetWidth/2>room.clientWidth/2;
const desired=sideProfile(o,p,now,panelRight,activityShot.side||0);
if(!desired){activityEye=null;activityBlend=0;return;}
activityShot.side=desired.side;desired.shift=panelVisible?(panelRight?-.27:.27):0;
// Keep the optical axis perpendicular to the character. Never blend through rear/top angles.
activityEye=desired;activityBlend=1;
}
function effectiveEye(){return activityCameraActive()?activityEye:eye;}
