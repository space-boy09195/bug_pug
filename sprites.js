/* Original directional pixel animation. Each frame is rendered at 20 × 20. */
const BUG_PALETTE={'🦋':['#251b35','#b98bea','#efd0ff','#74518d'],'🐝':['#2d2530','#ffcf61','#fff0ad','#9c6335'],'🪲':['#172d2d','#50bca0','#b4edc3','#28766d'],'🐜':['#34212d','#cf786d','#ffc2a1','#884955'],'🐛':['#283326','#9ac86e','#e2efa6','#58854a'],'🪳':['#30212a','#b78b59','#f0c18a','#76503d']};
function paintBug(c,emoji,dir='down',frame=0,walking=false,pose='idle',gesture='',phase=0){
 const x=c.getContext('2d'),p=BUG_PALETTE[emoji]||BUG_PALETTE['🪲'];x.clearRect(0,0,c.width,c.height);x.save();x.scale(c.width/20,c.height/20);
 const rect=(a,b,w,h,col)=>{x.fillStyle=col;x.fillRect(a,b,w,h);};
 // Face down by default; rotate the entire anatomical pose for other directions.
 x.translate(10,10);x.rotate(({down:0,left:Math.PI/2,up:Math.PI,right:-Math.PI/2})[dir]||0);x.translate(-10,-10);
 const gait=walking?[0,1,0,-1][frame%4]:0;
 const seated=['sitting','playing'].includes(pose);const bob=walking&&frame%2?1:0;x.translate(0,bob+(seated?2:0));if(seated){x.translate(10,10);x.scale(1,.83);x.translate(-10,-10);}
 // Species-specific geometry: silhouettes, limbs, wing shapes and body segmentation.
 const facet=(pts,col)=>{x.beginPath();pts.forEach(([a,b],i)=>i?x.lineTo(a,b):x.moveTo(a,b));x.closePath();x.fillStyle=col;x.fill();};
 const oval=(cx,cy,rx,ry,col)=>facet(Array.from({length:10},(_,i)=>[cx+Math.cos(i*Math.PI/5)*rx,cy+Math.sin(i*Math.PI/5)*ry]),col);
 const limb=(pts,col,w=1)=>{x.beginPath();pts.forEach(([a,b],i)=>i?x.lineTo(a,b):x.moveTo(a,b));x.strokeStyle=col;x.lineWidth=w;x.lineCap='round';x.lineJoin='round';x.stroke();};
 if(emoji==='🐛'){for(let i=0;i<5;i++){const yy=4+i*2.4,xx=10+Math.sin(i+frame*.9)* (walking?1.1:.45);oval(xx,yy,3.5,2.8,p[0]);oval(xx-.4,yy-.3,2.8,2.1,i%2?p[1]:p[2]);limb([[xx-2,yy],[xx-3,yy+1+gait*.5]],p[3]);limb([[xx+2,yy],[xx+3,yy+1-gait*.5]],p[3]);}}
 else if(emoji==='🦋'){const flap=walking||phase%2?1.1:0;for(const side of [-1,1]){facet([[10,7],[10+side*(8-flap),2],[10+side*(9-flap),7],[10+side*5,11],[10+side*7,15],[10+side*2,14],[10,10]],p[0]);facet([[10,8],[10+side*(7-flap),3],[10+side*(8-flap),7],[10+side*3,10]],p[1]);facet([[10,10],[10+side*5,11],[10+side*6,14],[10+side*2,13]],p[3]);oval(10+side*4,6,1.6,1.6,p[2]);}oval(10,9,1.7,6,p[0]);}
 else if(emoji==='🐜'){for(let i=0;i<3;i++){const yy=7+i*2;for(const side of [-1,1])limb([[10+side,yy],[10+side*4,yy-1],[10+side*7,yy+((i%2?1:-1)*gait)]],p[0],.9);}oval(10,4.5,4,3.7,p[3]);oval(9,3.8,2.3,2,p[1]);oval(10,9,2.1,2.8,p[1]);oval(10,13,3,2.8,p[3]);}
 else if(emoji==='🐝'){for(const side of [-1,1])facet([[10,7],[10+side*7,3+(phase%2)],[10+side*8,6],[10+side*3,10]],'#c3dfe0');oval(10,7,4.6,6,p[0]);oval(10,7,3.8,5.5,p[1]);for(let y=4;y<11;y+=3)rect(7,y,6,1.4,p[0]);facet([[9,1],[11,1],[10,0]],p[0]);}
 else {const roach=emoji==='🪳';for(let i=0;i<3;i++){const yy=5+i*3;for(const side of [-1,1])limb([[10+side*3,yy],[10+side*(roach?6:5),yy-1],[10+side*(roach?8:6),yy+gait*(i%2?1:-1)]],p[0],roach?.75:1.2);}oval(10,8,roach?3.9:5.6,roach?7:6,p[0]);const span=roach?3.1:4.8;facet([[10,1.8],[10-span,5],[10-span*.9,10.8],[10,13.5]],p[1]);facet([[10,1.8],[10+span,5],[10+span*.9,10.8],[10,13.5]],p[3]);facet([[10,1.8],[10-span,5],[9,6]],p[2]);if(roach){for(let j=0;j<3;j++)limb([[7.5,6+j*2],[12.5,6+j*2]],p[0],.35);}else{facet([[10,2],[11.2,6],[10,12],[8.8,6]],p[2]);}}
 const headY=emoji==='🐛'?15:14;oval(10,headY,emoji==='🦋'?1.8:2.8,2.3,p[0]);oval(9.5,headY-.3,emoji==='🦋'?1.2:2,p[1]);oval(8.8,headY+.5,.5,.5,'#fff4d9');oval(11.2,headY+.5,.5,.5,'#fff4d9');for(const side of [-1,1])limb([[10+side,headY+1],[10+side*2.6,headY+2.5],[10+side*(emoji==='🪳'?5.5:3.7),Math.min(19,headY+4+gait*.4)]],p[0],.7);
 x.restore();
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
function makeBugSprite(emoji){const c=document.createElement('canvas');c.width=128;c.height=128;c.className='bug-sprite';c.setAttribute('aria-hidden','true');paintBug(c,emoji);return c;}
function animatePlayers(now){for(const p of Object.values(players)){const pose=p.pose||'idle',gesture=now<(p.gestureUntil||0)?p.gesture:'',walking=pose==='idle'&&!gesture&&now-(p.lastMotion||0)<220,frame=walking?Math.floor(now/90)%4:Math.floor(now/700)%2,phase=Math.floor(now/180)%4;const facing=typeof screenDirection==='function'?screenDirection(p.direction||'down'):(p.direction||'down');if(p.seat)placePlayer(p);const key=[facing,frame,walking,p.emoji,pose,gesture,phase].join(':');if(p.frameKey!==key){paintBug(p.em.querySelector('canvas'),p.emoji,facing,frame,walking,pose,gesture,phase);p.frameKey=key;}p.el.classList.toggle('walking',walking);p.el.classList.toggle('seated',['sitting','playing'].includes(pose));p.el.dataset.pose=pose;p.el.dataset.gesture=gesture||'';}requestAnimationFrame(animatePlayers);}
