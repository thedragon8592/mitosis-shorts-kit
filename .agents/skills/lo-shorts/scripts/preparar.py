"""Crea un punto de partida editable con las rutas del compilador de lo."""
import argparse
from pathlib import Path

def main():
    ap=argparse.ArgumentParser(description=__doc__)
    ap.add_argument('destino',type=Path)
    ap.add_argument('--escena',default='aula',choices=['aula','sala','tunel'])
    a=ap.parse_args()
    home=Path(__file__).resolve().parents[1]
    dest=a.destino.resolve()
    if dest.is_relative_to(home) or dest.exists():
        ap.error('Usa una carpeta nueva fuera de la skill. Se conservan las versiones anteriores.')
    names={a.escena+'.js':'escena.js'}
    if a.escena=='aula':
        names.update({'aula-set.js':'aula-set.js','aula-camara.js':'aula-camara.js'})
    files={}
    for src,name in names.items():
        data=(home/'assets/prueba'/src).read_text(encoding='utf-8-sig')
        files[name]=data.replace("from '../fuentes/","from 'lo-fuentes/").replace("from './actor'","from 'lo-actor'")
    dest.mkdir(parents=True)
    for name,data in files.items():
        (dest/name).write_text(data,encoding='utf8')
    print('Copia de trabajo',dest/'escena.js')
    print('Compila con scripts/integrar.py --escena',a.escena,'--entrada "'+str(dest/'escena.js')+'" --out "'+str(dest/'prueba-01')+'" --frames 0,42,120,190,248,299 --ancho 360')

if __name__=='__main__': main()
