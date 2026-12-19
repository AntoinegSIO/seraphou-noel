from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',headless=True,args=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
    pg=b.new_page(viewport={'width':390,'height':844},device_scale_factor=1,has_touch=True)
    errs=[]; pg.on('pageerror',lambda e: errs.append(str(e)))
    pg.goto('file:///home/claude/sera/out/index.html#test'); pg.wait_for_timeout(1500)
    pg.click('#tStart'); pg.wait_for_function("!!__sera.W && document.getElementById('scrTitle').classList.contains('off')"); pg.wait_for_timeout(2000)
    r=pg.evaluate("""(()=>{
      const W=__sera.W; W.paused=false; const res=[];
      const routes=[ [[-8,9],[-27.5,9.4]], [[-8,9],[0,9],[0,-9],[10,-9]], [[-8,9],[60,9],[60,-9],[60,-25],[60,-33]], [[-8,9],[60,9],[60,30],[60,41]] ];
      routes.forEach((wps,k)=>{
        W.place(-8,9,-1.57); W.setTarget(k); let wi=1, steps=0, hit=false, maxStuck=0, stuck=0, lp=[W.pos.x,W.pos.z];
        while(steps<6000 && wi<wps.length){
          const tx=wps[wi][0], tz=wps[wi][1], dx=tx-W.pos.x, dz=tz-W.pos.z, d=Math.hypot(dx,dz);
          if (d<1.2) { wi++; continue; }
          const fr = W.mv?W.mv.yaw:W.yaw, fx=Math.sin(fr), fz=Math.cos(fr), rx=-Math.cos(fr), rz=Math.sin(fr); const ux=dx/d, uz=dz/d;
          W.pad.x=ux*rx+uz*rz; W.pad.y=ux*fx+uz*fz; G.time+=1/30; W.update(1/30); steps++;
          if (Math.hypot(W.pos.x-lp[0],W.pos.z-lp[1])<.01) stuck++; else stuck=0; maxStuck=Math.max(maxStuck,stuck); lp=[W.pos.x,W.pos.z];
        }
        W.pad.x=W.pad.y=0; for(let i=0;i<10;i++){G.time+=1/30;W.update(1/30);}
        res.push({door:k, reachedWaypoints:wi===wps.length, steps, secs:Math.round(steps/30), inDoor:W.inDoor, actShown:document.getElementById('act').style.display, maxStuckFrames:maxStuck});
      });
      return JSON.stringify(res); })()""")
    for line in __import__('json').loads(r): print(line)
    print(errs); b.close()
