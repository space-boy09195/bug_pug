/* Current-area-only, north-up local map. No other-room furniture, labels or players. */
let mapLastFrame=0,mapStatic=null,mapAreaKey=null;
const MAP_LABELS={bar:'Bar',fire:'Hearth',shelf:'Books',barrel:'Barrel',board:'Board',table1:'Dining',table2:'Dice',cauldron:'Brew',music:'Music',table3:'Table',table4:'Table',table5:'Reading',darts:'Darts',memory:'Puzzle',fishing:'Pond',stage:'Stage',stairsUp:'Upstairs',stairsDown:'Downstairs',table6:'Lounge',table7:'Quiet',table8:'Patio',sofa1:'Sofa',sofa2:'Sofa'};
const MAP_ZONES=[
 {id:'dining',name:'Copper Dining Hall',x:0,y:0,w:24,h:14.4,color:'#765b40'},
 {id:'library',name:'Arcane Library',x:28,y:0,w:24.35,h:14.4,color:'#526749'},
 {id:'games',name:'Game Lounge',x:0,y:19.6,w:24,h:14.75,color:'#62536c'},
 {id:'alchemy',name:'Alchemy & Music Garden',x:28,y:19.6,w:24.35,h:14.75,color:'#42665c'},
 {id:'outside',name:'Outdoor Courtyard',x:52.35,y:0,w:23.65,h:34.35,color:'#56704a'},
 {id:'upstairs',name:'Second Floor • Lounge',x:0,y:35.5,w:52.35,h:14.5,color:'#786044'},
 {id:'hall',name:'Central Walkway',x:0,y:0,w:52.35,h:34.35,color:'#80725c'}
];
function mapZone(x,y){if(y>=35.5)return MAP_ZONES[5];if(x>=52.35)return MAP_ZONES[4];if(y<14.4){if(x<24)return MAP_ZONES[0];if(x>=28)return MAP_ZONES[1];}if(y>=19.6){if(x<24)return MAP_ZONES[2];if(x>=28)return MAP_ZONES[3];}return MAP_ZONES[6];}
function mapOwns(zone,x,y){return mapZone(x,y).id===zone.id;}
function mapTransform(zone){const scale=Math.min((448-32)/zone.w,(308-32)/zone.h);return {scale,ox:(448-zone.w*scale)/2-zone.x*scale,oy:(308-zone.h*scale)/2-zone.y*scale};}
function mapPoint(x,y,t){return [t.ox+x*t.scale,t.oy+y*t.scale];}
function toggleMinimap(force){const panel=document.getElementById('minimap-panel'),open=typeof force==='boolean'?force:panel.hidden;panel.hidden=!open;document.getElementById('map-toggle').setAttribute('aria-expanded',String(open));if(open){mapLastFrame=0;drawMinimap(performance.now(),true);}roomFocus();}
function mapBackground(zone,t){const c=document.createElement('canvas');c.width=448;c.height=308;const g=c.getContext('2d');g.fillStyle='#211f19';g.fillRect(0,0,c.width,c.height);
 const rect=(x,y,w,h,color)=>{const [X,Y]=mapPoint(x,y,t);g.fillStyle=color;g.fillRect(X,Y,w*t.scale,h*t.scale);};
 const [bx,by]=mapPoint(zone.x,zone.y,t);g.save();g.beginPath();g.rect(bx,by,zone.w*t.scale,zone.h*t.scale);g.clip();
 if(zone.id==='hall'){rect(24,0,4,34.35,zone.color);rect(0,14.4,52.35,5.2,zone.color);}
 else rect(zone.x,zone.y,zone.w,zone.h,zone.color);
 if(zone.id==='outside'){rect(52.35,15.15,23.35,3.7,'#b1a17c');rect(60,2.1,3.4,30.2,'#b1a17c');rect(63.4,9.8,9.8,2.1,'#b1a17c');rect(63.4,21,10.2,2.1,'#b1a17c');}
 if(zone.id==='upstairs')for(const o of UPPER_FIXTURES)rect(o.x,o.y,o.w,o.h,'#55412e');
 for(const [x,y,w,h] of ROOM_WALLS){if(zone.id==='hall'){if((y===14||y===19.6||x===23.6||x===28)&&y<34.35)rect(x,y,w,h,'#b7a485');}else if(x<zone.x+zone.w&&x+w>zone.x&&y<zone.y+zone.h&&y+h>zone.y)rect(x,y,w,h,'#c5b291');}
 for(const o of OBJECTS){if(!mapOwns(zone,o.x+o.w/2,o.y+o.h/2))continue;const [X,Y]=mapPoint(o.x+o.w/2,o.y+o.h/2,t);
 if(o.id==='fishing'){g.beginPath();g.ellipse(X,Y,o.w*.48*t.scale,o.h*.47*t.scale,0,0,Math.PI*2);g.fillStyle='#477e82';g.fill();g.strokeStyle='#c1ad8a';g.stroke();}
 else rect(o.x,o.y,o.w,o.h,'#302b23');
 g.font='600 11px system-ui';g.textAlign='center';g.textBaseline='middle';const label=MAP_LABELS[o.id]||o.id,tw=g.measureText(label).width+8;g.fillStyle='#26231eea';g.fillRect(X-tw/2,Y-8,tw,16);g.fillStyle='#f0dfbb';g.fillText(label,X,Y);}
 g.restore();if(zone.id!=='hall'){g.strokeStyle='#c6ad83';g.lineWidth=1.5;g.strokeRect(bx,by,zone.w*t.scale,zone.h*t.scale);}
 g.font='600 11px system-ui';g.textAlign='right';g.textBaseline='top';g.fillStyle='#ddc8a3';g.fillText('N ↑',436,6);return c;}
function drawMinimap(now,force=false){const panel=document.getElementById('minimap-panel');if(!panel||panel.hidden||(!force&&now-mapLastFrame<100))return;mapLastFrame=now;const cv=document.getElementById('minimap-canvas'),g=cv.getContext('2d');if(!g)return;
 const self=players[myId],loc=document.getElementById('minimap-location');if(!self){g.fillStyle='#211f19';g.fillRect(0,0,cv.width,cv.height);loc.textContent='Locating your character…';return;}
 const a=playerAnchor(self,now),zone=mapZone(a[0],a[1]),t=mapTransform(zone);
 if(!mapStatic||mapAreaKey!==zone.id){mapStatic=mapBackground(zone,t);mapAreaKey=zone.id;}
 g.drawImage(mapStatic,0,0);
 for(const p of Object.values(players)){if(p.id===myId||p.isSelf)continue;const b=playerAnchor(p,now);if(!mapOwns(zone,b[0],b[1]))continue;const [x,y]=mapPoint(b[0],b[1],t);g.beginPath();g.arc(x,y,4,0,Math.PI*2);g.fillStyle='#82c7d7';g.fill();g.strokeStyle='#213438';g.stroke();}
 const [x,y]=mapPoint(a[0],a[1],t),heading=self.heading??self.targetHeading??0,dx=Math.sin(heading),dy=Math.cos(heading);
 g.beginPath();g.arc(x,y,8,0,Math.PI*2);g.strokeStyle='#fff0b3';g.lineWidth=1.5;g.stroke();g.beginPath();g.moveTo(x+dx*12,y+dy*12);g.lineTo(x-dx*5+dy*5,y-dy*5-dx*5);g.lineTo(x-dx*5-dy*5,y-dy*5+dx*5);g.closePath();g.fillStyle='#f6cd67';g.fill();loc.textContent=zone.name;
}
