import sys, time
from playwright.sync_api import sync_playwright
W=int(sys.argv[1]) if len(sys.argv)>1 else 390; H=int(sys.argv[2]) if len(sys.argv)>2 else 844
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',headless=True,args=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--autoplay-policy=no-user-gesture-required'])
    pg=b.new_page(viewport={'width':W,'height':H},device_scale_factor=1,has_touch=True)
    errs=[]; pg.on('console',lambda m: errs.append(m.type+': '+m.text) if m.type=='error' else None); pg.on('pageerror',lambda e: errs.append('PAGEERR: '+str(e)))
    pg.goto('file:///home/claude/sera/out/index.html#test'); pg.wait_for_timeout(1500); pg.evaluate("G.maxDt=.2")
    ev=pg.evaluate
    def shot(n): pg.screenshot(path=f'shots/F_{n}_{W}.png'); print('shot',n,flush=True)
    def waitfor(js,t=40):
        t0=time.time()
        while time.time()-t0<t:
            if ev(js): return True
            pg.wait_for_timeout(250)
        print('TIMEOUT',js,flush=True); return False
    pg.click('#tStart'); waitfor("!!__sera.W && document.getElementById('scrTitle').classList.contains('off')"); waitfor("busy===false"); pg.wait_for_timeout(800)
    def scr(n): return ev("(n)=>{ const g=__cur.items.find(g=>g.userData.it.name===n); const v=new THREE.Vector3(); g.userData.it.hb.getWorldPosition(v); v.project(__cur.cam); return [(v.x*.5+.5)*G.W, (-v.y*.5+.5)*G.H] }" if False else "0") 
    for i in range(4):
        # on marche jusqu'à la porte avec le vrai déplacement : placement à 3 m puis joystick vers la porte
        ev(f"(()=>{{ const W=__sera.W; W.setTarget({i}); const d=DOORS[{i}]; W.place(d.ex, d.ez + ({i}==2?4:{i}==3?-4:{i}==0?3:-3)*(1), 0); W.paused=false; }})()")
        ev(f"(()=>{{ const W=__sera.W; const d=DOORS[{i}]; for(let k=0;k<240 && W.inDoor!=={i};k++){{ const dx=d.x-W.pos.x, dz=d.z-W.pos.z, L=Math.hypot(dx,dz); if(L<1.5) break; const fr=W.mv?W.mv.yaw:W.yaw, fx=Math.sin(fr), fz=Math.cos(fr), rx=-Math.cos(fr), rz=Math.sin(fr); W.pad.x=(dx*rx+dz*rz)/L; W.pad.y=(dx*fx+dz*fz)/L; G.time+=1/30; W.update(1/30);}} W.pad.x=W.pad.y=0; for(let k=0;k<8;k++){{G.time+=1/30;W.update(1/30);}} }})()")
        ok=waitfor("document.getElementById('act').style.display==='block'",10); print('door',i,'act',ok)
        if i==0: shot('door0')
        ev("document.getElementById('act').click()")
        waitfor("!!window.__cur && __cur.S && __cur.S.running===true",60); ev("G.maxDt=.2"); pg.wait_for_timeout(1000)
        if i==2:
            shot('g3_start')
            def tap(n,w=1100):
                x,y=ev("(n)=>{ const g=__cur.items.find(g=>g.userData.it.name===n); const v=new THREE.Vector3(); g.userData.it.hb.getWorldPosition(v); v.project(__cur.cam); return [(v.x*.5+.5)*G.W, (-v.y*.5+.5)*G.H] }" , n)
                pg.mouse.move(x,y); pg.mouse.down(); pg.mouse.up(); pg.wait_for_timeout(w)
            for n in ['sofa','oven','shelf','lamp']: tap(n)
            print('g3 seen', ev("__cur.S.seen.size"), ev("__cur.S.tmp")); shot('g3_mid')
            tap('bed',1300); tap('gift',900)
        elif i==3:
            for c in range(3):
                ev("__cur.skip()"); t0=time.time()
                while time.time()-t0<60:
                    if ev("document.getElementById('scrCard').classList.contains('on')"): break
                    if c<2 and ev(f"__cur.S.circuit===({c}+1)"): break
                    pg.wait_for_timeout(300)
                pg.wait_for_timeout(1000)
        else:
            ev("__cur.win()")
        waitfor("document.getElementById('scrCard').classList.contains('on')",40); print('card', i, ev("document.getElementById('cTitle').textContent"))
        ev("document.getElementById('cBtn').click()"); waitfor("document.getElementById('scrGift').classList.contains('on')",30); pg.wait_for_timeout(1200)
        if i==2: shot('gift3')
        ev("document.getElementById('gBtn').click()")
        if i<3: waitfor("busy===false",40); pg.wait_for_timeout(800); print('back in world, step', ev("__sera.G.step")); shot(f'world{i+1}')
    waitfor("document.getElementById('scrFinal').classList.contains('on')",40); pg.wait_for_timeout(3000); shot('final'); print('final:', ev("document.getElementById('fTitle').textContent"))
    print('save:', ev("localStorage.getItem('seraphou_noel_v1')"))
    for e in errs[:15]: print(e)
    b.close()
