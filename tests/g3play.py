import sys
from playwright.sync_api import sync_playwright
W=int(sys.argv[1]); H=int(sys.argv[2])
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',headless=True,args=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
    pg=b.new_page(viewport={'width':W,'height':H},device_scale_factor=1,has_touch=True)
    errs=[]; pg.on('console',lambda m: errs.append(m.type+': '+m.text) if m.type=='error' else None); pg.on('pageerror',lambda e: errs.append('PAGEERR '+str(e)))
    pg.goto('file:///home/claude/sera/out/index.html#test'); pg.wait_for_timeout(1500); pg.evaluate("G.maxDt=.2")
    pg.click('#tStart'); pg.wait_for_function("!!__sera.W && document.getElementById('scrTitle').classList.contains('off')"); pg.wait_for_timeout(1500); pg.evaluate("G.maxDt=.2")
    pg.evaluate("(()=>{ const W=__sera.W; __sera.G.step=2; W.setTarget(2); const d=DOORS[2]; W.place(d.x, d.z+3, 0); for(let k=0;k<6;k++)W.update(.05); })()")
    pg.wait_for_function("document.getElementById('act').style.display==='block'",timeout=10000); pg.evaluate("document.getElementById('act').click()")
    pg.wait_for_function("!!window.__cur && __cur.S && __cur.S.running===true",timeout=30000); pg.evaluate("G.maxDt=.2"); pg.wait_for_timeout(1500)
    def scr(n): return pg.evaluate("(n)=>{ const g=__cur.items.find(g=>g.userData.it.name===n); const v=new THREE.Vector3(); g.userData.it.hb.getWorldPosition(v); v.project(__cur.cam); return [(v.x*.5+.5)*G.W, (-v.y*.5+.5)*G.H] }", n)
    def tap(n,wait=1500):
        x,y=scr(n); pg.mouse.move(x,y); pg.mouse.down(); pg.mouse.up(); pg.wait_for_timeout(wait)
    def info(): return pg.evaluate("[__cur.S.seen.size, __cur.S.tmp, __cur.sM.room, Math.round(__cur.sM.x*10)/10, __cur.S.won, !!__cur.S.revealed]")
    for n in ['tree','fridge','banana']:
        tap(n); print(n, info())
    pg.screenshot(path=f'shots/p3_a_{W}.png')
    for n in ['curtain','gift']:
        tap(n,1200); print(n, info())      # gift avant révélation : doit être ignoré -> lit ou rideau
    tap('ward',1000); pg.screenshot(path=f'shots/p3_ward_{W}.png'); pg.wait_for_timeout(1500); print('ward', info())
    pg.screenshot(path=f'shots/p3_b_{W}.png')
    tap('bed',1200); print('bed', info()); pg.screenshot(path=f'shots/p3_bed_{W}.png')
    tap('gift',1000); print('gift', info()); pg.screenshot(path=f'shots/p3_win_{W}.png')
    pg.wait_for_function("document.getElementById('scrCard').classList.contains('on')",timeout=20000); pg.screenshot(path=f'shots/p3_card_{W}.png'); print('card ok'); print(errs)
    b.close()
