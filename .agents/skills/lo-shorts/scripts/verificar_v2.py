"""Prueba de continuidad v2. Solo modifica una copia temporal de la escena."""
from pathlib import Path
import argparse
import json
import shutil
import subprocess
import tempfile
from integrar import HOME, integrity, default_project
from reparto import CATALOGO, ficha, leer, crear_elenco


def exigir(valor, mensaje):
    if not valor:
        raise ValueError(mensaje)


def rechazar(fn):
    try:
        fn()
    except ValueError:
        return
    raise AssertionError('Se aceptó un cambio incompatible')


def comprobar(episodio,proyecto):
    integrity()
    modelos=[ficha(dict(modelo=k)) for k in leer(CATALOGO)]
    escolares=[m for m in modelos if m['tipo']=='escolar']
    mayores=[m for m in modelos if m['tipo']!='escolar']
    for campo in ['escala','bodyh']:
        exigir(max(m[campo] for m in escolares)<min(m[campo] for m in mayores),campo)
    exigir(not any(m['rasgos']['chimuelo'] for m in modelos),'Dentadura por defecto')
    for rol in ('escolar','profesora'):
        rechazar(lambda: ficha(dict(rol=rol,modelo='director')))
    print(len(modelos),'modelos. Roles, estaturas y dientes comprobados.')
    if not episodio:
        return
    datos=leer(episodio/'elenco.json')
    registro=leer(episodio/'reparto/continuidad.json')
    exigir(datos['actores']==registro['fichas'],'La ficha del episodio cambió')
    with tempfile.TemporaryDirectory() as tmp:
        work=Path(tmp)
        rechazar(lambda: crear_elenco(dict(actores=[dict(modelo='escolar',voz='x'),
                  dict(modelo='profesora',voz='x')]),work/'invalido'))
        base=work/'escena'
        shutil.copytree(episodio/'reparto',base/'reparto')
        crear_elenco(datos,base/'reparto')
        shutil.copy2(episodio/'elenco.json',base/'elenco.json')
        # Entrada mínima independiente de los archivos, diálogos o rutas del relato.
        entrada=base/'escena.js'
        entrada.write_text("import {estudio} from 'lo-v2/estudio.js'\n"
                           "import fichas from './reparto/elenco.js'\nestudio(fichas)\n",encoding='utf8')
        def compilar(error=None):
            res=subprocess.run(['node',HOME/'scripts/compilar.cjs',proyecto,work/'salida','aula',entrada],
                               capture_output=True,encoding='utf8',errors='replace')
            exigir((res.returncode!=0 and error in res.stderr) if error else res.returncode==0,
                   res.stderr or 'El compilador no rechazó el cambio de reparto')
        compilar()
        ident=datos['actores'][0]['id']
        for archivo in ['head.png','body.png']:
            ruta=base/'reparto'/ident/'cards'/archivo
            copia=ruta.read_bytes()
            ruta.write_bytes(copia+b'x')
            compilar('El reparto cambió')
            ruta.write_bytes(copia)
        datos['actores'][0]['voz']='voz_distinta_qa'
        (base/'elenco.json').write_text(json.dumps(datos),encoding='utf8')
        compilar('El elenco cambió')
    print('Compilación v2 correcta. Se rechazaron voz duplicada y cambios en ficha, cara y traje.')


if __name__=='__main__':
    ap=argparse.ArgumentParser(description=__doc__)
    ap.add_argument('--episodio',type=Path,help='Directorio creado con preparar.py para probar el compilador')
    ap.add_argument('--proyecto',type=Path,default=default_project())
    a=ap.parse_args()
    comprobar(a.episodio,a.proyecto.resolve())
