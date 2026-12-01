/* Jump is cosmetic vertical movement; horizontal collisions remain solid. */
const JUMP_MS=650,JUMP_HEIGHT=.68;
function jumpOffset(p,now){if(p.jumpAt==null)return 0;const t=(now-p.jumpAt)/JUMP_MS;return t>=0&&t<1?JUMP_HEIGHT*4*t*(1-t):0;}
function requestJump(){const p=players[myId];if(!p||activeActivity||activeWindow()||seatTransitionActive(p,performance.now())||jumpOffset(p,performance.now())>0)return;if(seatedAt){standUp();navNotice('Standing up • Space to jump');return;}endActivityCamera();playGesture(myId,'jump');navNotice('Jump!');}
