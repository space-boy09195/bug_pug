/* Low-poly oblique tavern renderer. World coordinates remain 32 × 20. */
let canvas,ctx,TW,TH,animFrame=0,hoveredObj=null,cauldronBubbling=false;
const COLS=32,ROWS=20;
const OLD_OBJECTS = [
  { id:'bar',      x:6,  y:1,  w:14, h:3,  label:'🍺 THE BAR',        emoji:'🍺', popup:'popup-bar'      },
  { id:'fire',     x:13, y:1,  w:5,  h:3,  label:'🔥 THE HEARTH',      emoji:'🔥', popup:null             },
  { id:'shelf',    x:1,  y:5,  w:3,  h:7,  label:'📚 ARCANE SHELF',    emoji:'📚', popup:'popup-shelf'    },
  { id:'barrel',   x:23, y:2,  w:3,  h:3,  label:'🛢️ LEGACY BARREL',   emoji:'🛢️', popup:null             },
  { id:'board',    x:27, y:5,  w:4,  h:6,  label:'📜 NOTICE BOARD',    emoji:'📜', popup:'popup-board'    },
  { id:'table1',   x:3,  y:9,  w:7,  h:5,  label:'🪑 CORNER TABLE',    emoji:'🪑', popup:null             },
  { id:'table2',   x:16, y:9,  w:7,  h:5,  label:'🎲 GAME TABLE',      emoji:'🎲', popup:'popup-dice'     },
  { id:'cauldron', x:27, y:13, w:4,  h:5,  label:'🫕 THE CAULDRON',    emoji:'🫕', popup:'popup-cauldron' },
  { id:'music',    x:1,  y:13, w:3,  h:4,  label:'🎵 MUSIC BOX',       emoji:'🎵', popup:'popup-music'    },
];

const ROOM_LAYOUT={bar:[7,1.2,11,2.3],fire:[21,1.2,4,2.5],shelf:[1,5,2.5,5],barrel:[27,1.5,2.5,2.5],board:[28,5,3,4],table1:[6,8,5,3.5],table2:[20,8,5,3.5],cauldron:[28,13,3,3.5],music:[1,13,2.5,3]};
const OBJECTS=OLD_OBJECTS.map(o=>{const [x,y,w,h]=ROOM_LAYOUT[o.id];return {...o,x,y,w,h};});

let camera={s:1,ox:0,oy:0},hitFaces=[],staticScene=null,flames=[];
const project=(x,y,z=0)=>({x:camera.ox+(x-.32*y)*camera.s,y:camera.oy+(y*.72-z)*camera.s});
function inverse(x,y){const wy=(y-camera.oy)/(.72*camera.s);return {tc:(x-camera.ox)/camera.s+.32*wy,tr:wy};}
function poly(points,color,stroke){ctx.beginPath();points.forEach((p,i)=>i?ctx.lineTo(p.x,p.y):ctx.moveTo(p.x,p.y));ctx.closePath();ctx.fillStyle=color;ctx.fill();if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=.7;ctx.stroke();}}
function face(v,color,id){const points=v.map(p=>project(...p));poly(points,color);if(id)hitFaces.push({id,points});}
function ground(x,y,w,h,color){face([[x,y,0],[x+w,y,0],[x+w,y+h,0],[x,y+h,0]],color);}
function box3(x,y,w,d,h,colors,id,z=0){const [top,front,side]=colors;face([[x,y+d,z],[x+w,y+d,z],[x+w,y+d,z+h],[x,y+d,z+h]],front,id);face([[x+w,y,z],[x+w,y+d,z],[x+w,y+d,z+h],[x+w,y,z+h]],side,id);face([[x,y,z+h],[x+w,y,z+h],[x+w,y+d,z+h],[x,y+d,z+h]],top,id);}
const WOOD=['#aa7950','#70503a','#503a30'],DARK=['#79543c','#4f352b','#382a28'],STONE=['#aaa08b','#6b655e','#514d4a'],GOLD=['#d7b071','#a47d46','#795b36'];
function stool(x,y,id){box3(x,y,.66,.56,.48,DARK,id);box3(x-.07,y-.07,.8,.7,.13,WOOD,id,.48);}
function table(o){const {x,y,w,h,id}=o;const d=h*.64,ty=y+.45;for(const a of [x+.35,x+w-.6])for(const b of [ty+.25,ty+d-.38])box3(a,b,.24,.24,.82,DARK,id);box3(x,ty,w,d,.22,WOOD,id,.83);for(let i=0;i<2;i++)stool(x+.65+i*(w-1.8),y+h-.42,id);if(id==='table2'){for(let i=0;i<2;i++)box3(x+w*.46+i*.4,ty+d*.45,.3,.3,.3,['#eee0bf','#c6b28d','#9d8e78'],id,1.05);}else{box3(x+w*.5,ty+d*.45,.32,.32,.34,GOLD,id,1.05);}box3(x+w-.65,ty+.35,.13,.13,.36,['#f5d7a1','#d6b68e','#a98b6c'],id,1.05);flames.push([x+w-.59,ty+.41,1.49]);}
function drawStation(o){const {x,y,w,h,id}=o;ground(x-.15,y+.2,w+.3,h+.14,'#221d1b48');
 if(id==='bar'){box3(x,y,w,.75,1.65,DARK,id);for(let i=0;i<12;i++){const bx=x+.35+i*(w-.7)/12;box3(bx,y+.2,.28,.35,.5,['#87a37a','#526f52','#415448'],id,1.65);}box3(x,y+1.05,w,.78,1.05,DARK,id);box3(x-.1,y+1,w+.2,.98,.18,WOOD,id,1.05);for(let i=0;i<5;i++)stool(x+.5+i*(w-1.4)/5,y+h-.35,id);}
 else if(id==='table1'||id==='table2')table(o);
 else if(id==='fire'){box3(x,y,w,h*.7,2.5,STONE,id);box3(x+.35,y+h*.7,w-.7,.38,.2,STONE,id);face([[x+.6,y+h*.7+.01,.25],[x+w-.6,y+h*.7+.01,.25],[x+w-.6,y+h*.7+.01,1.65],[x+.6,y+h*.7+.01,1.65]],'#221c1a',id);flames.push([x+w/2,y+h*.72,1.02]);box3(x-.12,y+h*.65,w+.24,.5,.22,STONE,id,1.8);}
 else if(id==='shelf'){box3(x,y,w,h,2.2,DARK,id);for(let k=0;k<3;k++){box3(x+.12,y+h-.38,w-.24,.4,.12,WOOD,id,.4+k*.64);for(let i=0;i<5;i++){const col=[['#b68355','#80543d','#624030'],['#7c9472','#4b6550','#394d40'],['#947b9d','#64526f','#4d4055']][(k+i)%3];box3(x+.2+i*(w-.35)/5,y+h-.48,.27,.32,.43,col,id,.52+k*.64);}}}
 else if(id==='board'){box3(x+.15,y+.25,.22,.22,1.9,DARK,id);box3(x+w-.35,y+.25,.22,.22,1.9,DARK,id);box3(x,y,w,.26,1.28,WOOD,id,.8);for(let i=0;i<3;i++)face([[x+.2+i*.86,y+.27,1],[x+.8+i*.86,y+.27,1],[x+.8+i*.86,y+.27,1.75],[x+.2+i*.86,y+.27,1.75]],i%2?'#d9c29a':'#efe0b6',id);}
 else if(id==='barrel'){box3(x+.4,y+.4,w-.8,h-.7,1.2,WOOD,id);box3(x+.32,y+.32,w-.64,h-.54,.14,GOLD,id,.34);box3(x+.32,y+.32,w-.64,h-.54,.14,GOLD,id,.95);}
 else if(id==='music'){box3(x+.25,y+.4,w-.5,h-.8,1.4,['#8d789b','#59445f','#40334a'],id);box3(x+.48,y+.55,w-.96,h-1.12,.12,GOLD,id,1.4);box3(x+.7,y+.8,.65,.65,.24,['#3f3947','#272430','#211e29'],id,1.52);}
 else if(id==='cauldron'){const cx=x+w/2,cy=y+h/2;for(let i=0;i<3;i++)box3(cx-.7+i*.65,cy+.3,.22,.22,.45,STONE,id);const ring=(r,z)=>Array.from({length:8},(_,i)=>[cx+Math.cos(i*Math.PI/4)*r,cy+Math.sin(i*Math.PI/4)*r,z]);const lower=ring(.65,.35),upper=ring(1.1,1.3);for(let i=0;i<8;i++)face([lower[i],lower[(i+1)%8],upper[(i+1)%8],upper[i]],['#49545a','#3a464b','#303a3f'][i%3],id);face(upper,'#89928b',id);face(ring(.88,1.32),'#628a58',id);}
}
function drawStatic(){hitFaces=[];flames=[];const W=canvas.width,H=canvas.height;ctx.fillStyle='#191b1b';ctx.fillRect(0,0,W,H);ground(-.35,-.35,32.7,20.7,'#36312c');for(let y=0;y<20;y++)for(let x=0;x<32;x++){const color=['#80786a','#867e70','#766e62','#8b8273'][(x*13+y*7+x*y)%4];ground(x+.018,y+.018,.964,.964,color);}
 ground(12,5,7,8,'#634d46');ground(12.3,5.3,6.4,7.4,'#a48459');ground(12.6,5.6,5.8,6.8,'#74564b');for(let y=6.4;y<12;y+=1.5)face([[15.5,y,0],[16.5,y+.6,0],[15.5,y+1.2,0],[14.5,y+.6,0]],'#b99c70');
 box3(0,-.32,32,.32,2.15,STONE);box3(-.32,0,.32,20,1.7,STONE);for(let i=0;i<32;i+=2)box3(i,-.35,.12,.42,2.22,DARK);for(let i=0;i<20;i+=3)box3(-.36,i,.42,.12,1.76,DARK);
 for(const o of [...OBJECTS].sort((a,b)=>(a.y+a.h)-(b.y+b.h)))drawStation(o);
}
function inside(p,points){let hit=false;for(let i=0,j=points.length-1;i<points.length;j=i++){const a=points[i],b=points[j];if((a.y>p.y)!==(b.y>p.y)&&p.x<(b.x-a.x)*(p.y-a.y)/(b.y-a.y)+a.x)hit=!hit;}return hit;}
function pointer(e){const r=canvas.getBoundingClientRect();return {x:(e.clientX-r.left)*canvas.width/r.width,y:(e.clientY-r.top)*canvas.height/r.height};}
function objectAt(p){for(let i=hitFaces.length-1;i>=0;i--)if(inside(p,hitFaces[i].points))return OBJECTS.find(o=>o.id===hitFaces[i].id);const t=inverse(p.x,p.y);return OBJECTS.find(o=>t.tc>=o.x&&t.tc<o.x+o.w&&t.tr>=o.y&&t.tr<o.y+o.h);}
function placePlayer(p){if(!canvas||!p?.el)return;const q=project(p.x*.32,p.y*.2);p.el.style.left=q.x/canvas.width*100+'%';p.el.style.top=q.y/canvas.height*100+'%';p.el.style.zIndex=String(10+Math.floor(p.y));}
function resizeCanvas(){const room=document.getElementById('pub-room');canvas.width=Math.max(1,room.clientWidth);canvas.height=Math.max(1,room.clientHeight);const W=canvas.width,H=canvas.height;camera.s=Math.max(.01,Math.min((W-24)/39.2,(H-30)/17.4));camera.ox=(W-38.4*camera.s)/2+6.4*camera.s;camera.oy=(H-16.9*camera.s)/2+2.5*camera.s;TW=TH=camera.s;staticScene=document.createElement('canvas');staticScene.width=W;staticScene.height=H;const live=ctx;ctx=staticScene.getContext('2d');drawStatic();ctx=live;Object.values(players).forEach(placePlayer);}
function initCanvas(){canvas=document.getElementById('pub-canvas');ctx=canvas.getContext('2d');resizeCanvas();window.addEventListener('resize',resizeCanvas);if(typeof ResizeObserver!=='undefined')new ResizeObserver(resizeCanvas).observe(document.getElementById('pub-room'));canvas.addEventListener('mousemove',e=>{hoveredObj=objectAt(pointer(e));canvas.style.cursor=hoveredObj?'pointer':'crosshair';});canvas.addEventListener('mouseleave',()=>{hoveredObj=null;});canvas.addEventListener('click',e=>{if(!players[myId])return;document.getElementById('journal').hidden=true;const p=pointer(e),o=objectAt(p);if(o){requestActivity(o);return;}const t=inverse(p.x,p.y);if(t.tc<0||t.tc>32||t.tr<0||t.tr>20)return;closeAllPopups();setWalkTarget(t.tc/32*100,t.tr/20*100);});requestAnimationFrame(drawRoom);}
function drawRoom(now){if(staticScene){ctx.drawImage(staticScene,0,0);for(const [x,y,z] of flames){const p=project(x,y,z),s=camera.s*(.15+.035*Math.sin(now/120+x));poly([{x:p.x-s,y:p.y+s},{x:p.x+s,y:p.y+s},{x:p.x+s*.5,y:p.y-s*2},{x:p.x-s*.2,y:p.y-s*3}],'#efb76c');}
 if(cauldronBubbling){const o=OBJECTS.find(o=>o.id==='cauldron');const p=project(o.x+o.w/2,o.y+o.h/2,1.5);ctx.fillStyle='#a6ce82';for(let i=0;i<4;i++){const t=(now/600+i/4)%1;ctx.beginPath();ctx.arc(p.x+(i-1.5)*camera.s*.3,p.y-t*camera.s,2,0,Math.PI*2);ctx.fill();}}
 if(hoveredObj){const o=hoveredObj,p=project(o.x+o.w/2,o.y,2.7);ctx.font='600 13px system-ui';ctx.textAlign='center';const label=o.label.replace(/^\S+\s/,'');const w=ctx.measureText(label).width+18;ctx.fillStyle='#24211ded';ctx.fillRect(p.x-w/2,p.y-16,w,23);ctx.fillStyle='#f5dfb5';ctx.fillText(label,p.x,p.y);}}
 requestAnimationFrame(drawRoom);}
