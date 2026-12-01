/* Keyboard-only tavern controls. Native Tab/Enter/Space remain available. */
let keyboardStation=null,keyboardSelectionUntil=0;
function roomFocus(){document.getElementById('pub-room').focus({preventScroll:true});}
function keyboardStationList(){return [...OBJECTS].sort((a,b)=>distanceToObject(a)-distanceToObject(b));}
function nearestStation(){return keyboardStationList()[0];}
function keyboardPrompt(){const selected=keyboardStation&&performance.now()<keyboardSelectionUntil?OBJECTS.find(o=>o.id===keyboardStation):null;return selected||(pov==='first'?aimedStation():null)||((nearestStation()&&distanceToObject(nearestStation())<=2.4)?nearestStation():null);}
function cycleStation(reverse){const list=keyboardStationList();if(!list.length)return;const current=list.findIndex(o=>o.id===keyboardStation);const next=current<0?(reverse?list.length-1:0):(current+(reverse?-1:1)+list.length)%list.length;keyboardStation=list[next].id;keyboardSelectionUntil=performance.now()+15000;navNotice('Selected: '+list[next].label.replace(/^\S+\s/,'')+' • E to interact');}
function activeWindow(){return [...document.querySelectorAll('#pub-room .floating-window')].find(el=>!el.hidden&&getComputedStyle(el).display!=='none');}
function toggleKeyboardHelp(){const p=document.getElementById('keyboard-help');p.hidden=!p.hidden;if(!p.hidden){cancelWalk();Object.keys(keysDown).forEach(k=>keysDown[k]=false);p.querySelector('button').focus();}else roomFocus();}
function handleGameKey(e){
 if(!players[myId]||e.ctrlKey||e.metaKey||e.altKey||e.isComposing||e.defaultPrevented)return false;
 const k=e.key.toLowerCase(),target=e.target,typing=target.matches?.('input,textarea,select,iframe,[contenteditable]:not([contenteditable="false"])'),button=target.closest?.('button,a,[role="button"]');
 if(k==='escape'){if(!document.getElementById('activity-directory').hidden){e.preventDefault();toggleActivityDirectory(false);return true;}if(!document.getElementById('minimap-panel').hidden){e.preventDefault();toggleMinimap(false);return true;}if(pov==='first')setLookPaused(true);document.getElementById('keyboard-help').hidden=true;keyboardStation=null;roomFocus();return false;}
 if(typing)return false;
 if(k==='tab')return false;
 if(button&&(k==='enter'||k===' '||k.startsWith('arrow')))return false;
 const panel=activeWindow(),help=!document.getElementById('keyboard-help').hidden;
 if(help)return false;
 if(k==='?'||k==='f1'){e.preventDefault();if(!e.repeat)toggleKeyboardHelp();return true;}
 if(k==='l'&&pov==='first'){e.preventDefault();if(!e.repeat)setLookPaused(!mouseLookPaused);return true;}
 if(k==='g'){e.preventDefault();if(!e.repeat)toggleActivityDirectory();return true;}
 if(k==='b'){e.preventDefault();if(!e.repeat)toggleEmoteMenu();return true;}
 if(k==='c'){e.preventDefault();if(!e.repeat)toggleActivityCamera();return true;}
 if(k==='v'){e.preventDefault();if(!e.repeat)cyclePOV();return true;}
 if(k==='m'){e.preventDefault();if(!e.repeat)toggleMinimap();return true;}
 if(k==='q'||k==='r'||k==='z'||k==='x'||k==='+'||k==='='||k==='-'||k==='0'){e.preventDefault();if(k==='q')changeView(-Math.PI/12);else if(k==='r')changeView(Math.PI/12);else if(k==='z')changeView(0,0,-.06);else if(k==='x')changeView(0,0,.06);else if(k==='0')resetView();else changeView(0,k==='-'?-.10:.10);return true;}
 if(panel||activeActivity){return false;}
 if(k==='f'){e.preventDefault();if(!e.repeat)cycleStation(e.shiftKey);return true;}
 if(k==='e'){e.preventDefault();if(!e.repeat){const o=keyboardPrompt();if(o){keyboardStation=null;requestActivity(o);}else navNotice('No nearby activity • F to select a station, then E');}return true;}
 if(k===' '&&!button){e.preventDefault();if(!e.repeat)requestJump();return true;}
 if(k==='j'){e.preventDefault();if(!e.repeat){document.getElementById('journal-toggle').click();document.getElementById('journal-close').focus();}return true;}
 if(k==='t'||(k==='enter'&&!button)){e.preventDefault();if(!e.repeat){if(document.getElementById('app').classList.contains('chat-collapsed'))document.getElementById('chat-toggle').click();const input=document.getElementById('chat-input');(input.disabled?(chatMode==='private'?document.getElementById('dm-recipient'):document.querySelector('[data-chat="global"]')):input).focus();}return true;}
 if(/^[1-9]$/.test(k)){e.preventDefault();if(!e.repeat){const ids=['bar','table2','shelf','board','music','cauldron','table1','fire','barrel'];const o=OBJECTS.find(o=>o.id===ids[Number(k)-1]);if(o){keyboardStation=null;requestActivity(o);}}return true;}
 return false;
}
