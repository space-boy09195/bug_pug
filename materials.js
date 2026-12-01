/* Deterministic retro materials; no remote asset dependencies. */
const ART={oak:['#b28a58','#785137','#50382a'],iron:['#839091','#515d61','#384347'],stone:['#a59c86','#777468','#55584f'],brass:['#d5b16b','#a47c42','#71552e'],cloth:['#87504a','#673b36','#4b2c2a']};
function artTint(hex,f){return '#'+[1,3,5].map(i=>Math.max(0,Math.min(255,Math.round(parseInt(hex.slice(i,i+2),16)*f))).toString(16).padStart(2,'0')).join('');}
function artNoise(x,y){return ((Math.sin(x*127.1+y*311.7)*43758.5453)%1+1)%1;}
function artTile(x,y,area){const col=area?area.color:'#827d6a';return artTint(col,.86+artNoise(x,y)*.24);}
function artQuad(x,y,w,h,z,col,id){face([[x,y,z],[x+w,y,z],[x+w,y+h,z],[x,y+h,z]],col,id);}
function artCylinder(x,y,z,r,h,col,id,n=8,rTop=r){const A=Array.from({length:n},(_,i)=>[x+r*Math.cos(i*2*Math.PI/n),y+r*Math.sin(i*2*Math.PI/n),z]),B=A.map((v,i)=>[x+rTop*Math.cos(i*2*Math.PI/n),y+rTop*Math.sin(i*2*Math.PI/n),z+h]);for(let i=0;i<n;i++)face([A[i],A[(i+1)%n],B[(i+1)%n],B[i]],artTint(col,.72+.24*(1+Math.cos(i*2*Math.PI/n-.6))/2),id);face(B,artTint(col,1.15),id);}
function artPlankTop(x,y,w,d,z,id){for(let i=0;i<Math.ceil(w/.64);i++){const a=x+i*.64,b=Math.min(.625,x+w-a);if(b<=0)continue;artQuad(a,y,b,d,z,artTint('#b58a57',.87+artNoise(i,x)*.23),id);}}
