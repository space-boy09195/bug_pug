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
 const {x,y,w,h,id}=o;if(id==='stairsDown'){drawDescendingStairs(o);return true;}const up=true,high=2.35,N=12,landing=1.10,run=h-landing,step=run/N;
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
 const entryY=y+h+.02;box3(x-.65,entryY,.35,.28,3.3,ART.oak,id);box3(x+w+.10,entryY,.35,.28,3.3,ART.oak,id);box3(x-.65,entryY,w+1.10,.28,.38,ART.oak,id,2.92);face([[x+.35,entryY+.29,3.01],[x+w-.35,entryY+.29,3.01],[x+w-.35,entryY+.29,3.23],[x+.35,entryY+.29,3.23]],'#b49260',id);return true;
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
for(const [X,Y,W,H] of [[.15,35.6,51.5,1.4],[.15,37,45.85,5],[49,37,2.65,5],[.15,42,51.5,7.7]]){artQuad(X,Y,W,H,.062,'#674b32');artPlankTop(X,Y,W,H,.065);}drawUpperFixtures();drawUpperArchitecture();
}
const UPPER_FIXTURES=[{kind:'shelf',x:3,y:36.7,w:5,h:1.05},{kind:'shelf',x:27,y:36.7,w:7,h:1.05},{kind:'desk',x:39,y:37,w:4,h:1.6},{kind:'cabinet',x:39,y:46,w:4,h:1.3},{kind:'planter',x:2,y:47,w:1.2,h:1.2},{kind:'planter',x:24,y:47,w:1.2,h:1.2}];
function drawUpperFixtures(){for(const o of UPPER_FIXTURES){const {x,y,w,h,kind}=o;if(kind==='shelf'){box3(x,y,w,h,2.1,ART.oak);for(let j=0;j<3;j++){box3(x+.12,y+h-.03,w-.24,.10,.08,ART.oak,null,.42+j*.55);for(let i=0;i<Math.floor(w/.33);i++){const X=x+.16+i*.33;box3(X,y+.18,.24,h-.20,.30+artNoise(i,j)*.12,[['#a77d50','#815039','#68412c'],['#84936b','#566e4b','#40513a'],['#91768e','#6b536c','#4b384b']][(i+j)%3],null,.49+j*.55);}}}else if(kind==='bench'){box3(x,y,w,h,.22,ART.oak);box3(x+.12,y+.12,w-.24,h-.24,.18,['#92735a','#694e3b','#4d392e'],null,.42);box3(x,y,.20,h,.70,ART.oak,null,.60);box3(x+.18,y,.20,h,.52,['#92735a','#694e3b','#4d392e'],null,.65);for(const Y of [y,y+h-.17])box3(x,Y,w,.17,.24,ART.oak,null,.60);}else if(kind==='planter'){artCylinder(x+w/2,y+h/2,.06,.52,.45,'#9a6d49',null,10,.62);for(let i=0;i<8;i++){const a=i*Math.PI/4,X=x+w/2,Y=y+h/2;face([[X,Y,.47],[X+.48*Math.cos(a),Y+.48*Math.sin(a),1.18],[X+.25*Math.cos(a+.7),Y+.25*Math.sin(a+.7),.72]],i%2?'#799653':'#486c41');}}else{box3(x,y,w,h,.86,ART.oak);box3(x-.04,y-.04,w+.08,h+.08,.14,ART.oak,null,.86);artPlankTop(x,y,w,h,1.005);artLantern(x+w-.4,y+.3,1.01);if(kind==='desk'){box3(x+.7,y+.35,.75,.55,.08,['#cdb98c','#a2885b','#715338'],null,1.01);artQuad(x+.74,y+.39,.67,.47,1.095,'#dfcfaa');}}}
 // Reading and lounge rugs have matching narrow borders, with a clear central hall.
 for(const [x,y,w,h] of [[2.5,38.4,19.7,6.6],[26,38.4,17.8,6.6]]){artQuad(x,y,w,h,.071,'#ad9265');artQuad(x+.13,y+.13,w-.26,h-.26,.072,x<10?'#72524a':'#52654c');}

}

function drawDescendingStairs(o){const {x,y,w,h,id}=o,N=12,landing=.80,run=h-landing,step=run/N,depth=2.15;const trim=['#c39a62','#9d7045','#775033'];
// Visible descending profile is rendered in a recessed well; top tread is level with the upper floor.
// A dark backing prevents the ground beneath the separate level from showing through.
box3(x+.12,y+.08,w-.24,.16,2.7,ART.oak,id);face([[x+.28,y+.26,.085],[x+w-.28,y+.26,.085],[x+w-.28,y+.26,2.48],[x+.28,y+.26,2.48]],'#26231f',id);
for(let i=0;i<N;i++){const Y=y+i*step,z=.10-depth*(N-i)/N;box3(x+.20,Y,w-.40,step+.004,.12,trim,id,z);}
// Surface-height landing at the south end, railings alongside opening.
box3(x+.12,y+run,w-.24,landing,.08,ART.oak,id);artPlankTop(x+.16,y+run+.03,w-.32,landing-.06,.084,id);
for(const X of [x+.08,x+w-.22]){for(let j=0;j<4;j++){const Y=y+.13+j*(h-.26)/3;box3(X,Y,.14,.14,.90,ART.oak,id,.075);}box3(X-.035,y+.09,.21,h-.15,.12,trim,id,.91);}
const entryY=y+h+.02;for(const X of [x-.65,x+w+.10])box3(X,entryY,.35,.28,2.75,ART.oak,id);box3(x-.65,entryY,w+1.10,.28,.32,ART.oak,id,2.43);
}
function insideDownWell(x,y){return x>=46.2&&x<48.8&&y>=37&&y<41.2;}

function drawSofa(o){const {x,y,w,h,id}=o,cloth=['#a08365','#795b45','#503b2d'];for(const X of [x+.14,x+w-.28])for(const Y of [y+.14,y+h-.28])box3(X,Y,.14,.14,.23,ART.oak,id);box3(x,y,w,h,.22,ART.oak,id,.20);for(let i=0;i<2;i++)box3(x+.28,y+.16+i*(h-.32)/2,w-.42,(h-.32)/2-.025,.18,cloth,id,.42);box3(x,y,.20,h,.70,ART.oak,id,.60);box3(x+.18,y+.12,.20,h-.24,.52,cloth,id,.65);for(const Y of [y,y+h-.17])box3(x,Y,w,.17,.24,ART.oak,id,.60);}
function isUpperExterior(x,y,w,d){return y>=35.5&&(w>=51||d>=14);}
function upperWall(x,y,w,d,side){const start=worldFaces.length,H=4.45,along=w>d,L=along?w:d;box3(x,y,w,d,H,['#d5c2a3','#c6b394','#ab987e']);box3(x-.015,y-.015,w+.03,d+.03,.16,ART.oak);box3(x-.025,y-.025,w+.05,d+.05,.14,ART.oak,null,1.04);box3(x-.035,y-.035,w+.07,d+.07,.22,ART.oak,null,H-.22);
const count=Math.ceil(L/3.25),span=L/count;for(let i=0;i<count;i++){const k=i*span,X=along?x+k:x,Y=along?y:y+k;box3(X-.025,Y-.025,along?.17:w+.05,along?d+.05:.17,H,ART.oak);if(along){const yy=side==='north'?y+d+.012:y-.012;face([[X+.17,yy,.17],[X+span-.03,yy,.17],[X+span-.03,yy,1.04],[X+.17,yy,1.04]],'#79583d');}else{const xx=side==='west'?x+w+.012:x-.012;face([[xx,Y+.17,.17],[xx,Y+span-.03,.17],[xx,Y+span-.03,1.04],[xx,Y+.17,1.04]],'#79583d');}}
worldFaces.slice(start).forEach(f=>f.wall=side);}
function drawUpperArchitecture(){
for(const v of [[0,35.5,52,.35,'north'],[0,49.65,52,.35,'south'],[0,35.5,.35,14.5,'west'],[52,35.5,.35,14.5,'east']])upperWall(...v);
// Inset decorative window glazing, fixed to the actual north wall.
for(const X of [10,16,22,36,42]){const start=worldFaces.length,Y=35.87;box3(X,Y,2.35,.12,1.68,ART.oak,null,1.52);face([[X+.14,Y+.132,1.66],[X+2.21,Y+.132,1.66],[X+2.21,Y+.132,3.06],[X+.14,Y+.132,3.06]],'#9aafab');box3(X+1.12,Y+.14,.11,.09,1.40,ART.oak,null,1.66);box3(X+.14,Y+.14,2.07,.09,.11,ART.oak,null,2.30);box3(X-.08,Y+.05,2.51,.32,.12,ART.oak,null,1.42);worldFaces.slice(start).forEach(f=>f.wall='north');}
// Attached wall sconces and suspended lanterns. Every fixture has a physical support.
for(const X of [5,13,21,29,37,44]){const start=worldFaces.length;box3(X-.12,35.86,.24,.16,.38,ART.iron,null,2.65);box3(X-.055,36.0,.11,.48,.11,ART.iron,null,2.87);artLantern(X,36.45,2.40);addArtLight(X,37.1,2.3,'#ffd095',1.5);worldFaces.slice(start).forEach(f=>f.wall='north');}
for(const X of [8,19,30,41]){const Y=43.5;box3(X-.045,Y-.045,.09,.09,.79,ART.iron,null,3.36);artCylinder(X,Y,3.24,.46,.10,'#735638',null,12);for(let j=0;j<6;j++){const a=j*Math.PI/3,lx=X+.32*Math.cos(a),ly=Y+.32*Math.sin(a);artCylinder(lx,ly,2.96,.10,.23,'#e6b875',null,6);artCylinder(lx,ly,3.19,.13,.06,'#735638',null,6);}addArtLight(X,Y,3.1,'#ffd095',1.7);}
// Roof and ceiling only rendered for interior perspective views on this level.
// Tag all roof geometry for automatic cutaway; ceiling beams also disappear in overhead.
const start=worldFaces.length;box3(-.08,35.42,52.48,14.66,.15,['#8e6542','#765333','#5d412c'],null,4.45);face([[0,35.5,4.45],[0,50,4.45],[52,50,4.45],[52,35.5,4.45]],'#92704e');for(let X=1;X<52;X+=3.5)box3(X,35.85,.20,13.80,.25,ART.oak,null,4.16);box3(.35,42.55,51.65,.28,.28,ART.oak,null,4.12);
const x0=-.40,x1=52.65,y0=35.10,y1=50.4,mid=(y0+y1)/2,eave=4.62,ridge=6.4;
for(const [ya,yb,za,zb] of [[y0,mid,eave,ridge],[mid,y1,ridge,eave]]){stairPrism(x0,x1,ya,yb,za,zb,.14,null,['#714d3b','#50382c','#51382d']);for(let X=x0;X<x1;X+=.82){const xx=Math.min(x1,X+.77);stairPrism(X,xx,ya,yb,za+.02,zb+.02,.06,null,[artTint('#865a44',.86+artNoise(X,ya)*.22),'#5c4032','#644633']);}}
for(const X of [x0,x1])face([[X,y0,eave],[X,y1,eave],[X,mid,ridge]],'#9d7955');box3(x0,mid-.10,x1-x0,.20,.16,ART.oak,null,ridge-.01);worldFaces.slice(start).forEach(f=>f.upperRoof=true);
}
