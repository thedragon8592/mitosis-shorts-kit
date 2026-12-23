"""Crea un punto de partida editable con las rutas del compilador de lo."""
import argparse
import json
import sys
from pathlib import Path

def main():
    ap=argparse.ArgumentParser(description=__doc__)
    ap.add_argument('destino',type=Path)
    ap.add_argument('--escena',default='estudio',choices=['estudio','aula','sala','tunel'])
    grupo=ap.add_mutually_exclusive_group()
    grupo.add_argument('--elenco',type=Path,help='Ficha de reparto v2 del episodio')
    grupo.add_argument('--catalogo',action='store_true',help='Incluir todos los modelos de la skill en el estudio')
    a=ap.parse_args()
    home=Path(__file__).resolve().parents[1]
    dest=a.destino.resolve()
    if dest.is_relative_to(home) or dest.exists():
        ap.error('Usa una carpeta nueva fuera de la skill. Se conservan las versiones anteriores.')
    if a.escena=='estudio':
        sys.dont_write_bytecode=True
        from reparto import crear_elenco,leer,CATALOGO
        datos=leer(a.elenco or CATALOGO.with_name('elenco.json'))
        if a.catalogo:
            modelos=leer(CATALOGO)
            datos={'actores':[dict(id=k,modelo=k,voz=k) for k in ['escolar','profesora']+[k for k in modelos if k not in ('escolar','profesora')]]}
        crear_elenco(datos,dest/'reparto')
        (dest/'elenco.json').write_text(json.dumps(datos,ensure_ascii=False,indent=2),encoding='utf8')
        modulo='lo-v2/estudio.js'
        if not a.catalogo:
            # El episodio puede cambiar decorado, acciones y cámara sin copiar el rig ni el pintor.
            modulo='./plato.js'
            base=(home/'assets/v2/estudio.js').read_text(encoding='utf8')
            (dest/'plato.js').write_text(base.replace("from './","from 'lo-v2/"),encoding='utf8')
        (dest/'escena.js').write_text(
            f"import {{estudio}} from '{modulo}'\n"
            "import tarjetas from './reparto/elenco.js'\n"
            "// Para diálogo importa cada JSON de voz y vincúlalo por ID en el segundo argumento.\n"
            "estudio(tarjetas,{})\n",encoding='utf8')
        print('Reparto preparado en',dest)
        print('python -B "'+str(home/'scripts/vivo.py')+'" --entrada "'+str(dest/'escena.js')+'" --out "'+str(dest/'visor')+'" --total 150')
        return
    if a.elenco or a.catalogo:
        ap.error('El reparto v2 se prepara con --escena estudio')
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
