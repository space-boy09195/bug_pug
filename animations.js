/* Shared easing and gait helpers for procedural character models. */
function animEase(t){t=Math.max(0,Math.min(1,t));return t*t*(3-2*t);}
function animGait(phase,weight,side,index){const p=phase+(index%2)*Math.PI+(side===1?Math.PI:0);return {stride:Math.cos(p)*.21*weight,lift:Math.max(0,Math.sin(p))*.18*weight};}
