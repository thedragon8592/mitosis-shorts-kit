"""Compara un guion dividido en bloques con el tiempo disponible antes de grabar."""
from pathlib import Path
from plan import exigir, leer, escribir
import argparse, json, re, math, sys

def num(x):
    return type(x) in (int,float) and math.isfinite(x)

def analizar(p):
    total=p['duracion']
    exigir(num(total) and total>0 and isinstance(p['titulo'],str) and p['titulo'].strip(),'Título o duración inválidos')
    bloques=[]; palabras=0; fin=0;turnos=0; reparto={}
    for z in p['bloques']:
        a,b,r=z['desde'],z['fin'],z.get('reserva',0)
        exigir(all(num(x) for x in (a,b,r)) and fin<=a<b<=total and 0<=r<b-a,'Revisa límites y reserva. Une el diálogo simultáneo en un solo bloque.')
        foco=z['nombre'];exigir(isinstance(foco,str) and foco.strip(),'Bloque sin nombre')
        voces=[]
        for v in z.get('turnos',[]):
            id=v['id'];exigir(isinstance(id,str) and id.strip(),'Falta la voz')
            exigir(('texto' in v)!=('n' in v),'Especifica solo texto limpio o n por voz')
            n=len(re.findall(r"[^\W_]+(?:['’][^\W_]+)*",v['texto'])) if 'texto' in v else v['n']
            exigir(type(n)is int and n>0,'Número de palabras inválido')
            voces.append(dict(id=id,n=n))
            reparto[id]=reparto.get(id,0)+n
        conteo=sum(x['n'] for x in voces)
        turno=z.get('nota','')
        exigir(isinstance(turno,str),'Nota inválida')
        disponible=b-a-r
        bloques.append(dict(nombre=foco,desde=a,fin=b,reserva=r,util=round(disponible,6),n=conteo,
            voces=voces,ppm=round(conteo*60/disponible,2),nota=turno))
        turnos+=len(voces);palabras+=conteo;fin=b
    exigir(palabras>0,'Faltan intervenciones')
    return dict(titulo=p['titulo'],duracion=total,palabras=palabras,turnos=turnos,
        ppm_global=round(palabras*60/total,2),reparto=reparto,bloques=bloques)

def guardar(data,salida):
    plantilla=(Path(__file__).resolve().parents[1]/'assets/mesa.html').read_text(encoding='utf8')
    # El visor solo contiene recuentos y notas de dirección.
    payload=json.dumps(data,ensure_ascii=False).replace('<',r'\u003c').replace('>',r'\u003e')
    salida.mkdir(parents=True,exist_ok=False)
    escribir(salida/'tiempos.json',json.dumps(data,ensure_ascii=False,indent=2))
    escribir(salida/'Mesa.html',plantilla.replace('/*DATOS*/',payload))

if __name__=='__main__':
    a=argparse.ArgumentParser(description=__doc__)
    a.add_argument('archivo',type=Path)
    a.add_argument('--out',type=Path,required=True)
    b=a.parse_args()
    try:
        d=analizar(leer(b.archivo));guardar(d,b.out)
        print(d['palabras'],'palabras ·',d['turnos'],'intervenciones ·',d['ppm_global'],'palabras/min sobre el total')
        for z in d['bloques']:
            if z['n']:print(z['desde'],z['nombre'],z['ppm'],'palabras/min exigidas')
    except (ValueError,KeyError,TypeError,OSError)as e:sys.exit('Revisa la lectura. '+str(e))
