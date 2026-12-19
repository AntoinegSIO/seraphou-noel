import base64, glob, os
root = os.path.dirname(os.path.abspath(__file__))
tpl = open(root + '/template.html', encoding='utf-8').read()
three = open(root + '/vendor/three.min.js', encoding='utf-8').read()
game = '\n'.join(open(f, encoding='utf-8').read() for f in sorted(glob.glob(root + '/src/*.js')))
jpg = base64.b64encode(open(root + '/vendor/title_clean.jpg', 'rb').read()).decode()
out = tpl.replace('{{TITLE_JPG}}', jpg).replace('{{THREE}}', three.replace('</script', '<\\/script')).replace('{{GAME}}', game.replace('</script', '<\\/script'))
open(root + '/index.html', 'w', encoding='utf-8').write(out)
print('built', len(out) // 1024, 'KB')
