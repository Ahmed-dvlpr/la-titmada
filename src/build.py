import glob,sys
url=sys.argv[1] if len(sys.argv)>1 else 'https://claude.ai/'
s=open('shell.html').read()
bank='\n'.join(open(f).read() for f in sorted(glob.glob('bank/*.txt')))
assert '<' not in bank
s=s.replace('/*CSS*/',open('style.css').read()).replace('/*MAP*/',open('map.json').read().replace('<','\\u003c'))
s=s.replace('/*BANK*/',bank).replace('/*QR*/',open('/tmp/cdn/node_modules/qrcode-generator/qrcode.js').read())
s=s.replace('/*PEER*/',open('/tmp/cdn/node_modules/peerjs/dist/peerjs.min.js').read().replace('</script','<\\/script')).replace('/*JS*/',open('app.js').read().replace('__ART_URL__',url))
open('index.html','w').write(s); print(len(s))
