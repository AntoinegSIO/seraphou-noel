from playwright.sync_api import sync_playwright
from PIL import Image
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',headless=True,args=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
    pg=b.new_page(viewport={'width':470,'height':835},device_scale_factor=600/470,has_touch=True)
    pg.goto('file:///home/claude/sera/out/index.html#test'); pg.wait_for_timeout(6500)
    pg.evaluate("for (const i of ['tTop','tBtnImg','tSnow','tSound','tStars','tReset','tStart']) document.getElementById(i).style.display='none'; TitleFx.on=false")
    pg.wait_for_timeout(500)
    pg.screenshot(path='/tmp/bg_raw.png'); b.close()
im=Image.open('/tmp/bg_raw.png').convert('RGB'); print(im.size)
im=im.resize((600,1066),Image.LANCZOS); im.save('vendor/title_bg.jpg',quality=82,optimize=True,progressive=True)
import os; print(os.path.getsize('vendor/title_bg.jpg'))
