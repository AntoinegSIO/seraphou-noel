import sys
from playwright.sync_api import sync_playwright
W=int(sys.argv[1]); H=int(sys.argv[2])
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',headless=True,args=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
    pg=b.new_page(viewport={'width':W,'height':H},device_scale_factor=1,has_touch=True)
    errs=[]; pg.on('pageerror',lambda e: errs.append(str(e)))
    pg.goto('file:///home/claude/sera/out/index.html#test'); pg.wait_for_timeout(1500); pg.evaluate("G.maxDt=.2")
    pg.click('#tStart'); pg.wait_for_function("!!__sera.W && document.getElementById('scrTitle').classList.contains('off')"); pg.wait_for_timeout(1800); pg.evaluate("G.maxDt=.2")
    pg.screenshot(path=f'shots/wv_start_{W}.png')
    for st in (1,2,3):
        pg.evaluate(f"(()=>{{ __sera.G.step={st}; __sera.enterWorld(false); }})()"); pg.wait_for_timeout(1800); pg.evaluate("for(let k=0;k<30;k++){G.time+=.05;__sera.W.update(.05)}")
        pg.screenshot(path=f'shots/wv_step{st}_{W}.png')
    print(errs); b.close()
