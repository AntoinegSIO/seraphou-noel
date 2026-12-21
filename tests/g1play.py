import sys
from playwright.sync_api import sync_playwright
W=int(sys.argv[1]); H=int(sys.argv[2])
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',headless=True,args=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
    pg=b.new_page(viewport={'width':W,'height':H},device_scale_factor=1,has_touch=True)
    errs=[]; pg.on('console',lambda m: errs.append(m.type+': '+m.text) if m.type=='error' and 'font' not in m.text.lower() and '403' not in m.text else None); pg.on('pageerror',lambda e: errs.append('PAGEERR '+str(e)))
    pg.goto('file:///home/claude/sera/out/index.html#test'); pg.wait_for_timeout(1500); pg.evaluate("G.maxDt=.2")
    pg.click('#tStart'); pg.wait_for_function("!!__sera.W && document.getElementById('scrTitle').classList.contains('off')"); pg.wait_for_timeout(1500); pg.evaluate("G.maxDt=.2")
    pg.evaluate("(()=>{ const W=__sera.W; __sera.G.step=0; W.setTarget(0); const d=DOORS[0]; W.place(d.x, d.z-2.2, 0); for(let k=0;k<6;k++)W.update(.05); })()")
    pg.wait_for_function("document.getElementById('act').style.display==='block'",timeout=10000); pg.evaluate("document.getElementById('act').click()")
    pg.wait_for_function("!!window.__cur && __cur.S && __cur.S.running===true",timeout=60000); pg.evaluate("G.maxDt=.2"); pg.wait_for_timeout(2500)
    pg.screenshot(path=f'shots/g1_a_{W}.png')
    def pos(i): return pg.evaluate("(i)=>{ const c=__cur.cards[i]; const v=c.g.position.clone(); v.y+=.1; v.project(__cur.cam); return [(v.x*.5+.5)*G.W, (-v.y*.5+.5)*G.H] }", i)
    def tapc(i):
        for _ in range(40):
            if pg.evaluate("__cur.S.lock<=0 && !__cur.S.swap"): break
            pg.wait_for_timeout(150)
        x,y=pos(i); pg.mouse.move(x,y); pg.mouse.down(); pg.mouse.up()
    syms=pg.evaluate("__cur.cards.map(c=>c.sym)")
    # mismatch first
    a=0; bi=next(i for i in range(1,20) if syms[i]!=syms[0])
    tapc(a); pg.wait_for_timeout(500); tapc(bi); pg.wait_for_timeout(500); pg.screenshot(path=f'shots/g1_b_{W}.png')
    pg.wait_for_timeout(2500); print('after miss', pg.evaluate("JSON.stringify({p:__cur.S.pairs,t:__cur.S.tries,f:!!__cur.S.first})"))
    # pairs
    seen={}
    n=0
    for i,s in enumerate(syms):
        if s in seen:
            tapc(seen[s]); pg.wait_for_timeout(700); tapc(i); pg.wait_for_timeout(1500); n+=1
            if n==4: pg.screenshot(path=f'shots/g1_c_{W}.png')
        else: seen[s]=i
        if pg.evaluate("__cur.S.won"): break
    print('state', pg.evaluate("JSON.stringify({p:__cur.S.pairs,t:__cur.S.tries,w:__cur.S.won})"))
    pg.wait_for_timeout(1200); pg.screenshot(path=f'shots/g1_win_{W}.png')
    pg.wait_for_function("document.getElementById('scrCard').classList.contains('on')",timeout=30000); pg.screenshot(path=f'shots/g1_card_{W}.png'); print('card ok'); print(errs)
    b.close()
