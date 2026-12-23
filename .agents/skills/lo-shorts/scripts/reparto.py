"""Genera un reparto v2 estable o reproduce las tarjetas históricas de Palomitas.

Se conservan las proporciones, el traje y los trece gestos de 16_rick/piezas.py.
El acabado de tinta viene de 24_subasta/reparto.py y del castlib original.
"""
from pathlib import Path
import argparse
import ast
import hashlib
import json
import re
import tempfile
import sys

import cv2
import numpy as np
from PIL import Image


FUENTES = Path(__file__).resolve().parents[1] / 'assets' / 'fuentes'
CATALOGO = FUENTES.parent / 'v2/catalogo.json'


def leer(path):
    return json.loads(path.read_text(encoding='utf-8-sig'))


def ficha(datos):
    """La voz se vincula a un ID, nunca al puesto que ocupa el personaje en pantalla."""
    catalogo = leer(CATALOGO)
    modelo = datos['modelo']
    if modelo not in catalogo:
        raise ValueError(f'Modelo desconocido {modelo}. Consulta assets/v2/catalogo.json')
    ident = datos.get('id', modelo)
    if not re.fullmatch(r'[a-z][a-z0-9_-]{0,55}',ident) or re.fullmatch(r'con|aux|prn|nul|com[1-9]|lpt[1-9]',ident):
        raise ValueError('Usa un ID corto en minúsculas sin espacios, por ejemplo profe_rosa')
    base = catalogo[modelo]
    cambios = datos.get('aspecto',{})
    permitidos = {'principal','secundario','acento','cabello','peinado','ropa','accesorios','rasgos'}
    if set(datos)-{'id','modelo','voz','aspecto','rol'} or set(cambios)-permitidos:
        raise ValueError(f'{ident} tiene un campo desconocido. Usa id, modelo, rol, voz y aspecto.')
    spec = {**base,**cambios}
    spec['rasgos'] = {'chimuelo':False,'stubble':False,'freckles':False,'glasses':False,
                      'lashes':False,**base['rasgos'],**cambios.get('rasgos',{})}
    if set(spec['rasgos'])-{'chimuelo','stubble','freckles','glasses','lashes','blush','eye_dx','ceja','ojos'}:
        raise ValueError(f'Rasgo no disponible en {ident}')
    for k,lo,hi in [('eye_dx',-.08,.08),('ceja',-.06,.06),('ojos',.84,1.16)]:
        v=spec['rasgos'].get(k,1 if k=='ojos' else 0)
        if type(v) not in (int,float) or not lo<=v<=hi: raise ValueError(f'Revisa {k} en {ident}')
    for flag in ('chimuelo','stubble','freckles','lashes','blush'):
        if type(spec['rasgos'].get(flag,False)) is not bool: raise ValueError(f'{flag} debe ser booleano')
    if spec['rasgos']['glasses'] not in (False,'round','square','dark'):
        raise ValueError('Revisa el modelo de gafas')
    for col in ('cabello','principal','secundario','acento'):
        if not re.fullmatch('#[0-9a-fA-F]{6}',spec[col]): raise ValueError(f'Color no válido en {col}')
    for campo in ('peinado','ropa'):
        if spec[campo] not in {item[campo] for item in catalogo.values()}: raise ValueError(campo)
    if not isinstance(spec['accesorios'],list) or set(spec['accesorios'])-{a for x in catalogo.values() for a in x['accesorios']}:
        raise ValueError(f'Revisa accesorios de {ident}')
    voz = datos.get('voz',ident)
    if voz is not None and (not isinstance(voz,str) or not voz.strip()): raise ValueError('Voz sin identificador')
    rol=datos.get('rol',spec['tipo'])
    if rol!=spec['tipo'] and rol!=modelo:
        raise ValueError(f'{ident} requiere {rol} y recibió {modelo} ({spec["tipo"]})')
    return dict(id=ident, modelo=modelo, rol=rol, voz=voz, **spec)


def crear_ficha(persona, destino, p, paint):
    from vestuario_v2 import pintar
    painter=Path(__file__).with_name('vestuario_v2.py').read_bytes()
    huella = hashlib.sha256(painter+json.dumps(persona,sort_keys=True,ensure_ascii=False).encode()).hexdigest()
    if destino.exists() and any(destino.iterdir()):
        meta_path = destino/'meta.json'
        if meta_path.is_file() and leer(meta_path).get('huella') == huella:
            if (destino/'cards.js').is_file() and all((destino/'cards'/f'{k}.png').is_file() for k in leer(meta_path)['piezas']):
                return leer(meta_path)
        raise ValueError(f'Ya existe un reparto diferente o incompleto en {destino}. Usa una versión nueva.')
    style = dict(bodyx=0,bodyh=persona['bodyh'],bodyw=persona['bodyw'],headk=persona['headk'],
                 hair=persona['cabello'],hat='cap' if 'gorra' in persona['accesorios'] else None,
                 hat_col=persona['principal'],band=persona['acento'],shirt=persona['principal'],
                 moustache=None,beard=False,toothpick=False,**persona['rasgos'])
    destino.parent.mkdir(exist_ok=True,parents=True)
    with tempfile.TemporaryDirectory(dir=destino.parent) as tmp:
        path=Path(tmp)
        cards=path/'cards'
        cards.mkdir()
        piezas=pintar(p,paint,style,persona,cards)
        for k in piezas:
            with Image.open(cards/f'{k}.png') as img:
                if img.mode!='RGBA' or not img.getbbox(): raise ValueError(f'Tarjeta vacía {k}')
        meta=dict(identidad=persona,huella=huella,geom=p['geom'](style),traje=style,piezas=piezas,
                  has_hat='hat' in piezas,has_tails=False,escala=persona['escala'])
        (path/'meta.json').write_text(json.dumps(meta,ensure_ascii=False,indent=2),encoding='utf8')
        links=','.join(f'{json.dumps(k)}:require("./cards/{k}.png")' for k in piezas)
        js='export const meta='+json.dumps(meta,ensure_ascii=False)+'\nconst urls={'+links+'}\n'
        js+='Object.defineProperty(urls,"meta",{value:meta})\nexport default urls\n'
        (path/'cards.js').write_text(js,encoding='utf8')
        destino.mkdir(exist_ok=True)
        for item in (cards,path/'meta.json',path/'cards.js'): item.rename(destino/item.name)
    return meta


def crear_elenco(datos,destino):
    fichas=[ficha(x) for x in datos['actores']]
    if not fichas: raise ValueError('Faltan personajes')
    for campo in ('id','voz'):
        valores=[x[campo] for x in fichas if x[campo] is not None]
        if len(valores)!=len(set(valores)): raise ValueError(f'{campo} repetido en el reparto')
    if (destino/'elenco.js').is_file():
        anterior={d.name for d in destino.iterdir() if (d/'meta.json').is_file()}
        if anterior!={x['id'] for x in fichas}:
            raise ValueError('Cambió la lista de personajes. Conserva el reparto aprobado y usa una carpeta nueva.')
    registro=destino/'continuidad.json'
    if registro.exists():
        guardado=leer(registro)
        if guardado['fichas']!=datos['actores']:
            raise ValueError('La ficha aprobada cambió. Prepara el nuevo reparto en otra carpeta.')
        for nombre,huella in guardado['archivos'].items():
            if hashlib.sha256((destino/nombre).read_bytes()).hexdigest()!=huella:
                raise ValueError(f'El reparto cambió en {nombre}. Revisa la versión aprobada.')
        return
    p,paint=partes_rick(),pincel()
    for x in fichas:
        crear_ficha(x,destino/x['id'],p,paint)
        print(x['id'],x['modelo'],x['escala'],flush=True)
    js=''.join('import a%d from "./%s/cards.js"\n'%(i,x['id']) for i,x in enumerate(fichas))
    js+='export default Object.freeze({'+','.join('"%s":a%d'%(x['id'],i) for i,x in enumerate(fichas))+'})\n'
    (destino/'elenco.js').write_text(js,encoding='utf8')
    # Comparar también las tarjetas por contenido. El nombre del archivo por sí
    # solo no delata una cara, una camisa o una ficha intercambiada entre planos.
    archivos=[destino/'elenco.js']
    for x in fichas:
        d=destino/x['id']
        archivos.extend([d/'cards.js',d/'meta.json'])
        archivos.extend(d/'cards'/f'{k}.png' for k in leer(d/'meta.json')['piezas'])
    hashes={p.relative_to(destino).as_posix():hashlib.sha256(p.read_bytes()).hexdigest() for p in archivos}
    registro.write_text(json.dumps(dict(fichas=datos['actores'],archivos=hashes),ensure_ascii=False,indent=2),encoding='utf8')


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
    if perfil and 'modelo' in leer(perfil):
        return crear_ficha(ficha(leer(perfil)),destino,p,paint)
    style = dict(p['spec_of']('he_suit'), hat='straw', hat_col='#ffbf43',
                 band='#d52139', coat='#c31d39', coat_kind='jacket', vest='#ffdda1',
                 bowtie='#29162c', moustache='handlebar', hair='#351d28', bodyh=2.4, bodyx=0)
    # Segunda silueta del túnel original 23_tunel_rick/piezas.py.
    if azul:
        style = dict(p['spec_of']('hand1'),hat_col='#213b61',band='#ffb542',shirt='#14cfc0',
                     bandana='#fc5c27',suspenders='#15395a',bodyh=2.34,bodyx=0)
    if perfil is not None:
        datos = json.loads(perfil.read_text(encoding='utf-8-sig'))
        if 'base' not in datos:
            raise ValueError('Falta modelo en el perfil v2. Los perfiles históricos requieren base explícita.')
        role = datos['base']
        style = dict(p['spec_of'](role))
        style.update(datos.get('traje', {}))
    dst = destino / 'cards'
    dst.mkdir(exist_ok=True, parents=True)
    piezas = ['head', 'body'] + (['hat'] if style.get('hat') else []) + (
        ['tails'] if style.get('coat_kind') in ('duster', 'frock') else [])
    for k in piezas:
        f = dst / (k + '.png')
        p['paint_' + k](style, 240, str(f))
        with Image.open(f) as im:
            color = im.convert('RGBA')
        salida = paint(color, 371, 1.22)
        if salida.getchannel('A').tobytes() != color.getchannel('A').tobytes():
            raise ValueError(f'El pincel modificó la silueta de {k}')
        salida.save(f)
    meta = dict(
        geom=p['geom'](style),
        traje={k: v for k, v in style.items() if isinstance(v, (str, int, float, bool))},
        has_hat=bool(style.get('hat')),
        has_tails=style.get('coat_kind') in ('duster', 'frock'),
    )
    (destino / 'meta.json').write_text(json.dumps(meta, ensure_ascii=False, indent=2), encoding='utf8')
    E = p['cast'].EXPR
    exp = {k: E[k] for k in ['sly', 'shock', 'horror', 'grin', 'laugh', 'panic', 'sad', 'proud']}
    exp.update(blink=dict(eo=0, arc=-.6, mouth='shut'),
               wait=dict(eo=.33, brow=-.094, mouth='shut', look=1),
               chew=dict(eo=.43, mouth='frown'), open=dict(eo=.89, ew=.6, mouth='gasp'),
               squint=dict(eo=0, arc=-.87, mouth='shout', brow=-.105, sweat=True))
    for k, v in exp.items():
        p['paint_face'](style, 240, v, str(dst / (k + '.png')))
    entradas = [json.dumps(k) + ':require("./cards/' + k + '.png")' for k in piezas + list(exp)]
    meta_js = 'export const meta = ' + json.dumps(meta, ensure_ascii=False) + ';\n'
    (destino / 'cards.js').write_text(meta_js + 'export default {' + ','.join(entradas) + '};\n', encoding='utf8')


if __name__ == '__main__':
    sys.dont_write_bytecode = True
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('destino', type=Path, help='Carpeta de salida de esta prueba')
    grupo=parser.add_mutually_exclusive_group()
    grupo.add_argument('--azul',action='store_true')
    grupo.add_argument('--perfil',type=Path,help='Ficha JSON con modelo v2 o perfil histórico con base y traje')
    grupo.add_argument('--modelo',choices=list(leer(CATALOGO)),help='Personaje v2 con anatomía y vestuario')
    grupo.add_argument('--elenco',type=Path,help='Reparto del episodio. Una ficha por ID y voz')
    args=parser.parse_args()
    if args.destino.resolve().is_relative_to(FUENTES.parents[1]):
        parser.error('Genera el reparto fuera de la skill.')
    if args.elenco:
        crear_elenco(leer(args.elenco),args.destino.resolve())
    elif args.modelo:
        crear_ficha(ficha(dict(modelo=args.modelo)),args.destino.resolve(),partes_rick(),pincel())
    else:
        preparar(args.destino.resolve(),args.azul,args.perfil)
