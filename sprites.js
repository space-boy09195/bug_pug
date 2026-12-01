/* Original directional pixel animation. Each frame is rendered at 20 × 20. */
const BUG_PALETTE={'🦋':['#251b35','#b98bea','#efd0ff','#74518d'],'🐝':['#2d2530','#ffcf61','#fff0ad','#9c6335'],'🪲':['#172d2d','#50bca0','#b4edc3','#28766d'],'🐜':['#34212d','#cf786d','#ffc2a1','#884955'],'🐛':['#283326','#9ac86e','#e2efa6','#58854a'],'🪳':['#30212a','#b78b59','#f0c18a','#76503d']};
function paintBug(c,emoji,dir='down',frame=0,walking=false,pose='idle',gesture='',phase=0){
 const x=c.getContext('2d'),p=BUG_PALETTE[emoji]||BUG_PALETTE['🪲'];x.clearRect(0,0,c.width,c.height);x.save();x.scale(c.width/20,c.height/20);
 const rect=(a,b,w,h,col)=>{x.fillStyle=col;x.fillRect(a,b,w,h);};
 // Face down by default; rotate the entire anatomical pose for other directions.
 x.translate(10,10);x.rotate(({down:0,left:Math.PI/2,up:Math.PI,right:-Math.PI/2})[dir]||0);x.translate(-10,-10);
 const gait=walking?[0,1,0,-1][frame%4]:0;
 const seated=['sitting','playing'].includes(pose);const bob=walking&&frame%2?1:0;x.translate(0,bob+(seated?2:0));if(seated){x.translate(10,10);x.scale(1,.83);x.translate(-10,-10);}
 // Three pairs of independently alternating legs.
 for(let i=0;i<3;i++){const y=6+i*3,k=i%2?gait:-gait;rect(4,y,3,1,p[0]);rect(3,y+k,2,2,p[0]);rect(13,y,3,1,p[0]);rect(15,y-k,2,2,p[0]);}
 if(emoji==='🦋'||emoji==='🐝'){const flap=walking&&frame%2?1:0;rect(2+flap,3,5-flap,7,emoji==='🐝'?'#b8dfe7':p[3]);rect(13,3,5-flap,7,emoji==='🐝'?'#b8dfe7':p[3]);rect(3+flap,4,3,4,p[2]);rect(14,4,3,4,p[2]);}
 // Faceted beetle shell with angular highlights.
 const facet=(pts,col)=>{x.beginPath();pts.forEach(([a,b],i)=>i?x.lineTo(a,b):x.moveTo(a,b));x.closePath();x.fillStyle=col;x.fill();};
 facet([[7,3],[13,3],[15,7],[13,13],[7,13],[5,7]],p[0]);
 facet([[7,4],[10,3.6],[10,12],[7,11],[6,7]],p[1]);
 facet([[10,3.6],[13,4],[14,7],[13,11],[10,12]],p[3]);
 facet([[7,4],[10,3.6],[9,7],[6,7]],p[2]);
 if(emoji==='🐝'||emoji==='🐜'||emoji==='🐛'){rect(7,7,6,1,p[0]);rect(7,10,6,1,p[0]);}
 // Head, eyes and moving antenna tips.
 rect(7,13,6,3,p[0]);rect(8,13,4,2,p[1]);rect(8,14,1,1,'#fff4d9');rect(11,14,1,1,'#fff4d9');rect(6,15,2,2,p[0]);rect(12,15,2,2,p[0]);rect(5,17+(walking?gait:0),2,1,p[0]);rect(13,17-(walking?gait:0),2,1,p[0]);x.restore();
 x.save();x.scale(c.width/20,c.height/20);
 // Activity props face the viewer regardless of walking direction.
 const wiggle=phase%2, lift=gesture==='drinking'||gesture==='eating'?wiggle*2:0;
 if(gesture==='drinking'){rect(13,12-lift,4,5,'#71472e');rect(14,12-lift,2,4,'#f4cc80');rect(17,13-lift,2,2,'#d8c0a0');}
 else if(gesture==='eating'){rect(13,13-lift,5,3,'#d8a46a');rect(14,14-lift,3,1,'#79a15c');}
 else if(gesture==='rolling'){rect(12+wiggle,12,4,4,'#f4e4c4');rect(13+wiggle,13,1,1,'#30252d');rect(14+wiggle,14,1,1,'#30252d');}
 else if(gesture==='celebrate'){rect(3,3+wiggle,2,2,'#ffdc7e');rect(15,2-wiggle,2,2,'#ffdc7e');}
 else if(pose==='reading'){rect(4,13,12,5,'#65412e');rect(5,13,5,4,'#eedcb5');rect(11,13,4,4,'#eedcb5');rect(10,13,1,4,'#a28a65');if(wiggle)rect(12,14,2,1,'#89765f');}
 else if(pose==='playing'){rect(12,13,4,4,'#e6d5b9');rect(13,14,1,1,'#443241');}
 else if(pose==='listening'){rect(15,3+wiggle,1,4,'#d7aaf5');rect(13,6+wiggle,3,2,'#d7aaf5');rect(15,3+wiggle,3,1,'#d7aaf5');}
 else if(pose==='brewing'||gesture==='stirring'){rect(13,13,5,4,'#345744');rect(14,12,3,1,'#92c66b');rect(15+wiggle,9,1,4,'#bfa376');}
 else if(pose==='writing'||gesture==='pinning'){rect(12,13,5,5,'#e5d0a7');rect(15-wiggle,11,1,5,'#996843');}
 else if(pose==='warming'){rect(3,14-wiggle,2,2,'#efb36d');rect(15,14-wiggle,2,2,'#efb36d');}x.restore();
}
function makeBugSprite(emoji){const c=document.createElement('canvas');c.width=80;c.height=80;c.className='bug-sprite';c.setAttribute('aria-hidden','true');paintBug(c,emoji);return c;}
function animatePlayers(now){for(const p of Object.values(players)){const pose=p.pose||'idle',gesture=now<(p.gestureUntil||0)?p.gesture:'',walking=pose==='idle'&&!gesture&&now-(p.lastMotion||0)<220,frame=walking?Math.floor(now/90)%4:Math.floor(now/700)%2,phase=Math.floor(now/180)%4;const key=[p.direction||'down',frame,walking,p.emoji,pose,gesture,phase].join(':');if(p.frameKey!==key){paintBug(p.em.querySelector('canvas'),p.emoji,p.direction||'down',frame,walking,pose,gesture,phase);p.frameKey=key;}p.el.classList.toggle('walking',walking);p.el.classList.toggle('seated',['sitting','playing'].includes(pose));p.el.dataset.pose=pose;p.el.dataset.gesture=gesture||'';}requestAnimationFrame(animatePlayers);}
