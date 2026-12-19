import sys, base64, json
from playwright.sync_api import sync_playwright
# usage: wshot.py prefix W H 'json list of [px,py,pz,lx,ly,lz,fov,fogOff]'
pre=sys.argv[1]; w=int(sys.argv[2]); h=int(sys.argv[3]); cams=json.loads(sys.argv[4])
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',headless=True,args=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
    pg=b.new_page(viewport={'width':w,'height':h},device_scale_factor=1)
    errs=[]; pg.on('pageerror',lambda e: errs.append(str(e))); pg.on('console',lambda m: errs.append(m.text) if m.type=='error' else None)
    pg.goto('file:///home/claude/sera/out/index.html#test'); pg.wait_for_timeout(1500)
    pg.click('#tStart'); pg.wait_for_function("!!__sera.W && document.getElementById('scrTitle').classList.contains('off')"); pg.wait_for_timeout(2000)
    pg.evaluate("document.getElementById('hud').style.display='none'; document.getElementById('joyHint').style.display='none'; document.getElementById('bubs').style.display='none'")
    for i,c in enumerate(cams):
        data=pg.evaluate("""(c)=>{ const W=__sera.W, cam=new THREE.PerspectiveCamera(c[6],G.W/G.H,.3,500); cam.position.set(c[0],c[1],c[2]); cam.lookAt(c[3],c[4],c[5]); const f=W.scene.fog; if(c[7]) W.scene.fog=null; W.p.root.visible=true; renderer.render(W.scene,cam); W.scene.fog=f; return renderer.domElement.toDataURL('image/png'); }""",c)
        open(f'shots/{pre}_{i}.png','wb').write(base64.b64decode(data.split(',')[1])); print('saved',i,flush=True)
    for e in errs[:10]: print('ERR',e)
    b.close()
