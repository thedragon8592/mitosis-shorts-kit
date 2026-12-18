"""Prepara las tarjetas 2D del vendedor de Solo una para el visor Three.js.

Se conservan las proporciones, el traje y los trece gestos de 16_rick/piezas.py.
El acabado de tinta viene de 24_subasta/reparto.py y del castlib original.
"""
from pathlib import Path
import argparse
import ast
import json
import sys

import cv2
import numpy as np
from PIL import Image


FUENTES = Path(__file__).resolve().parents[1] / 'assets' / 'fuentes'


def partes_rick():
    rig = FUENTES / 'rick-style/kit/rick-match/stories/01-salted-cows/rig/toonparts.py'
    # Como en piezas.py se usa solo el pase de color. El pase de normales del
    # original escribe en su árbol de trabajo y no se usa con tarjetas Lambert.
    origen = rig.read_text(encoding='utf-8-sig')
    if 'from flat_paint import normal_map' not in origen or 'if nrm: normal_map' not in origen:
        raise ValueError(f'Comprueba la versión de toonparts en {rig}')
    codigo = origen.replace('from flat_paint import normal_map', '').replace(
        'if nrm: normal_map', 'if False: normal_map')
    p = {'__file__': str(rig), '__name__': 'cards'}
    exec(compile(codigo, str(rig), 'exec'), p)
    return p


def pincel():
    # Cargar solo paint evita ejecutar el programa de demostración y sus
    # rutas de exportación de Linux al importar castlib.
    archivo = FUENTES / 'ricks-clips/castlib.py'
    arbol = ast.parse(archivo.read_text(encoding='utf-8-sig'), filename=str(archivo))
    arbol.body = [n for n in arbol.body if isinstance(n, ast.FunctionDef) and n.name == 'paint']
    if len(arbol.body) != 1:
        raise ValueError(f'No se encontró una sola función paint en {archivo}')
    modulo = {'cv2': cv2, 'np': np, 'Image': Image}
    exec(compile(arbol, str(archivo), 'exec'), modulo)
    return modulo['paint']


def preparar(destino, azul=False, perfil=None):
    p, paint = partes_rick(), pincel()
    style = dict(p['spec_of']('he_suit'), hat='straw', hat_col='#ffbf43',
                 band='#d52139', coat='#c31d39', coat_kind='jacket', vest='#ffdda1',
                 bowtie='#29162c', moustache='handlebar', hair='#351d28', bodyh=2.4, bodyx=0)
    # Segunda silueta del túnel original 23_tunel_rick/piezas.py.
    if azul:
        style = dict(p['spec_of']('hand1'),hat_col='#213b61',band='#ffb542',shirt='#14cfc0',
                     bandana='#fc5c27',suspenders='#15395a',bodyh=2.34,bodyx=0)
    if perfil is not None:
        datos = json.loads(perfil.read_text(encoding='utf-8-sig'))
        role = datos.get('base', 'he_suit')
        style = dict(p['spec_of'](role))
        style.update(datos.get('traje', {}))
    dst = destino / 'cards'
    dst.mkdir(exist_ok=True, parents=True)
    piezas = ['head', 'body'] + (['hat'] if style.get('hat') else [])
    for k in piezas:
        f = dst / (k + '.png')
        p['paint_' + k](style, 240, str(f))
        with Image.open(f) as im:
            color = im.convert('RGBA')
        salida = paint(color, 371, 1.22)
        if salida.getchannel('A').tobytes() != color.getchannel('A').tobytes():
            raise ValueError(f'El pincel modificó la silueta de {k}')
        salida.save(f)
    E = p['cast'].EXPR
    exp = {k: E[k] for k in ['sly', 'shock', 'horror', 'grin', 'laugh', 'panic', 'sad', 'proud']}
    exp.update(blink=dict(eo=0, arc=-.6, mouth='shut'),
               wait=dict(eo=.33, brow=-.094, mouth='shut', look=1),
               chew=dict(eo=.43, mouth='frown'), open=dict(eo=.89, ew=.6, mouth='gasp'),
               squint=dict(eo=0, arc=-.87, mouth='shout', brow=-.105, sweat=True))
    for k, v in exp.items():
        p['paint_face'](style, 240, v, str(dst / (k + '.png')))
    entradas = [json.dumps(k) + ':require("./cards/' + k + '.png")' for k in piezas + list(exp)]
    (destino / 'cards.js').write_text('export default {' + ','.join(entradas) + '}\n', encoding='utf8')


if __name__ == '__main__':
    sys.dont_write_bytecode = True
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('destino', type=Path, help='Carpeta de salida de esta prueba')
    grupo=parser.add_mutually_exclusive_group()
    grupo.add_argument('--azul',action='store_true')
    grupo.add_argument('--perfil',type=Path,help='Ficha JSON con base y traje del personaje')
    args=parser.parse_args()
    if args.destino.resolve().is_relative_to(FUENTES.parents[1]):
        parser.error('Genera el reparto fuera de la skill.')
    preparar(args.destino.resolve(),args.azul,args.perfil)
