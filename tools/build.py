#!/usr/bin/env python3
"""Junta src/ en un solo index.html (raíz del repo) listo para publicar y sube la versión de la caché del sw.js.
Uso: python3 tools/build.py"""
import re,os
# unidades vw/vh: con la interfaz agrandada en ordenador (zoom de pc.js) se dividen por --zf para que sigan midiendo la pantalla
VW=re.compile(r'(?<=[:\s(,])(\d*\.?\d+)(vw|vh|dvh|svh|lvh|vmin|vmax)(?=[;\s)}'"'"'",!/*+-]|$)')
def vwfix(t):return VW.sub(lambda m:'calc(%s%s/var(--zf,1))'%(m.group(1),m.group(2)),t)
R=os.path.dirname(os.path.dirname(os.path.abspath(__file__)));d=os.path.join(R,'src')+'/'
s=open(d+'index.html',encoding='utf-8').read()
s=s.replace('<link rel="stylesheet" href="css/style.css">','<style>'+vwfix(open(d+'css/style.css',encoding='utf-8').read())+'</style>')
s=re.sub(r'<script src="([^"]+)"></script>',lambda m:'<script>'+(open(d+m.group(1),encoding='utf-8').read() if 'audio/' in m.group(1) else vwfix(open(d+m.group(1),encoding='utf-8').read()))+'</script>',s)
s=re.sub(r'<link rel="manifest"[^>]*>','',s)
HEAD='\n<link rel="manifest" href="./manifest.webmanifest">\n<link rel="icon" href="./icon-192.png">\n<link rel="apple-touch-icon" href="./icon-180.png">\n<meta name="theme-color" content="#07090b">\n<meta name="apple-mobile-web-app-capable" content="yes">\n<meta name="mobile-web-app-capable" content="yes">\n<meta name="apple-mobile-web-app-title" content="After the Silence">'
s=s.replace('<title>After the Silence</title>','<title>After the Silence</title>'+HEAD,1)
s=s.replace('Error al registrar Dead Town','Error al registrar After the Silence')
sw=os.path.join(R,'sw.js');t=open(sw,encoding='utf-8').read()
# número de versión visible en la portada (el mismo que la caché del sw.js)
nv=int(re.search(r"ats-v(\d+)",t).group(1))+1
s=s.replace('Edición 2.7</div>','Edición 2.7 · v%d</div>'%nv,1)
s=s.replace("+'__ATS_VER__'","+'%d'"%nv)
open(os.path.join(R,'index.html'),'w',encoding='utf-8').write(s)
t=re.sub(r"ats-v(\d+)",lambda m:'ats-v%d'%(int(m.group(1))+1),t,count=1)
open(sw,'w',encoding='utf-8').write(t)
print('index.html generado;',re.search(r"ats-v\d+",t).group(0))
