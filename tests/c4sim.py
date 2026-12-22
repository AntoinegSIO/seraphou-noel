import sys, json
from playwright.sync_api import sync_playwright
JS = r"""
(args)=>{
 const OLD=f=>f<=0?{win:.8,block:.5,rand:.38,trap:.6}:f===1?{win:.7,block:.38,rand:.45,trap:.45}:{win:.5,block:.22,rand:.55,trap:.3};
 const NEW=(typeof moonLevel==='function')?moonLevel:OLD;
 function game(level,pd,pr,first){
   const b=new Array(42).fill(0),h=new Array(7).fill(0); let turn=first; let n=0;
   while(n<42){
     let c; if(turn===1) c=c4Pick(b,h,1,pd,pr); else c=moonPick(b,h,level);
     if(c<0) return 0; const i=h[c]*7+c; b[i]=turn; h[c]++; n++;
     if(c4Four(b,i,turn)) return turn; turn=3-turn;
   } return 0;
 }
 const out={};
 for(const [name,lv] of [['old',OLD],['new',NEW]]){
   for(const [pn,pd,pr] of [['debutant',1,.35],['moyen',2,.15],['bon',4,.08]]){
     for(const f of [0,1]){
       let pw=0,mw=0,dr=0,N=args.N;
       for(let k=0;k<N;k++){ const r=game(lv(f),pd,pr,1); if(r===1)pw++; else if(r===2)mw++; else dr++; }
       out[name+'|'+pn+'|fails'+f]=[Math.round(100*pw/N),Math.round(100*mw/N),Math.round(100*dr/N)];
     }
   }
 }
 return out;
}
"""
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',headless=True,args=['--no-sandbox'])
    pg=b.new_page(); pg.goto('file:///home/claude/sera/out/index.html#test'); pg.wait_for_timeout(1500)
    r=pg.evaluate(JS,{'N':int(sys.argv[1]) if len(sys.argv)>1 else 300})
    for k,v in r.items(): print(k,'joueur/moon/nul %',v)
    b.close()
