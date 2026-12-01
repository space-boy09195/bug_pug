/* First-floor ceiling and courtyard-facing exterior. Upper level remains a separate playable map. */
function outdoorView(){return !!players[myId]&&myX*WX>52.35&&myY*WY<34.35;}
function mainInsideView(){return !!players[myId]&&myX*WX<=52.35&&myY*WY<34.35;}
function tagFaces(start,key){for(let i=start;i<worldFaces.length;i++)worldFaces[i][key]=true;}
function drawMainArchitecture(){
 const H=4.45,oak=ART.oak,plaster=['#d7c4a3','#c1ab8b','#a89274'];
 // Ceiling with an underside (box3 has no bottom), timber joists and supported pendant lights.
 let start=worldFaces.length;
 box3(0,0,52,34,.16,oak,null,H);
 face([[0,0,H],[0,34,H],[52,34,H],[52,0,H]],'#92704e');
 for(let x=.4;x<52;x+=3.4)box3(x,.25,.24,33.5,.23,oak,null,H-.23);
 for(const y of [7,17,27])box3(.15,y,51.7,.27,.30,oak,null,H-.35);
 tagFaces(start,'mainCeiling');
 for(const [x,y] of [[7,7],[17,7],[33,7],[43,7],[7,27],[17,27],[33,27],[43,27],[15,17],[37,17]]){
   box3(x-.05,y-.05,.10,.10,.64,ART.iron,null,3.51);
   artCylinder(x,y,3.39,.37,.10,'#6d5035',null,12);
   for(let i=0;i<4;i++){const a=i*Math.PI/2,X=x+.26*Math.cos(a),Y=y+.26*Math.sin(a);artCylinder(X,Y,3.13,.105,.23,'#e5b779',null,6);artCylinder(X,Y,3.36,.13,.06,'#735638',null,6);}
   addArtLight(x,y,3.1,'#ffd095',1.4);
 }
 // One consistent set of physical walls; courtyard windows and lanterns are exterior accents.
 drawUnifiedWalls();
 // Main roof: broad gabled roof and an integrated raised dormer representing the upper storey from outdoors.
 start=worldFaces.length;const x0=-.55,x1=52.85,y0=-.65,y1=34.70,mid=(y0+y1)/2,eave=4.65,ridge=8.7;
 function roof(xa,xb,ya,yb,z0,z1){const m=(ya+yb)/2;
 for(const [A,B,C,D] of [[ya,m,z0,z1],[m,yb,z1,z0]]){
  const rows=Math.ceil((B-A)/1.0),cols=Math.ceil((xb-xa)/1.1);
  for(let j=0;j<rows;j++)for(let i=0;i<cols;i++){
   const x=xa+(xb-xa)*i/cols,X=xa+(xb-xa)*(i+1)/cols,y=A+(B-A)*j/rows,Y=A+(B-A)*(j+1)/rows,z=C+(D-C)*j/rows,Z=C+(D-C)*(j+1)/rows;
   face([[x,y,z],[X,y,z],[X,Y,Z],[x,Y,Z]],artTint('#754b36',.92+artNoise(i,j)*.17));
  }
  face([[xa,A,C-.19],[xb,A,C-.19],[xb,B,D-.19],[xa,B,D-.19]],'#493226');
  for(const X of [xa,xb])face([[X,A,C],[X,B,D],[X,B,D-.19],[X,A,C-.19]],'#513426');
  face([[xa,A,C],[xb,A,C],[xb,A,C-.19],[xa,A,C-.19]],'#503525');
  face([[xa,B,D],[xb,B,D],[xb,B,D-.19],[xa,B,D-.19]],'#503525');
 }
 for(const X of [xa,xb])face([[X,ya,z0-.19],[X,yb,z0-.19],[X,m,z1-.19]],'#9c7b57');
 box3(xa,m-.09,xb-xa,.18,.13,oak,null,z1-.02);
 }

 roof(x0,x1,y0,y1,eave,ridge);
 box3(18.9,3.0,1.0,1.2,6.5,ART.stone,null,4.2);box3(18.75,2.85,1.3,1.5,.22,ART.stone,null,10.7);
 tagFaces(start,'mainRoof');
}
// Landscape ring sits beyond all playable collision boundaries; no invisible barriers inside garden.
function drawOutdoorScenery(){const start=worldFaces.length,cx=63,cy=17;
 // Sky band in the distance: horizon pale, zenith blue; each sector has vertical color strips.
 const R=73,N=48,P=(i,r,z)=>[cx+Math.cos(i*Math.PI*2/N)*r,cy+Math.sin(i*Math.PI*2/N)*r,z];
 const colors=['#b9ced4','#a7c4d2','#8eafc8','#7399bd','#6388b1'];
 for(let j=0;j<5;j++)for(let i=0;i<N;i++)face([P(i,R,-3+j*8),P(i+1,R,-3+j*8),P(i+1,R,5+j*8),P(i,R,5+j*8)],colors[j]);
 // Two concentric mountain ranges, triangulated rather than concave polygons.
 for(const [rad,low,amp,col] of [[59,8,12,'#8493a4'],[43,4,9,'#647f80'],[29,2,4,'#4d705a']]){
  const heights=Array.from({length:N},(_,i)=>low+amp*(.18+.82*artNoise(i,rad)));
  for(let i=0;i<N;i++){const j=(i+1)%N,A=P(i,rad,-2),B=P(j,rad,-2),C=P(j,rad,heights[j]),D=P(i,rad,heights[i]);face([A,B,C,D],artTint(col,.92+artNoise(i,rad+1)*.12));}
 }
 // Distant ground beyond the fence, not navigable.
 for(let i=0;i<N;i++)face([P(i,14,-.20),P(i+1,14,-.20),P(i+1,58,-.20),P(i,58,-.20)],'#637d56');
 tagFaces(start,'outdoorScenery');
}

function isMainBoundary(x,y,w,d){return y<35.5&&((x===52&&d>=15)||(y===34&&w===52));}
function drawUnifiedWalls(){
 const H=4.45,plaster=['#d4c1a1','#c2ad8d','#ac9779'];
 function wall(x,y,w,d,height=H){const start=worldFaces.length,along=w>d,L=along?w:d;box3(x,y,w,d,height,plaster);box3(x-.012,y-.012,w+.024,d+.024,.15,ART.oak);box3(x-.018,y-.018,w+.036,d+.036,.12,ART.oak,null,1.06);box3(x-.026,y-.026,w+.052,d+.052,.20,ART.oak,null,height-.20);
 for(let k=.05;k<L-.08;k+=2.9){const X=along?x+k:x-.03,Y=along?y-.03:y+k;box3(X,Y,along?Math.min(.14,L-k):w+.06,along?d+.06:Math.min(.14,L-k),height,ART.oak);}
 // Continuous lower wood panel on both faces, away from plaster surface.
 if(along){for(const Y of [y-.007,y+d+.007])face([[x,Y,.15],[x+w,Y,.15],[x+w,Y,1.06],[x,Y,1.06]],'#79583d');}
 else{for(const X of [x-.007,x+w+.007])face([[X,y,.15],[X,y+d,.15],[X,y+d,1.06],[X,y,1.06]],'#79583d');}
 tagFaces(start,'architecturalWall');
 }
 for(const v of [[0,-.32,52,.32],[-.32,0,.32,34],...ROOM_WALLS.filter(([x,y,w,d])=>!isUpperExterior(x,y,w,d)&&!(x===52&&y===34&&w===24))])wall(...v);
 // Real lintels span only the actual door openings, not their traversable floor.
 for(const [x,y,w] of [[10,14,4],[38,14,4],[47.6,14,3.8],[10,19.6,4],[38,19.6,4]]){const s=worldFaces.length;box3(x,y,w,.4,H-3.15,plaster,null,3.15);box3(x-.04,y-.04,w+.08,.48,.18,ART.oak,null,3.12);tagFaces(s,'architecturalWall');}
 let s=worldFaces.length;box3(52,15,.35,4,H-3.15,plaster,null,3.15);box3(51.96,15,.43,4,.18,ART.oak,null,3.10);tagFaces(s,'architecturalWall');
 // Interior and exterior east wall windows have separate offsets, no duplicate faces.
 for(const y of [3,9,23,29]){s=worldFaces.length;for(const X of [51.88,52.37]){box3(X,y,.12,2.5,1.6,ART.oak,null,1.42);const xx=X<52?X-.012:X+.132,sign=X<52?-1:1;face([[xx,y+.16,1.58],[xx,y+2.34,1.58],[xx,y+2.34,2.86],[xx,y+.16,2.86]],'#a7b8b4');box3(xx+(sign<0?-.045:.002),y+1.19,.045,.12,1.28,ART.oak,null,1.58);box3(xx+(sign<0?-.045:.002),y+.16,.045,2.18,.10,ART.oak,null,2.17);}tagFaces(s,'architecturalWall');}
 // Wall-mounted lights on corridor partitions, physically attached.
 for(const [x,y,dir] of [[3,14.4,1],[21,14.4,1],[31,14.4,1],[46,14.4,1],[3,19.6,-1],[21,19.6,-1],[31,19.6,-1],[49,19.6,-1]]){const s=worldFaces.length;box3(x-.10,y+(dir<0?-.12:0),.20,.12,.30,ART.iron,null,2.58);box3(x-.04,Math.min(y,y+dir*.37),.08,.37,.10,ART.iron,null,2.74);artLantern(x,y+dir*.36,2.35);tagFaces(s,'architecturalWall');}
 for(const y of [14.4,19.6]){box3(52.34,y-.10,.22,.20,.30,ART.iron,null,2.65);box3(52.50,y-.05,.36,.10,.10,ART.iron,null,2.84);artLantern(52.92,y,2.42);}
}
function overheadUpper(){return !!players[myId]&&myY*WY>=35.5;}
function overheadBounds(){return overheadUpper()?{x0:0,x1:52,y0:35.5,y1:50}:{x0:0,x1:76,y0:0,y1:34.35};}
function floorFace(f,upper){const y=f.v.reduce((s,v)=>s+v[1],0)/f.v.length;return upper?y>=35.5:y<35.5;}
function drawOverheadCutaways(){const start=worldFaces.length;for(const [x,y,w,d] of [...ROOM_WALLS,[0,-.20,52,.20],[-.20,0,.20,34]])box3(x,y,w,d,.47,['#b6a186','#88745e','#74624e']);tagFaces(start,'overheadCutaway');}
function overheadPlayerVisible(p){return pov!=='overhead'||activityCameraActive()||((p.y*WY>=35.5)===overheadUpper());}
