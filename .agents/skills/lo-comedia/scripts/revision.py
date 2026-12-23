"""Valida una ficha editorial de LO. Sin red, sin escrituras, sin inferir identidades."""
import argparse,json,math,re,wave
from pathlib import Path

def numero(v):
 return type(v) in (int,float) and math.isfinite(v)
def cadena(v):
 return isinstance(v,str) and bool(v.strip())
def palabras(t):
 return re.findall(r"[\wáéíóúñü]+(?:[’'-][\w]+)*", t, re.UNICODE)
def grupo(d):
 return '<30s' if d<30 else '30-60s' if d<=60 else '>60s'
def comprobar(x):
 if not isinstance(x,dict):return ['Se requiere un objeto JSON']
 err=[]
 if not numero(x.get('duracion_s')) or x['duracion_s']<=0:err.append('duracion_s debe ser positiva')
 if not numero(x.get('fps',30)) or x.get('fps',30)<=0:err.append('fps debe ser positivo')
 reparto=x.get('reparto')
 if not isinstance(reparto,dict) or not reparto:return err+['Falta reparto por ID']
 for k,p in reparto.items():
  if not cadena(k) or not isinstance(p,dict) or not all(cadena(p.get(a)) for a in ('rol','edad')) or 'voz' not in p or (p['voz'] is not None and not cadena(p['voz'])):err.append(f'Ficha incompleta de {k}. Indica rol, edad y voz o null')
 beats=x.get('beats')
 if not isinstance(beats,list) or not beats:return err+['Faltan beats']
 if err:return err
 prev=-1;hasta=-1;activa={}
 for n,b in enumerate(beats,1):
  tag=f'Beat {n}. '
  if not isinstance(b,dict):err.append(tag+'Se requiere un objeto');continue
  a,z=b.get('inicio'),b.get('fin')
  if not numero(a) or not numero(z) or not 0<=a<z<=x['duracion_s']:err.append(tag+'Intervalo fuera de duración o vacío');continue
  if a<prev:err.append(tag+'Orden de inicio invertido')
  prev=a
  k=b.get('actor');t=b.get('texto','')
  if not cadena(k) or k not in reparto:err.append(tag+'Actor desconocido');continue
  if not isinstance(t,str) or not cadena(b.get('accion')) or not cadena(b.get('funcion')):err.append(tag+'Revisar texto, accion o funcion');continue
  p=reparto[k]
  for key in ('voz','rol','edad'):
   if key in b and b[key]!=p[key]:err.append(tag+f'Cambio de {key} de {k}')
  if t.strip():
   if p['voz'] is None:err.append(tag+f'{k} tiene voz nula y habla')
   voz=(p['voz'] or '').strip().casefold()
   if a<activa.get(voz,-1):err.append(tag+f'Dos frases con la misma voz coinciden ({k})')
   elif a<hasta and b.get('solape') is not True:err.append(tag+'Voces superpuestas sin marcar solape')
   activa[voz]=max(z,activa.get(voz,-1));hasta=max(z,hasta)
 return err

def revisar(x,modo,wav=None):
 err=comprobar(x);out=dict(errores=err,avisos=[],datos={})
 if err:return out
 a=out['avisos'];d=out['datos'];dur=x['duracion_s'];fps=x.get('fps',30);bs=x['beats']
 lineas=[b for b in bs if b.get('texto','').strip()]
 n=sum(len(palabras(b['texto'])) for b in lineas)
 perfil=json.loads((Path(__file__).resolve().parents[1]/'references/muestra.json').read_text(encoding='utf8'))
 grupo_actual=grupo(dur);ref=perfil['grupos'].get(grupo_actual,{})
 d.update(segundos=dur,cuadros=round(dur*fps),grupo=grupo_actual,palabras=n,ppm_global=round(n*60/dur,1),turnos_de_voz=len(lineas))
 if modo=='analizar_guion':
  d['palabras_por_actor']={k:sum(len(palabras(b['texto'])) for b in lineas if b['actor']==k) for k in x['reparto']}
  d['voz_por_intervalo_ppm']=[round(len(palabras(b['texto']))*60/(b['fin']-b['inicio']),1) for b in lineas]
  d['referencia_ppm']=ref.get('ppm')
  if not n:a.append('Pieza muda. Inspecciona la regla y el resultado solo en imagen')
  elif 'ppm' in ref:
   if d['ppm_global']>ref['ppm']['p90']:a.append('Densidad alta respecto a la muestra. Probar una lectura antes de recortar')
   elif d['ppm_global']<ref['ppm']['p10']:a.append('Poca voz. Identifica qué acciones sostienen los silencios')
  if any(re.search(r'\[[^]]+\]|\([^)]*\)',b['texto']) for b in lineas):a.append('Separa acotaciones de lo que debe pronunciarse')
  if any(re.search(r'\d',b['texto']) for b in lineas):a.append('Expande números como se pronunciarán para contar palabras')
 elif modo=='verificar_timing':
  if wav:
   with wave.open(str(wav),'rb') as f:d['wav_s']=round(f.getnframes()/f.getframerate(),5)
   if abs(dur-d['wav_s'])>1/fps:err.append('La mezcla completa y el plan difieren más de un cuadro')
  d['cola_sin_beats_s']=round(dur-max(b['fin'] for b in bs),3)
  if lineas:
   fin=max(b['fin'] for b in lineas)
   d.update(primera_voz_s=lineas[0]['inicio'],fin_voz_s=fin,cola_voz_s=round(dur-fin,3),cola_voz_cuadros=round((dur-fin)*fps))
   if len(lineas)>1:d['gap_ultima_s']=round(lineas[-1]['inicio']-max(b['fin'] for b in lineas[:-1]),3)
   for k in ('gap_ultima_s','cola_voz_s'):
    if k not in d or k not in ref:continue
    d[k+'_referencia']=ref[k]
    if not ref[k]['p10']<=d[k]<=ref[k]['p90']:a.append(k+' fuera del centro del 80 % observado. Revisar a oído, puede ser intencional')
   if d['cola_voz_cuadros']<6:a.append('Menos de seis cuadros tras la voz. Probar si se llega a leer la cara o si el corte seco es buscado')
  d['intervalos_f_inicio_fin_exclusivo']=[[round(b['inicio']*fps),round(b['fin']*fps)] for b in bs]
  if any(z<=i for i,z in d['intervalos_f_inicio_fin_exclusivo']):err.append('Un beat se reduce a cero cuadros a los fps elegidos')
 elif modo=='verificar_historia':
  for k in ['deseo','obstaculo','expectativa','giro','prueba_visual','ultimo_gesto']:
   if not cadena(x.get(k)):err.append('Falta '+k)
  if err:return out
  if x['expectativa'].strip().casefold()==x['giro'].strip().casefold():a.append('Giro idéntico a expectativa')
  funcs=[b['funcion'].strip().lower() for b in bs];d['funciones']=funcs
  if 'remate' not in funcs:err.append('Marca el intervalo del remate con funcion remate')
  else:
   i=funcs.index('remate')
   if 'siembra' not in funcs[:i]:a.append('Ubica una pista anterior que haga posible el remate')
   if any(z.get('texto','').strip() for z in bs[i+1:]):a.append('Prueba el cierre sin las palabras posteriores al primer remate')
   if 'reaccion' not in funcs[i+1:]:a.append('Decide si la reacción ocurre dentro del remate o fuera de campo')
  d['pruebas_pendientes']=[k for k in ('sin_audio','sin_imagen','sustraccion','desplazamiento') if not cadena(x.get(k))]
  if d['pruebas_pendientes']:a.append('Completa pruebas de lectura antes de grabar')
 return out

def ejecutar(modo):
 p=argparse.ArgumentParser()
 p.add_argument('ficha',type=Path);p.add_argument('--json',action='store_true')
 if modo=='verificar_timing':p.add_argument('--wav',type=Path)
 u=p.parse_args()
 try:
  val=json.loads(u.ficha.read_text(encoding='utf-8-sig'))
  out=revisar(val,modo,getattr(u,'wav',None))
 except (ValueError,OSError,wave.Error,EOFError,OverflowError) as ex:out=dict(errores=[str(ex) or 'Archivo inválido'],avisos=[],datos={})
 if u.json:print(json.dumps(out,ensure_ascii=False))
 else:
  for k,z in out['datos'].items():print(k,z)
  for key in ('errores','avisos'):
   for z in out[key]:print(key.upper(),z)
  if not out['errores']:print('Estructura legible. Falta juicio editorial y lectura a tiempo real.')
 return 2 if out['errores'] else 0
