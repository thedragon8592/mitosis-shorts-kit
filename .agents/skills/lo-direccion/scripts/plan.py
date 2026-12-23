"""Compila dirección a 30 fps. Solo lee guion, elenco, voces y mezcla. Python 3.10+."""
from pathlib import Path
import argparse, json, hashlib, math, re, sys, subprocess, array

def exigir(ok,msg):
    if not ok: raise ValueError(msg)
def leer(p):
    return json.loads(Path(p).read_text(encoding='utf-8-sig'),parse_constant=lambda k: (_ for _ in ()).throw(ValueError(k)))
def huella(p):
    return hashlib.sha256(Path(p).read_bytes()).hexdigest()
def escribir(p,data):
    with Path(p).open('x',encoding='utf8') as f: f.write(data)
def huella_valida(valor):
    return isinstance(valor,str) and bool(re.fullmatch('[a-f0-9]{64}',valor))
def nivel(x,a,b):
    z=x[max(0,round(a*16000/30)):round(b*16000/30)]
    return round(10*math.log10(max(1e-12,sum(s*s for s in z)/len(z)/(32768**2))),1) if z else None
def medir(path,total):
    raw=subprocess.check_output(['ffmpeg','-v','error','-i',str(path),'-vn','-ac','1','-ar','16000','-f','s16le','-'])
    x=array.array('h',raw)
    if sys.byteorder!='little':x.byteswap()
    exigir(abs(len(x)/16000-total/30)<=1/30,'La mezcla difiere más de un cuadro del montaje')
    return x
def comprobar(plan,elenco,guion=None,sello=None,mezcla=None,voces=None):
    exigir(plan.get('fps')==30,'LO requiere 30 fps')
    n=plan['total']
    exigir(type(n)is int and n>0,'Total de cuadros no válido')
    sha=None
    if plan.get('modo')=='aprobado' or guion or sello:
        exigir(guion and sello,'Indica el archivo aprobado y la huella guardada al recibirlo')
        sha=huella(guion)
        exigir(huella_valida(sello) and sha==sello,'El guion ha cambiado. Conserva la versión aprobada y consulta al creador.')
    exigir(plan.get('modo')in ['ensayo','aprobado'],'Falta modo ensayo o aprobado')
    roster={a['id']:a['voz'] for a in elenco['actores']}
    exigir(len(roster)==len(elenco['actores']) and roster,'ID repetido o elenco vacío')
    ids=[z for z in roster.values() if z is not None]
    exigir(len(ids)==len(set(ids)),'Voz duplicada')
    def rango(a,b):exigir(type(a)is int and type(b)is int and 0<=a<b<=n,f'Tramo inválido [{a},{b})')
    def actor(k):exigir(k in roster,'ID desconocido '+str(k))
    def vec(z):return isinstance(z,list) and len(z)==3 and all(type(i)in (float,int) and math.isfinite(i)for i in z)
    def texto(z):return isinstance(z,str)and z.strip()
    focos=set(roster)|set(plan['objetos'])
    exigir(len(focos)==len(plan['objetos'])+len(roster),'Objetivo duplicado')
    avisos=[]; pausas=[]; turnos=plan['turnos'];pistas={}
    if voces:
        for k in ids:
            file=Path(voces)/(k+'.json')
            exigir(file.resolve().parent==Path(voces).resolve(),'Nombre de voz no válido')
            if not file.is_file():continue
            data=leer(file)
            exigir(data['actor']==k and data['fps']==30 and len(data['frames'])==n,'Pista cruzada o incompleta '+k)
            pistas[k]=data['frames']
    seq=plan['actuacion']
    for k,track in seq.items():
        actor(k)
        exigir(track and track[0][0]==0,'Anclar en F0 la secuencia de '+k)
        prev=-1
        for key in track:
            exigir(len(key)in (3,4),'Clave de actuación inválida')
            f,accion,gesto=key[:3];rango(f,f+1)
            exigir(f>prev and texto(accion)and texto(gesto),'Revisar acciones de '+k)
            extra=key[3] if len(key)==4 else {}
            exigir(isinstance(extra,dict)and not (set(extra)-{'mirar','manoL','manoR','frenteR','frenteL','rostro'}),'Extras no compatibles con ActorVivo')
            for y in ['mirar','manoL','manoR']:
                if y in extra:exigir(vec(extra[y])or (y=='mirar'and extra[y]=='cam'),'Punto inválido '+y)
            if 'rostro' in extra:
                exigir(isinstance(extra['rostro'],dict)and 'voice' not in extra['rostro'],'La voz la asigna el reparto')
            if 0<f-prev<3 and prev>=0:avisos.append(f'{k} cambia de acción en menos de tres cuadros en F{f}. Revisar continuidad.')
            prev=f
    for k in plan['voces']:
        actor(k)
        exigir(roster[k] and texto(plan['voces'][k]),'No asignar voz a un extra mudo')
    tramos=[];inicio=0
    for p in plan['planos']:
        a,b=p['desde'],p['fin'];rango(a,b)
        exigir(a==inicio,'Hueco o solape de cámara en F'+str(inicio))
        exigir(p['foco'] in focos and texto(p['cambio']),'Falta foco conocido o cambio visible')
        if p['foco'] in roster:exigir(p['foco'] in seq,'Falta actuación del foco')
        keys=p['claves'];exigir(keys and keys[0]['f']==a,'Falta primera clave de cámara')
        prev=a-1
        for k in keys:
            exigir(type(k['f'])is int and prev<k['f']<b and vec(k['pos'])and vec(k['mira'])and k['pos']!=k['mira'] and 0<k['fov']<180 and math.isfinite(k.get('roll',0)),'Clave de cámara inválida en F'+str(a))
            prev=k['f']
        tramos.append(dict(desde=a,hasta=b-1,claves=keys,giro=p.get('giro',False),foco=p['foco'],cambio=p['cambio']))
        inicio=b
    exigir(inicio==n,'Los planos deben cubrir todos los cuadros')
    audio=medir(mezcla,n) if mezcla else None
    anteriores={};last=-1;tope=0;titular=None;direcciones=[]
    for row in turnos:
        a,b,k=row['desde'],row['fin'],row['id'];rango(a,b);actor(k)
        exigir(k in seq and roster[k] and k in plan['voces'] and texto(plan['voces'][k]),'Revisa reparto y dirección de voz para '+k)
        exigir(a>=last and a>=anteriores.get(k,0),'Desorden o solape de un mismo actor')
        exigir(texto(row['intencion'])and texto(row['apoyo'])and texto(row['salida']),'Falta actuación de voz en F'+str(a))
        if voces:
            exigir(roster[k]in pistas,'Falta pista '+roster[k])
            if not any(z.get('active')for z in pistas[roster[k]][a:b]):avisos.append(f'{k} sin actividad vocal en F{a}–{b-1}')
        if titular is not None:
            delta=a-tope
            if delta<=-1:exigir(texto(row.get('interrupcion')),'Documenta la interrupción en F'+str(a))
            if delta>plan.get('revisar_huecos_desde',12) and not texto(row.get('durante')):avisos.append(f'F{tope}–{a-1}. Revisar {delta} cuadros sin relevo ni acción descrita.')
            pausas.append(dict(entre=[titular,k],desde=tope,hasta=a,diferencia_f=delta,ms=round(delta*1000/30,2),motivo=row.get('interrupcion'if delta<0 else 'durante',''),rms_mezcla_dbfs= nivel(audio,tope,a)if audio is not None and delta>0 else None))
        if b>tope:tope=b;titular=k
        anteriores[k]=b;last=a
        direcciones.append(f"F{a}–{b-1} · {k}. {plan['voces'][k]} {row['intencion']} Apoyo en «{row['apoyo']}». {row['salida']}")
    for k,pista in pistas.items():
        zs=[w for w in turnos if roster[w['id']]==k]
        fuera=[f for f,z in enumerate(pista) if z.get('active')and not any(w['desde']-2<=f<w['fin']+2 for w in zs)]
        if fuera:avisos.append(f'{k} tiene {len(fuera)} cuadros activos fuera de turno. Primer caso F{fuera[0]}.')
    for m in plan.get('musica',[]):
        a,b=m['desde'],m['fin'];rango(a,b)
        exigir(texto(m['funcion'])and texto(m['salida']),'Motivar entrada y salida de música')
        if type(m['ultimo_dato']) is not int or not a<=m['ultimo_dato']<b:raise ValueError('Dato musical fuera del intervalo')
        cola=b-m['ultimo_dato']-1
        if cola>plan.get('revisar_cola_desde',12) and not m.get('accion_restante'):
            avisos.append(f'Música en F{a}. Quedan {cola} cuadros tras el último dato. Comparar al corte y con cola.')
    for fx in plan.get('sonidos',[]):
        a,b=fx['contacto'],fx['ataque'];rango(a,a+1);rango(b,b+1)
        exigir(texto(fx['fuente'])and texto(fx['distancia']),'Falta fuente o perspectiva del sonido')
        if abs(a-b)>1 and not fx.get('motivo'):avisos.append(f"{fx['fuente']}. Contacto F{a}, ataque F{b}. Revisar desfase de {b-a} cuadros.")
    for ev in plan.get('acciones',[]):
        a,b=ev['desde'],ev['fin'];rango(a,b)
        exigir(ev['foco']in focos and texto(ev['detalle']),'Falta objetivo o gesto en la acción')
        if not any(p['foco']==ev['foco']and p['desde']<b and p['hasta']>=a for p in tramos)and not ev.get('segundo_plano'):
            avisos.append(f"F{a}. Revisar si se ve {ev['foco']} durante {ev['detalle']}.")
    return dict(fps=30,total=n,guion_sha256=sha,modo=plan['modo'],tramos=tramos,actuacion=seq,reparto=roster,turnos=turnos,acciones=plan.get('acciones',[]),sonidos=plan.get('sonidos',[]),musica=plan.get('musica',[]),relevos=pausas,direccion_vocal=direcciones,avisos=avisos,mezcla_medida=bool(mezcla),voces_medidas=bool(voces))
def main():
    ap=argparse.ArgumentParser(description=__doc__)
    ap.add_argument('plan',type=Path);ap.add_argument('elenco',type=Path)
    ap.add_argument('--out',type=Path,required=True);ap.add_argument('--guion',type=Path);ap.add_argument('--sha256')
    ap.add_argument('--mezcla',type=Path);ap.add_argument('--voces',type=Path)
    a=ap.parse_args()
    data=comprobar(leer(a.plan),leer(a.elenco),a.guion,a.sha256.lower() if a.sha256 else None,a.mezcla,a.voces)
    a.out.mkdir(parents=True,exist_ok=False)
    escribir(a.out/'direccion.json',json.dumps(data,ensure_ascii=False,allow_nan=False,indent=2))
    escribir(a.out/'planos.txt','\n'.join(str(round(p['desde']/30,7))for p in data['tramos'])+'\n')
    escribir(a.out/'voces.txt','\n\n'.join(data['direccion_vocal'])+'\n')
    turns=[dict(actor=data['reparto'][z['id']],s=z['desde']/30,e=z['fin']/30)for z in data['turnos']]
    if any(x['e']>y['s'] for x,y in zip(turns,turns[1:])):
        for k in sorted(set(z['actor'] for z in turns)):
            exigir(re.fullmatch(r'[\w-]+',k),'ID de pista inválido')
            escribir(a.out/('turnos-'+k+'.json'),json.dumps([z for z in turns if z['actor']==k],ensure_ascii=False,indent=1))
        print('Interrupción. Usar un WAV y sus marcas por voz, con el mismo origen de tiempo.')
    else:
        escribir(a.out/'turnos.json',json.dumps(turns,ensure_ascii=False,indent=1))
    print(len(data['tramos']),'planos,',len(data['relevos']),'relevos,',len(data['avisos']),'avisos')
    for x in data['avisos']:print(x)
if __name__=='__main__':
    try: main()
    except (OSError,ValueError,TypeError,IndexError,KeyError,subprocess.SubprocessError)as e:sys.exit('Revisa la ficha. '+str(e))
