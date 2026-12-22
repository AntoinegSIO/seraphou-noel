import sys, time
from playwright.sync_api import sync_playwright
W=int(sys.argv[1]); H=int(sys.argv[2]); mode=sys.argv[3] if len(sys.argv)>3 else 'win'
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',headless=True,args=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
    pg=b.new_page(viewport={'width':W,'height':H},device_scale_factor=1,has_touch=True)
    errs=[]; pg.on('console',lambda m: errs.append(m.type+': '+m.text) if m.type=='error' and 'font' not in m.text.lower() and '403' not in m.text else None); pg.on('pageerror',lambda e: errs.append('PAGEERR '+str(e)))
    pg.goto('file:///home/claude/sera/out/index.html#test'); pg.wait_for_timeout(1500); pg.evaluate("G.maxDt=.2")
    pg.click('#tStart'); pg.wait_for_function("!!__sera.W && document.getElementById('scrTitle').classList.contains('off')"); pg.wait_for_timeout(1500); pg.evaluate("G.maxDt=.2")
    print('OBJ world:', pg.evaluate("document.getElementById('obj').textContent"))
    pg.evaluate("(()=>{ const W=__sera.W; __sera.G.step=1; W.setTarget(1); const d=DOORS[1]; W.place(d.x, d.z+2.2, 0); for(let k=0;k<6;k++)W.update(.05); })()")
    pg.wait_for_function("document.getElementById('act').style.display==='block'",timeout=10000); pg.screenshot(path=f'shots/g2r_door_{W}.png'); pg.evaluate("document.getElementById('act').click()")
    pg.wait_for_function("!!window.__cur && __cur.S && __cur.S.running===true",timeout=60000); pg.evaluate("G.maxDt=.2"); pg.wait_for_timeout(2500)
    print('OBJ game:', pg.evaluate("document.getElementById('obj').textContent"))
    pg.screenshot(path=f'shots/g2r_start_{W}.png')
    def pos(c): return pg.evaluate("(c)=>{ const v=new THREE.Vector3(c-3, 5.1+0.5, .2); v.project(__cur.cam); return [(v.x*.5+.5)*G.W, (-v.y*.5+.5)*G.H] }", c)
    n=0; t0=time.time(); last=(0,0); shots=0; seen=set()
    while time.time()-t0<420:
        if pg.evaluate("document.getElementById('scrCard').classList.contains('on')"): break
        st=pg.evaluate("JSON.stringify({t:__cur.S.turn,o:__cur.S.over,r:__cur.S.running,w:__cur.S.wins,l:__cur.S.lost,rd:__cur.S.round})"); import json; st=json.loads(st)
        key=(st['w'],st['l'])
        if st['o'] and key not in seen and (st['w'] or st['l']):
            seen.add(key); pg.wait_for_timeout(700); pg.screenshot(path=f'shots/g2r_round{st["w"]}_{st["l"]}_{W}.png'); print('round end', st)
        if st['t']=='player' and st['r'] and not st['o']:
            c = pg.evaluate("__cur.best(5)") if (mode=='win' or (mode=='mix' and (st['l']>=1 or st['w']>=1))) else 3
            if not pg.evaluate(f"__cur.heights[{c}]<6"): c = next(i for i in range(7) if pg.evaluate(f"__cur.heights[{i}]<6"))
            x,y=pos(c); pg.mouse.move(x,y); pg.mouse.down(); pg.mouse.up(); n+=1; pg.wait_for_timeout(350)
        else: pg.wait_for_timeout(200)
    print('moves',n, pg.evaluate("JSON.stringify({w:__cur.S.wins,l:__cur.S.lost,rd:__cur.S.round})"))
    pg.screenshot(path=f'shots/g2r_card_{W}.png'); print('card:', pg.evaluate("document.getElementById('cTitle').innerText"))
    print(errs); b.close()
