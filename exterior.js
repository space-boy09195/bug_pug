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
 // The east wall has a genuine four-tile doorway at the existing courtyard access.
 start=worldFaces.length;
 function facade(x,y,w,d){box3(x,y,w,d,H,plaster);box3(x-.015,y-.015,w+.03,d+.03,.22,ART.stone);box3(x-.02,y-.02,w+.04,d+.04,.13,oak,null,1.0);box3(x-.035,y-.035,w+.07,d+.07,.25,oak,null,H-.25);const along=w>d,L=along?w:d;for(let k=0;k<L;k+=3.1)box3(along?x+k:x-.025,along?y-.025:y+k,along?.17:w+.05,along?d+.05:.17,H,oak);}
 facade(52,0,.35,15);facade(52,19,.35,15);facade(0,-.32,52,.32);facade(-.32,0,.32,34);facade(0,34,52,.35);
 box3(52,15,.35,4,1.15,oak,null,3.30);
 for(const y of [15,18.7])box3(51.92,y,.53,.30,3.30,oak);
 // Exterior-facing window frames and glazing on the courtyard wall.
 for(const y of [3,9,23,29]){box3(52.36,y,.13,2.5,1.6,oak,null,1.42);face([[52.502,y+.17,1.60],[52.502,y+2.33,1.60],[52.502,y+2.33,2.85],[52.502,y+.17,2.85]],'#e4b877');box3(52.51,y+1.19,.08,.12,1.25,oak,null,1.60);box3(52.51,y+.17,.08,2.16,.12,oak,null,2.18);box3(52.32,y-.08,.34,2.66,.13,oak,null,1.28);}
 for(const y of [14.4,19.6]){box3(52.34,y-.10,.22,.20,.30,ART.iron,null,2.65);box3(52.50,y-.05,.36,.10,.10,ART.iron,null,2.84);artLantern(52.92,y,2.42);}
 tagFaces(start,'mainExterior');
 // Main roof: broad gabled roof and an integrated raised dormer representing the upper storey from outdoors.
 start=worldFaces.length;const x0=-.55,x1=52.85,y0=-.65,y1=34.70,mid=(y0+y1)/2,eave=4.65,ridge=8.7;
 function roof(xa,xb,ya,yb,z0,z1){const m=(ya+yb)/2;for(const [a,b,c,d] of [[ya,m,z0,z1],[m,yb,z1,z0]]){stairPrism(xa,xb,a,b,c,d,.19,null,['#684638','#493226','#52382c']);const n=Math.ceil((b-a)/.92);for(let j=0;j<n;j++){const t=j/n,u=(j+1)/n,Y=a+(b-a)*t,Y2=a+(b-a)*u,Z=c+(d-c)*t,Z2=c+(d-c)*u;for(let X=xa-(j%2)*.42;X<xb;X+=.85){const A=Math.max(xa,X),B=Math.min(xb,X+.80);if(B-A>.025)stairPrism(A,B,Y,Y2-.02,Z+.035,Z2+.035,.055,null,[artTint('#845844',.88+artNoise(X,Y)*.22),'#644331','#57392a']);}}}for(const X of [xa,xb])face([[X,ya,z0],[X,yb,z0],[X,m,z1]],'#bd9e77');box3(xa,m-.12,xb-xa,.24,.17,oak,null,z1-.035);}
 roof(x0,x1,y0,y1,eave,ridge);
 // Small upper facade faces the courtyard and gives the exterior a two-storey silhouette.
 box3(44.1,11.0,8.1,12,3.1,plaster,null,5.6);
 for(const y of [11,14.9,18.8,22.8])box3(52.12,y,.24,.19,3.1,oak,null,5.6);
 for(const y of [12.0,16.0,20.0]){box3(52.22,y,.14,2.05,1.55,oak,null,6.45);face([[52.372,y+.14,6.59],[52.372,y+1.91,6.59],[52.372,y+1.91,7.86],[52.372,y+.14,7.86]],'#d3a76c');box3(52.38,y+.97,.08,.11,1.27,oak,null,6.59);}
 roof(43.75,52.7,10.6,23.4,8.65,10.25);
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
