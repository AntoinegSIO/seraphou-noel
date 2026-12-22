import sys, time
from playwright.sync_api import sync_playwright
W=int(sys.argv[1]) if len(sys.argv)>1 else 390; H=int(sys.argv[2]) if len(sys.argv)>2 else 844
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',headless=True,args=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--autoplay-policy=no-user-gesture-required'])
    pg=b.new_page(viewport={'width':W,'height':H},device_scale_factor=1,has_touch=True)
    errs=[]; pg.on('console',lambda m: errs.append(m.type+': '+m.text) if m.type=='error' else None); pg.on('pageerror',lambda e: errs.append('PAGEERR: '+str(e)))
    pg.add_init_script("window.__maxBub=0;window.__bubs=[];document.addEventListener('DOMContentLoaded',()=>{const bx=document.getElementById('bubs');new MutationObserver(m=>{for(const r of m)for(const a of r.addedNodes){if(a.className&&String(a.className).includes('bub'))window.__bubs.push(a.innerText.replace(/\\n/g,': '));}const n=bx.querySelectorAll('.bub').length;if(n>window.__maxBub)window.__maxBub=n;}).observe(bx,{childList:true});});")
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
    os_shot=False
    for i in range(4):
        # on marche jusqu'à la porte avec le vrai déplacement : placement à 3 m puis joystick vers la porte
        ev(f"(()=>{{ const W=__sera.W; W.setTarget({i}); const d=DOORS[{i}]; W.place(d.ex, d.ez + ({i}==2?4:{i}==3?-4:{i}==0?3:-3)*(1), 0); W.paused=false; }})()")
        ev(f"(()=>{{ const W=__sera.W; const d=DOORS[{i}]; for(let k=0;k<240 && W.inDoor!=={i};k++){{ const dx=d.x-W.pos.x, dz=d.z-W.pos.z, L=Math.hypot(dx,dz); if(L<1.5) break; const fr=W.mv?W.mv.yaw:W.yaw, fx=Math.sin(fr), fz=Math.cos(fr), rx=-Math.cos(fr), rz=Math.sin(fr); W.pad.x=(dx*rx+dz*rz)/L; W.pad.y=(dx*fx+dz*fz)/L; G.time+=1/30; W.update(1/30);}} W.pad.x=W.pad.y=0; for(let k=0;k<8;k++){{G.time+=1/30;W.update(1/30);}} }})()")
        ok=waitfor("document.getElementById('act').style.display==='block'",10); print('door',i,'act',ok)
        if i==0: shot('door0')
        ev("document.getElementById('act').click()")
        waitfor("!!window.__cur && __cur.S && __cur.S.running===true",60); ev("G.maxDt=.2"); pg.wait_for_timeout(1000)
        shot(f'g{i+1}_start')
        if i==0:
            def pos(k): return ev("(i)=>{ const c=__cur.cards[i]; const v=c.g.position.clone(); v.y+=.1; v.project(__cur.cam); return [(v.x*.5+.5)*G.W, (-v.y*.5+.5)*G.H] }", k)
            def tapc(k):
                for _ in range(40):
                    if ev("__cur.S.lock<=0 && !__cur.S.swap"): break
                    pg.wait_for_timeout(150)
                x,y=pos(k); pg.mouse.move(x,y); pg.mouse.down(); pg.mouse.up()
            syms=ev("__cur.cards.map(c=>c.sym)"); seen={}
            tapc(0); pg.wait_for_timeout(400); tapc(next(k for k in range(1,20) if syms[k]!=syms[0])); pg.wait_for_timeout(1500)
            for k,sy in enumerate(syms):
                if sy in seen:
                    tapc(seen[sy]); pg.wait_for_timeout(600); tapc(k); pg.wait_for_timeout(1200)
                    if ev("__cur.S.pairs")==5: shot('g1_mid')
                else: seen[sy]=k
                if ev("__cur.S.won"): break
            print('g1 pairs', ev("__cur.S.pairs"), 'tries', ev("__cur.S.tries"))
        elif i==1:
            def posc(c): return ev("(c)=>{ const v=new THREE.Vector3(c-3, 5.6, .2); v.project(__cur.cam); return [(v.x*.5+.5)*G.W, (-v.y*.5+.5)*G.H] }", c)
            n=0
            while n<150 and not ev("document.getElementById('scrCard').classList.contains('on')"):
                waitfor("__cur.S.turn==='player' && !__cur.S.over || document.getElementById('scrCard').classList.contains('on')",60)
                if ev("document.getElementById('scrCard').classList.contains('on')"): break
                if ev("__cur.S.over"): pg.wait_for_timeout(300); continue
                c=ev("__cur.best(5)")
                if not ev(f"__cur.heights[{c}]<6"): c=next(k for k in range(7) if ev(f"__cur.heights[{k}]<6"))
                x,y=posc(c); pg.mouse.move(x,y); pg.mouse.down(); pg.mouse.up(); n+=1; pg.wait_for_timeout(300)
                if n==3: shot('g2_mid')
            print('g2 moves', n, 'wins', ev("__cur.S.wins"))
        elif i==2:
            def tap(n,w=1100):
                x,y=ev("(n)=>{ const g=__cur.items.find(g=>g.userData.it.name===n); const v=new THREE.Vector3(); g.userData.it.hb.getWorldPosition(v); v.project(__cur.cam); return [(v.x*.5+.5)*G.W, (-v.y*.5+.5)*G.H] }" , n)
                pg.mouse.move(x,y); pg.mouse.down(); pg.mouse.up(); pg.wait_for_timeout(w)
            for n in ['sofa','oven','shelf','lamp']: tap(n)
            print('g3 seen', ev("__cur.S.seen.size")); shot('g3_mid')
            tap('bed',1000); tap('gift',900)
        else:
            bot="(()=>{const S=__cur.S; if(S.running){ let best=null,bd=1e9; for(const g of S.items){ if(g.userData.bad||g.userData.state) continue; const dy=g.userData.y-3.1; if(dy>0&&dy<bd){bd=dy;best=g;} } if(best) S.tx=best.userData.x; } })()"
            t0=time.time()
            while time.time()-t0<90 and not ev("__cur.S.won"):
                ev(bot); pg.wait_for_timeout(120)
                if int(time.time()-t0)==12 and not os_shot: pass
            print('g4 count', ev("__cur.S.count"), 'steals', ev("__cur.S.steals"), 'miss', ev("__cur.S.miss"))
        waitfor("document.getElementById('scrCard').classList.contains('on')",40); print('card', i, ev("document.getElementById('cTitle').textContent"))
        ev("document.getElementById('cBtn').click()"); waitfor("document.getElementById('scrGift').classList.contains('on')",30); pg.wait_for_timeout(1200)
        if i==2: shot('gift3')
        ev("document.getElementById('gBtn').click()")
        if i<3: waitfor("busy===false",40); pg.wait_for_timeout(800); print('back in world, step', ev("__sera.G.step")); shot(f'world{i+1}')
    waitfor("document.getElementById('scrFinal').classList.contains('on')",40); pg.wait_for_timeout(3000); shot('final'); print('final:', ev("document.getElementById('fTitle').textContent"))
    print('save:', ev("localStorage.getItem('seraphou_noel_v1')"))
    print('MAXBUB', ev('window.__maxBub'), 'COUNT', ev('window.__bubs.length')); print(ev('JSON.stringify(window.__bubs)'))
    for e in errs[:15]: print(e)
    b.close()
