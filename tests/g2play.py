import sys
from playwright.sync_api import sync_playwright
W=int(sys.argv[1]); H=int(sys.argv[2]); lvl=int(sys.argv[3]) if len(sys.argv)>3 else 0; mode=sys.argv[4] if len(sys.argv)>4 else 'win'
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',headless=True,args=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
    pg=b.new_page(viewport={'width':W,'height':H},device_scale_factor=1,has_touch=True)
    errs=[]; pg.on('console',lambda m: errs.append(m.type+': '+m.text) if m.type=='error' and 'font' not in m.text.lower() and '403' not in m.text else None); pg.on('pageerror',lambda e: errs.append('PAGEERR '+str(e)))
    pg.goto('file:///home/claude/sera/out/index.html#test'); pg.wait_for_timeout(1500); pg.evaluate("G.maxDt=.2")
    pg.click('#tStart'); pg.wait_for_function("!!__sera.W && document.getElementById('scrTitle').classList.contains('off')"); pg.wait_for_timeout(1500); pg.evaluate("G.maxDt=.2")
    pg.evaluate("(()=>{ const W=__sera.W; __sera.G.step=1; W.setTarget(1); const d=DOORS[1]; W.place(d.x, d.z+2.2, 0); for(let k=0;k<6;k++)W.update(.05); })()")
    pg.wait_for_function("document.getElementById('act').style.display==='block'",timeout=10000); pg.evaluate("document.getElementById('act').click()")
    pg.wait_for_function("!!window.__cur && __cur.S && __cur.S.running===true",timeout=60000); pg.evaluate("G.maxDt=.2"); pg.wait_for_timeout(2500)
    pg.evaluate(f"__cur.setLevel({lvl})")
    pg.screenshot(path=f'shots/g2_a_{W}.png')
    def pos(c): return pg.evaluate("(c)=>{ const v=new THREE.Vector3(c-3, 5.1+0.5, .2); v.project(__cur.cam); return [(v.x*.5+.5)*G.W, (-v.y*.5+.5)*G.H] }", c)
    n=0
    while n<30 and not pg.evaluate("__cur.S.over"):
        pg.wait_for_function("__cur.S.turn==='player' || __cur.S.over",timeout=60000)
        if pg.evaluate("__cur.S.over"): break
        c = pg.evaluate("__cur.best(5)") if mode=='win' else 0
        if not pg.evaluate(f"__cur.heights[{c}]<6"): c = next(i for i in range(7) if pg.evaluate(f"__cur.heights[{i}]<6"))
        x,y=pos(c); pg.mouse.move(x,y); pg.mouse.down(); 
        if n==2: pg.screenshot(path=f'shots/g2_hover_{W}.png')
        pg.mouse.up(); n+=1; pg.wait_for_timeout(300)
        if n==3: pg.screenshot(path=f'shots/g2_b_{W}.png')
    print('moves',n, pg.evaluate("JSON.stringify({w:__cur.S.winner,m:__cur.S.moves,o:__cur.S.over})"))
    pg.wait_for_timeout(1500); pg.screenshot(path=f'shots/g2_end_{W}.png')
    pg.wait_for_function("document.getElementById('scrCard').classList.contains('on')",timeout=40000); pg.screenshot(path=f'shots/g2_card_{W}.png'); print('card ok', pg.evaluate("document.getElementById('scrCard').innerText.slice(0,120)")); print(errs)
    b.close()
