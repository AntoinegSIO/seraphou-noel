import sys
from playwright.sync_api import sync_playwright
W,H=390,844
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',headless=True,args=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
    pg=b.new_page(viewport={'width':W,'height':H},device_scale_factor=1,has_touch=True)
    errs=[]; pg.on('console',lambda m: errs.append(m.text) if m.type=='error' and '403' not in m.text and 'font' not in m.text.lower() else None); pg.on('pageerror',lambda e: errs.append('PAGEERR '+str(e)))
    pg.goto('file:///home/claude/sera/out/index.html#test'); pg.wait_for_timeout(1500); pg.evaluate("G.maxDt=.2")
    pg.click('#tStart'); pg.wait_for_function("!!__sera.W && document.getElementById('scrTitle').classList.contains('off')"); pg.wait_for_timeout(1500); pg.evaluate("G.maxDt=.2")
    for gi in (1,3):
        pg.evaluate(f"(()=>{{ const W=__sera.W; __sera.G.step={gi}; W.setTarget({gi}); const d=DOORS[{gi}]; W.place(d.x, d.z+({gi}==3?-2:2), 0); W.paused=false; for(let k=0;k<6;k++)W.update(.05); }})()")
        pg.wait_for_function("document.getElementById('act').style.display==='block'",timeout=15000); pg.evaluate("document.getElementById('act').click()")
        pg.wait_for_function("!!window.__cur && __cur.S && __cur.S.running===true",timeout=60000); pg.evaluate("G.maxDt=.2"); pg.wait_for_timeout(600)
        if gi==1:
            pg.evaluate("__cur.S.L={win:1,block:1,rand:0,trap:1}")
            for n in range(20):
                if pg.evaluate("__cur.S.over"): break
                pg.wait_for_function("__cur.S.turn==='player' || __cur.S.over",timeout=60000)
                if pg.evaluate("__cur.S.over"): break
                c=pg.evaluate("[0,1,2,3,4,5,6].find(c=>__cur.heights[c]<6)")
                x,y=pg.evaluate("(c)=>{ const v=new THREE.Vector3(c-3, 5.6, .2); v.project(__cur.cam); return [(v.x*.5+.5)*G.W, (-v.y*.5+.5)*G.H] }", c)
                pg.mouse.move(x,y); pg.mouse.down(); pg.mouse.up(); pg.wait_for_timeout(250)
        else:
            pg.evaluate("__cur.S.timeLeft=.3")
        pg.wait_for_function("document.getElementById('scrCard').classList.contains('on')",timeout=60000)
        print(gi,'fail card:', pg.evaluate("document.getElementById('cTitle').textContent+' | '+document.getElementById('cBtn').textContent+' | '+document.getElementById('cText').innerText.replace(/\\n/g,' / ')"))
        pg.screenshot(path=f'shots/fail{gi}.png')
        pg.evaluate("document.getElementById('cBtn').click()")
        pg.wait_for_function("!!window.__cur && __cur.S && __cur.S.running===true && !__cur.S.over",timeout=60000); pg.evaluate("G.maxDt=.2")
        print(gi,'retry running; lvl', pg.evaluate("__cur.S.fails"))
        # sortie de test : revenir au monde
        pg.evaluate("__cur.win()")
        pg.wait_for_function("document.getElementById('scrCard').classList.contains('on')",timeout=40000); print(gi,'victory:', pg.evaluate("document.getElementById('cTitle').textContent"))
        pg.evaluate("document.getElementById('cBtn').click()"); pg.wait_for_function("document.getElementById('scrGift').classList.contains('on')",timeout=30000)
        pg.evaluate("document.getElementById('gBtn').click()"); 
        if gi==1: pg.wait_for_function("busy===false",timeout=40000); pg.wait_for_timeout(600)
    print(errs); b.close()
