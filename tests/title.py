import sys, json
from playwright.sync_api import sync_playwright
W=int(sys.argv[1]); H=int(sys.argv[2]); out=sys.argv[3]; wait=int(sys.argv[4]) if len(sys.argv)>4 else 6000
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',headless=True,args=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
    pg=b.new_page(viewport={'width':W,'height':H},device_scale_factor=1,has_touch=True)
    errs=[]; pg.on('console',lambda m: errs.append(m.type+': '+m.text) if m.type=='error' and 'font' not in m.text.lower() and '403' not in m.text else None); pg.on('pageerror',lambda e: errs.append('PAGEERR '+str(e)))
    pg.goto('file:///home/claude/sera/out/index.html#test'); pg.wait_for_timeout(wait); pg.evaluate("G.maxDt=.2")
    print('live:',pg.evaluate("document.getElementById('scrTitle').className"), 'TS.on', pg.evaluate("TS.on"))
    pg.screenshot(path=out); print(errs[:5]); b.close()
