/* Shared humanoid sitting rig. All positions are in world tiles; +y faces the table. */
const SIT_ENTER_MS=720,SIT_EXIT_MS=520;
const SIT_SPEC={'🪲':{width:.23,torso:.28,head:.67,shell:.32},'🐝':{width:.21,torso:.25,head:.64,shell:.29},'🦋':{width:.15,torso:.20,head:.68,shell:.17},'🐜':{width:.17,torso:.21,head:.69,shell:.25},'🐛':{width:.21,torso:.24,head:.64,shell:.24},'🪳':{width:.20,torso:.23,head:.66,shell:.28}};
function sitEase(t){t=Math.max(0,Math.min(1,t));return t*t*(3-2*t);}
function seatProgress(p,now){return Math.max(0,Math.min(1,(now-(p.poseAt??now))/SIT_ENTER_MS));}
function standProgress(p,now){return Math.max(0,Math.min(1,(now-(p.standAt??now))/SIT_EXIT_MS));}
function seatedWeight(p,now){if(p.seat)return sitEase((seatProgress(p,now)-.18)/.82);if(p.freeSit)return sitEase(seatProgress(p,now));if(p.standFrom&&standProgress(p,now)<1)return (p.standBlend??1)*(1-sitEase(standProgress(p,now)/.78));return 0;}
function chairAnchor(p,slot,now){const t=seatProgress(p,now),a=sitEase((t-.15)/.55),b=sitEase((t-.22)/.78),start=p.sitFrom||[p.x*WX,p.y*WY,0];return [start[0]+(slot.x-start[0])*a,start[1]+(slot.y-start[1])*a,slot.height*b];}
function risingAnchor(p,now){const t=standProgress(p,now),a=sitEase((t-.22)/.78),b=sitEase(t/.80);return [p.standFrom[0]+(p.x*WX-p.standFrom[0])*a,p.standFrom[1]+(p.y*WY-p.standFrom[1])*a,p.standFrom[2]*(1-b)];}
function seatTransitionActive(p,now){return !!p&&((p.seat&&seatProgress(p,now)<1)||(p.standFrom&&standProgress(p,now)<1));}
function seatedLegJoints(side,originZ,chair,spec){const hip=[side*spec.width*.65,.02,.14],knee=chair?[side*spec.width*.88,.43,.12]:[side*spec.width*1.28,.34,.12],ankle=chair?[side*spec.width*.88,.46,.045-originZ]:[side*spec.width*1.28,.54,.045-originZ];return {hip,knee,ankle,toe:[ankle[0],ankle[1]+.16,ankle[2]]};}
