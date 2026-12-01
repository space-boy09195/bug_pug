/* Expanded courtyard and stair-linked upper level. */
let queuedFloorActivity=null;
function travelStairs(id){const next=queuedFloorActivity;queuedFloorActivity=null;closeAllPopups();cancelWalk();const up=id==='stairsUp';myX=(up?47.5:49.5)/WX;myY=(up?42.85:13.85)/WY;moveSelf();const p=players[myId];if(p){p.standFrom=null;p.prevDisplay=null;p.displayPos=[myX,myY];}recordVisit(id);navNotice(up?'Second floor • Upstairs lounge':'First floor • Main tavern');if(next){const o=OBJECTS.find(v=>v.id===next);if(o)requestActivity(o);}}
/* Solid timber staircase, continuous sloping handrails, real landing and framed exit.
   Stair transfer remains level-based, so the high landing ends at a doorway, not an exposed drop. */
function stairPrism(x0,x1,y0,y1,z0,z1,depth,id,colors=ART.oak){
 const A=[[x0,y0,z0],[x1,y0,z0],[x1,y1,z1],[x0,y1,z1]],B=A.map(v=>[v[0],v[1],v[2]-depth]);
 face(A,colors[0],id);for(let i=0;i<4;i++)face([A[i],B[i],B[(i+1)%4],A[(i+1)%4]],colors[i%2?2:1],id);
}
function drawExpansionStation(o){if(!o.id.startsWith('stairs'))return false;
 const {x,y,w,h,id}=o,up=true,high=2.35,N=12,landing=1.10,run=h-landing,step=run/N;
 const level=q=>up?high*(1-q):high*q;
 const start=up?y+landing:y,end=up?y+h:y+run,topY=up?y:y+run;
 const trim=['#c39a62','#9d7045','#775033'],wood=['#b98c55','#8a603c','#68472e'],dark=['#89613e','#68472e','#4d3527'];
 // Continuous closed side stringers keep the lower structure from appearing as floating steps.
 box3(x+.04,y+.02,w-.08,h-.04,.08,dark,id);
 stairPrism(x+.08,x+.27,start,end,level(0)+.13,level(1)+.13,.24,id,dark);
 stairPrism(x+w-.27,x+w-.08,start,end,level(0)+.13,level(1)+.13,.24,id,dark);
 for(let i=0;i<N;i++){const Y=start+i*step,z=up?level(i/N):level((i+1)/N);
  box3(x+.24,Y,w-.48,step+.003,z,wood,id);
  box3(x+.19,Y+.012,w-.38,step-.025,.075,trim,id,z);
  const noseY=up?Y+step-.045:Y;
  box3(x+.17,noseY,w-.34,.055,.055,trim,id,z+.024);
 }
 // Solid landing, aligned with uppermost tread; timber portal indicates the floor transition.
 box3(x+.12,topY,w-.24,landing,high,dark,id);
 artPlankTop(x+.16,topY+.04,w-.32,landing-.08,high+.078,id);
 const portalY=up?y+.06:y+h-.20;
 for(const X of [x+.20,x+w-.40])box3(X,portalY,.20,.17,1.65,wood,id,high);
 box3(x+.20,portalY,w-.40,.17,.19,trim,id,high+1.59);
 const Y=portalY+(up?.18:-.012);
 face([[x+.40,Y,high+.08],[x+w-.40,Y,high+.08],[x+w-.40,Y,high+1.59],[x+.40,Y,high+1.59]],'#30271e',id);
 face([[x+.57,Y+(up?.003:-.003),high+.18],[x+w-.57,Y+(up?.003:-.003),high+.18],[x+w-.57,Y+(up?.003:-.003),high+1.43],[x+.57,Y+(up?.003:-.003),high+1.43]],'#513d2b',id);
 // Rail endpoints are shared exactly by adjacent pieces; no floating disconnected blocks.
 for(const X of [x+.09,x+w-.23]){
   const rail=.13,railHeight=.84;
   for(let i=0;i<=N;i+=2){const q=i/N,Y=start+q*run-.065,z=level(q)+.065;
    box3(X,Y,rail,rail,railHeight,wood,id,z);
   }
   stairPrism(X-.035,X+rail+.035,start-.065,end+.065,level(0)+railHeight+.065,level(1)+railHeight+.065,.115,id,trim);
   const ly=up?topY+.09:topY+landing-.20;
   box3(X,ly,rail,rail,railHeight,wood,id,high+.065);
   const lo=up?ly:start+run-.065,hi=up?start+.065:ly+.13;
   box3(X-.035,lo,rail+.07,hi-lo,.115,trim,id,high+railHeight-.05);
 }
 return true;
}
function drawExpansion(){
// Clear central promenade; patio to the north and pond to the south.
artQuad(52.36,.25,23.4,33.4,.060,'#5b754b');
for(let y=1;y<34;y++)for(let x=53;x<76;x++)if(artNoise(x,y)>.35)artQuad(x+.06,y+.06,.87,.87,.061,artTint('#688451',.91+artNoise(x,y)*.16));
const paths=[[52.35,15.15,23.35,3.7],[60,2.1,3.4,30.2],[63.4,9.8,9.8,2.1],[63.4,21.0,10.2,2.1]];
for(const [x,y,w,h] of paths){artQuad(x,y,w,h,.066,'#89785d');for(let j=0;j<Math.ceil(h/.8);j++)for(let i=0;i<Math.ceil(w/1.05);i++){const X=x+i*1.05,Y=y+j*.8,ww=Math.min(1.01,x+w-X),hh=Math.min(.76,y+h-Y);if(ww>0&&hh>0)artQuad(X+.02,Y+.02,ww,hh,.068,artTint('#c1ad8a',.88+artNoise(X,Y)*.18));}}
for(const [x,y,w,h] of [[64.3,4.3,8.4,6.8],[64.0,22.2,10.0,8.0]]){artQuad(x,y,w,h,.069,'#796a50');artQuad(x+.14,y+.14,w-.28,h-.28,.070,'#b1a17c');}
for(const [x,y] of [[54.5,3],[72.9,2.4],[55.2,9],[74,12.4],[55,24],[56,30],[73.8,31.7]]){artCylinder(x,y,.063,.85,.12,'#817050',null,12);artCylinder(x,y,.185,.73,.035,'#544a35',null,12);artCylinder(x,y,.20,.24,1.42,'#765139',null,9);for(const [dx,dy,z,rad,col] of [[0,0,1.3,1.15,'#42673e'],[-.38,.12,1.70,.85,'#527c46'],[.34,-.15,1.78,.80,'#64874b'],[0,0,2.15,.65,'#789955']])artCylinder(x+dx,y+dy,z,rad,.65,col,null,9,rad*.38);}
for(const [x,y] of [[58.8,14.4],[64.4,19.7],[58.8,30],[64.4,3]]){box3(x-.18,y-.18,.36,.36,.13,ART.stone);box3(x-.10,y-.10,.20,.20,1.55,ART.oak);artLantern(x,y,1.55);}
for(const [x,y] of [[56.7,5.2],[56.7,11.5],[56.7,26.2],[71.8,13],[71.8,20.1]]){box3(x-.65,y-.33,1.3,.66,.16,ART.stone);artQuad(x-.56,y-.24,1.12,.48,.165,'#574635');for(let i=0;i<5;i++){const X=x-.45+i*.22;for(let k=0;k<3;k++){const a=k*2.1+i;face([[X,y,.17],[X+.12*Math.cos(a),y+.12*Math.sin(a),.52],[X+.18*Math.cos(a+.6),y+.18*Math.sin(a+.6),.35]],i%2?'#75934e':'#42683e');}artCylinder(X,y,.43,.075,.045,i%2?'#c8a57f':'#d4b96c',null,6,.06);}}
for(let i=0;i<8;i++){const x=54+i*2.9;box3(x,33,.18,.18,.88,ART.oak);if(i<7){box3(x,33.04,2.9,.10,.13,ART.oak,null,.60);box3(x,33.04,2.9,.10,.10,ART.oak,null,.25);}}
artQuad(.15,35.6,51.5,14.1,.062,'#674b32');artPlankTop(.3,35.8,51.1,13.8,.065);for(const [x,y,col] of [[4,37,'#68504e'],[25,37,'#4c6250']]){artQuad(x,y,17,10,.067,col);artQuad(x+.12,y+.12,16.76,.10,.068,'#b69b69');artQuad(x+.12,y+9.78,16.76,.10,.068,'#b69b69');}for(const [x,y,w,h] of [[.1,35.7,44.5,.25],[48.3,35.7,3.4,.25],[.1,35.7,.25,14]]){const start=worldFaces.length;box3(x,y,w,h,2.6,ART.oak);worldFaces.slice(start).forEach(f=>f.wall='north');}for(const [x,y] of [[3,36.5],[23,36.5],[42,36.5],[3,48],[23,48],[42,48]])artLantern(x,y,1.9);
}