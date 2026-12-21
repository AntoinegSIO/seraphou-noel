import sys
from playwright.sync_api import sync_playwright
W=int(sys.argv[1]); H=int(sys.argv[2]); dsf=2
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',headless=True,args=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
    pg=b.new_page(viewport={'width':W,'height':H},device_scale_factor=dsf,has_touch=True)
    errs=[]; pg.on('pageerror',lambda e: errs.append('PAGEERR '+str(e)))
    pg.goto('file:///home/claude/sera/out/index.html#test'); pg.wait_for_timeout(1500); pg.evaluate("G.maxDt=.2")
    pg.click('#tStart'); pg.wait_for_function("!!__sera.W && document.getElementById('scrTitle').classList.contains('off')"); pg.wait_for_timeout(1200); pg.evaluate("G.maxDt=.2")
    pg.evaluate("(()=>{ const W=__sera.W; __sera.G.step=1; W.setTarget(1); const d=DOORS[1]; W.place(d.x, d.z+2.2, 0); for(let k=0;k<6;k++)W.update(.05); })()")
    pg.wait_for_function("document.getElementById('act').style.display==='block'",timeout=10000); pg.evaluate("document.getElementById('act').click()")
    pg.wait_for_function("!!window.__cur && __cur.S && __cur.S.running===true",timeout=60000); pg.evaluate("G.maxDt=.2"); pg.wait_for_timeout(1800)
    box=pg.evaluate("(()=>{const v=new THREE.Vector3(); __cur.girl.root.getWorldPosition(v); v.y+=1.5; v.project(__cur.cam); return [(v.x*.5+.5)*G.W,(-v.y*.5+.5)*G.H]})()")
    print(box)
    x,y=box; pg.screenshot(path=f'shots/moon_close_{W}.png',clip={'x':max(0,x-110),'y':max(0,y-110),'width':220,'height':200})
    pg.screenshot(path=f'shots/g2_start_{W}.png'); print(errs); b.close()
