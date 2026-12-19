import sys, time, base64
from playwright.sync_api import sync_playwright
from PIL import Image
W=int(sys.argv[1]); H=int(sys.argv[2]); gi=int(sys.argv[3]); times=eval(sys.argv[4]); bot=sys.argv[5] if len(sys.argv)>5 else ''
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',headless=True,args=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
    pg=b.new_page(viewport={'width':W,'height':H},device_scale_factor=1,has_touch=True)
    errs=[]; pg.on('pageerror',lambda e: errs.append(str(e)))
    pg.goto('file:///home/claude/sera/out/index.html#test'); pg.wait_for_timeout(1500)
    ev=pg.evaluate
    pg.click('#tStart'); pg.wait_for_function("!!__sera.W && document.getElementById('scrTitle').classList.contains('off')"); pg.wait_for_timeout(1500); ev("G.maxDt=.2")
    ev(f"(()=>{{ const W=__sera.W; __sera.G.step={gi}; W.setTarget({gi}); const d=DOORS[{gi}]; W.place(d.x, d.z+(d.id===0?-2.2:d.id===1?2.2:d.id===2?3:-3), 0); for(let k=0;k<6;k++)W.update(.05); }})()")
    pg.wait_for_function("document.getElementById('act').style.display==='block'",timeout=10000); ev("document.getElementById('act').click()")
    pg.wait_for_function("!!window.__cur && __cur.S && __cur.S.running===true",timeout=60000); ev("G.maxDt=.2")
    ims=[]; t0=time.time()
    for i,t in enumerate(times):
        while time.time()-t0<t:
            if bot: ev(bot)
            pg.wait_for_timeout(150)
        pg.screenshot(path=f'shots/gs{gi}_{W}_{i}.png'); ims.append(Image.open(f'shots/gs{gi}_{W}_{i}.png'))
        print(i, ev("JSON.stringify({t:__cur.S.timeLeft,c:__cur.S.count,l:__cur.S.lives,st:__cur.S.state})"),flush=True)
    sc=.5; tw,th=int(W*sc),int(H*sc); n=len(ims); cols=min(n,4)
    sheet=Image.new('RGB',(cols*tw,((n+cols-1)//cols)*th))
    for j,im in enumerate(ims): sheet.paste(im.resize((tw,th)),((j%cols)*tw,(j//cols)*th))
    sheet.save(f'shots/gs{gi}_{W}_sheet.jpg',quality=85); print('errs',errs); b.close()
