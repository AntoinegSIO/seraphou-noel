from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',headless=True,args=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
    pg=b.new_page(viewport={'width':390,'height':844},device_scale_factor=1,has_touch=True)
    errs=[]; pg.on('pageerror',lambda e: errs.append(str(e)))
    pg.goto('file:///home/claude/sera/out/index.html#test'); pg.wait_for_timeout(1500)
    pg.click('#tStart'); pg.wait_for_function("!!__sera.W && document.getElementById('scrTitle').classList.contains('off')"); pg.wait_for_timeout(2000)
    r=pg.evaluate("""(()=>{
      const W=__sera.W; W.paused=false; let seed=12345; const rnd=()=>{ seed=(seed*1664525+1013904223)>>>0; return seed/4294967296; };
      const out={steps:0,outWalk:0,inColl:0,nan:0,girlBad:0,girlFar:0,stuck:0,camBad:0,camInWall:0, maxGirlDist:0}; 
      const starts=[[-8,9,-1.57],[10,-8.6,0],[60,-33,3.14],[60,38,0],[0,16,0],[-38,-9,1.57]];
      for (const st of starts) {
        W.place(st[0],st[1],st[2]); let ix=0,iy=1,tt=0, farT=0, stuckT=0, lp=[W.pos.x,W.pos.z];
        for (let i=0;i<2400;i++) {   // 80 s à 30 fps
          tt-=1/30; if (tt<=0) { tt=1+rnd()*2.5; const a=rnd()*6.283, m=rnd()<.15?0:(.4+rnd()*.6); ix=Math.cos(a)*m; iy=Math.sin(a)*m; }
          W.pad.x=ix; W.pad.y=iy; G.time+=1/30; W.update(1/30); out.steps++;
          const p=W.pos, g=W.g.root.position;
          if (!isFinite(p.x+p.z+g.x+g.z+W.cam.position.x+W.cam.position.y+W.cam.position.z)) out.nan++;
          if (!inWalk(p.x,p.z)) out.outWalk++;
          if (hitCirc(p.x,p.z,.3)) out.inColl++;
          if (!inWalk(g.x,g.z)) out.girlBad++;
          const gd=Math.hypot(g.x-p.x,g.z-p.z); out.maxGirlDist=Math.max(out.maxGirlDist,gd); if (gd>14) farT++; else farT=0; if (farT>90) { out.girlFar++; farT=0; }
          if ((ix||iy) && Math.hypot(p.x-lp[0],p.z-lp[1])<.02) stuckT++; else stuckT=0; lp=[p.x,p.z]; if (stuckT==60) out.stuck++;
          if (W.cam.position.y<.5) out.camBad++;
          if (!inWalk(W.cam.position.x,W.cam.position.z) && !(W.cam.position.x>-46&&W.cam.position.x<73&&W.cam.position.z>-5.6&&W.cam.position.z<5.6) && !(W.cam.position.x>-12&&W.cam.position.x<12&&W.cam.position.z>13&&W.cam.position.z<24)) out.camInWall++;
        }
      }
      return JSON.stringify(out); })()""")
    print(r); print(errs); b.close()
