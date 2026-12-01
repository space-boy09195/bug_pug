/* Original procedural pixel sprites; no external art dependencies. */
const BUG_ART={
 '🦋':['..a......a..','.aba....aba.','abcca..accba','abccaddaccba','.abadde daba.'.replace(' ',''),'..aaddddaa..','...adddda...','..abadda ba..'.replace(' ',''),'.ab..dd..ba.','.....aa.....'],
 '🐝':['...a....a...','....a..a....','..eeaaaaee..','.eeabbbbee..','.eabbbbbb ae'.replace(' ',''),'..acbccba...','..abbbbba...','...aaaaa....','....a.a.....'],
 '🪲':['...a....a...','....aaaa....','...abbbba...','..acbbbbca..','.aabbbbbbaa.','..abbabbba..','.aabbabbaa..','..abbabba...','...aaaaa....'],
 '🐜':['...a....a...','....aaaa....','...abbbba...','....aaaa....','..a.abba.a..','...aaaaaa...','..abbbbbba..','.aabbbbbbaa.','...aaaaaa...'],
 '🐛':['............','..a..a......','...aa.......','..abbaa.....','..abbbbaaa..','...abcbcbba.','..abcbcbcbba','...aaaaaaa..','....a.a.a...'],
 '🪳':['..a......a..','...a....a...','....aaaa....','...abbbba...','..abbbbbba..','.aabbbbbbaa.','..abccccba..','.aabccccbaa.','...aaaaaa...']
};
const BUG_PALETTE={'🦋':['#21192b','#b58cff','#f1c1ff','#563b80','#ded0ff'],'🐝':['#21192b','#ffcf61','#956136','#6d402e','#bde4ed'],'🪲':['#18242b','#50bca0','#a0e4af','#245d63','#eeeac1'],'🐜':['#291b28','#ce7770','#f9b39a','#743b4c','#f7e7cd'],'🐛':['#222c25','#9ac86e','#d5e99d','#527a44','#f5e8b8'],'🪳':['#29212b','#a98055','#d8ae72','#5f403b','#f5e8b8']};
function makeBugSprite(emoji){const c=document.createElement('canvas');c.width=12;c.height=12;c.className='bug-sprite';c.setAttribute('aria-hidden','true');const x=c.getContext('2d');const palette=BUG_PALETTE[emoji]||BUG_PALETTE['🪲'];const art=BUG_ART[emoji]||BUG_ART['🪲'];art.forEach((row,y)=>[...row].forEach((v,i)=>{if(v!=='.'){x.fillStyle=palette['abcde'.indexOf(v)]||palette[0];x.fillRect(i,y+1,1,1)}}));return c;}
