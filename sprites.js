/* Original directional pixel animation. Each frame is rendered at 20 × 20. */
const BUG_PALETTE={'🦋':['#251b35','#b98bea','#efd0ff','#74518d'],'🐝':['#2d2530','#ffcf61','#fff0ad','#9c6335'],'🪲':['#172d2d','#50bca0','#b4edc3','#28766d'],'🐜':['#34212d','#cf786d','#ffc2a1','#884955'],'🐛':['#283326','#9ac86e','#e2efa6','#58854a'],'🪳':['#30212a','#b78b59','#f0c18a','#76503d']};
function paintBug(c,emoji,dir='down',frame=0,walking=false){
 const x=c.getContext('2d'),p=BUG_PALETTE[emoji]||BUG_PALETTE['🪲'];x.clearRect(0,0,20,20);x.save();
 const rect=(a,b,w,h,col)=>{x.fillStyle=col;x.fillRect(a,b,w,h);};
 // Face down by default; rotate the entire anatomical pose for other directions.
 x.translate(10,10);x.rotate(({down:0,left:Math.PI/2,up:Math.PI,right:-Math.PI/2})[dir]||0);x.translate(-10,-10);
 const gait=walking?[0,1,0,-1][frame%4]:0;
 const bob=walking&&frame%2?1:0;x.translate(0,bob);
 // Three pairs of independently alternating legs.
 for(let i=0;i<3;i++){const y=6+i*3,k=i%2?gait:-gait;rect(4,y,3,1,p[0]);rect(3,y+k,2,2,p[0]);rect(13,y,3,1,p[0]);rect(15,y-k,2,2,p[0]);}
 if(emoji==='🦋'||emoji==='🐝'){const flap=walking&&frame%2?1:0;rect(2+flap,3,5-flap,7,emoji==='🐝'?'#b8dfe7':p[3]);rect(13,3,5-flap,7,emoji==='🐝'?'#b8dfe7':p[3]);rect(3+flap,4,3,4,p[2]);rect(14,4,3,4,p[2]);}
 // Rounded pixel silhouette with distinct segmented abdomen.
 rect(7,3,6,2,p[0]);rect(6,5,8,7,p[0]);rect(7,12,6,3,p[0]);rect(7,5,6,7,p[1]);rect(8,4,4,2,p[1]);rect(8,6,2,3,p[2]);rect(8,11,4,3,p[3]);
 if(emoji==='🐝'){rect(7,7,6,1,p[0]);rect(7,10,6,1,p[0]);}
 if(emoji==='🪲'||emoji==='🪳')rect(10,5,1,7,p[3]);
 if(emoji==='🐜'||emoji==='🐛'){rect(6,9,8,1,p[0]);rect(7,12,6,1,p[0]);}
 // Head, eyes and moving antenna tips.
 rect(7,13,6,3,p[0]);rect(8,13,4,2,p[1]);rect(8,14,1,1,'#fff4d9');rect(11,14,1,1,'#fff4d9');rect(6,15,2,2,p[0]);rect(12,15,2,2,p[0]);rect(5,17+(walking?gait:0),2,1,p[0]);rect(13,17-(walking?gait:0),2,1,p[0]);x.restore();
}
function makeBugSprite(emoji){const c=document.createElement('canvas');c.width=20;c.height=20;c.className='bug-sprite';c.setAttribute('aria-hidden','true');paintBug(c,emoji);return c;}
function animatePlayers(now){for(const p of Object.values(players)){const walking=now-(p.lastMotion||0)<220,frame=walking?Math.floor(now/90)%4:Math.floor(now/700)%2;const key=[p.direction||'down',frame,walking,p.emoji].join(':');if(p.frameKey!==key){paintBug(p.em.querySelector('canvas'),p.emoji,p.direction||'down',frame,walking);p.frameKey=key;}p.el.classList.toggle('walking',walking);}requestAnimationFrame(animatePlayers);}
