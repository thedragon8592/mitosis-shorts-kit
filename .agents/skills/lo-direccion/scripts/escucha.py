"""Examina el MP4 o WAV frente a las marcas de montaje. No altera ni remezcla las pistas."""
from pathlib import Path
from plan import exigir, leer, medir, nivel, escribir
import json, argparse, math, subprocess as sp,sys

def medir_marcas(p,archivo):
    n=p['total']
    exigir(type(n)is int and n>0 and p['fps']==30,'Se espera 30 fps y duración en cuadros')
    x=medir(archivo,n)
    dur=len(x)/16000
    ataques=[];mus=[]; relevos=[]
    def dentro(*ff):
        exigir(all(type(f)is int and 0<=f<n for f in ff),'Cuadro fuera de rango')
    for s in p.get('sonidos',[]):
        c,a=s['contacto'],s['ataque'];dentro(c,a)
        zona=range(max(0,a-3),min(n,a+4))
        db={f:nivel(x,f,f+1) for f in zona}
        dif={f:round(db[f]-db[f-1],1) for f in zona if f-1 in db and db[f]is not None and db[f-1]is not None}
        # Una cola débil del remuestreo puede ganar en dB al saltar desde cero.
        # Ordenar por amplitud RMS lineal y expresar después la diferencia en dB.
        subidas={f:10**(db[f]/20)-10**(db[f-1]/20) for f in dif if dif[f]>0}
        pico=max(subidas,key=subidas.get) if subidas else None
        ataques.append(dict(fuente=s['fuente'],contacto=c,ataque_declarado=a,mayor_subida_f=pico,subida_db=dif.get(pico),rms_dbfs=db))
    for m in p.get('musica',[]):
        a,b,u=m['desde'],m['fin'],m['ultimo_dato'];dentro(a,u,b-1)
        exigir(a<=u<b,'Marca narrativa fuera de su bloque')
        mus.append(dict(funcion=m['funcion'],desde=a,fin=b,ultimo_dato=u,s_totales=round((b-a)/30,3),s_despues_del_dato=round((b-1-u)/30,3),rms_hasta_db=nivel(x,a,u+1),rms_cola_db=nivel(x,u+1,b),salida=m['salida']))
    fin=0;prev=None;ultimo=-1
    for z in p.get('turnos',[]):
        a,b=z['desde'],z['fin'];dentro(a,b-1)
        exigir(ultimo<=a<b,'Turnos desordenados')
        if prev is not None:
            relevos.append(dict(ids=[prev,z['id']],siguiente=a,delta_ms=round((a-fin)/30*1000),rms_entre_dbfs=nivel(x,fin,a) if a>fin else None))
        if b>fin:fin=b;prev=z['id']
        ultimo=a
    return dict(medio=archivo.name,duracion_s=dur,nota='RMS mono de la mezcla. La mayor subida local puede ser voz o música. Confirmar a oído. Último dato y límites de turno indicados por el editor.',relevos=relevos,acentos=ataques,musica=mus)

if __name__=='__main__':
    a=argparse.ArgumentParser(description=__doc__)
    a.add_argument('marcas',type=Path);a.add_argument('medio',type=Path);a.add_argument('--out',type=Path,required=True)
    b=a.parse_args()
    try:
        datos=medir_marcas(leer(b.marcas),b.medio)
        escribir(b.out,json.dumps(datos,ensure_ascii=False,indent=1))
        print(len(datos['acentos']),'eventos de sonido,',len(datos['musica']),'bloques musicales.')
    except (ValueError,KeyError,TypeError,OSError,sp.SubprocessError)as e:sys.exit(str(e))
