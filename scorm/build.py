#!/usr/bin/env python3
"""Baut das SCORM-1.2-Paket für Moodle.

Aufruf (im Repository-Ordner):  python3 scorm/build.py
Ergebnis:                        downloads/scm-und-marketing-scorm.zip

Das Paket enthält alle HTML-Seiten, den Ordner assets/, die SCORM-Anbindung
(scorm/scorm.js) und die Startseite scorm-start.html. Neue Seiten oder Dateien
in assets/ werden automatisch aufgenommen.
"""
import datetime
import pathlib
import zipfile
from xml.sax.saxutils import escape

ROOT = pathlib.Path(__file__).resolve().parent.parent
OUT = ROOT / 'downloads' / 'scm-und-marketing-scorm.zip'
TITEL = 'Supply Chain & Marketing – E-Learning'

# Dateien im Paket: Pfad im ZIP -> Quelldatei
dateien = {p.name: p for p in sorted(ROOT.glob('*.html'))}
dateien.update({p.relative_to(ROOT).as_posix(): p for p in sorted((ROOT / 'assets').rglob('*')) if p.is_file()})
dateien['scorm/scorm.js'] = ROOT / 'scorm' / 'scorm.js'
dateien['scorm-start.html'] = ROOT / 'scorm' / 'start.html'

version = datetime.date.today().isoformat()
files_xml = '\n'.join(f'      <file href="{escape(n)}"/>' for n in dateien)
manifest = f'''<?xml version="1.0" encoding="UTF-8"?>
<manifest identifier="scm-und-marketing" version="{version}"
  xmlns="http://www.imsproject.org/xsd/imscp_rootv1p1p2"
  xmlns:adlcp="http://www.adlnet.org/xsd/adlcp_rootv1p2"
  xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance"
  xsi:schemaLocation="http://www.imsproject.org/xsd/imscp_rootv1p1p2 imscp_rootv1p1p2.xsd http://www.imsglobal.org/xsd/imsmd_rootv1p2p1 imsmd_rootv1p2p1.xsd http://www.adlnet.org/xsd/adlcp_rootv1p2 adlcp_rootv1p2.xsd">
  <metadata>
    <schema>ADL SCORM</schema>
    <schemaversion>1.2</schemaversion>
  </metadata>
  <organizations default="org-scmm">
    <organization identifier="org-scmm">
      <title>{escape(TITEL)}</title>
      <item identifier="item-scmm" identifierref="res-scmm" isvisible="true">
        <title>{escape(TITEL)}</title>
      </item>
    </organization>
  </organizations>
  <resources>
    <resource identifier="res-scmm" type="webcontent" adlcp:scormtype="sco" href="scorm-start.html">
{files_xml}
    </resource>
  </resources>
</manifest>
'''

OUT.parent.mkdir(exist_ok=True)
with zipfile.ZipFile(OUT, 'w', zipfile.ZIP_DEFLATED) as z:
    z.writestr('imsmanifest.xml', manifest)
    seiten = [n for n in dateien if n.endswith('.html') and '/' not in n and n != 'scorm-start.html']
    for name, quelle in dateien.items():
        if name == 'scorm/scorm.js':
            js = quelle.read_text(encoding='utf-8')
            liste = 'var SEITEN = [' + ', '.join(f"'{s}'" for s in seiten) + '];'
            js = '\n'.join(liste if z_.strip().startswith('var SEITEN = [') else z_ for z_ in js.split('\n'))
            z.writestr(name, js)
        else:
            z.write(quelle, name)

print(f'{OUT.relative_to(ROOT)}: {len(dateien) + 1} Dateien, {OUT.stat().st_size // 1024} KB')
