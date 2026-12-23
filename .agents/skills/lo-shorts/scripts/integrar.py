"""Ejecuta el aula diurna, las palomitas, el túnel o una escena adaptada.
Adaptación del flujo 16_rick/render.py. Los originales de la skill son de solo lectura.
"""
import argparse, base64, hashlib, json, math, subprocess, sys
from pathlib import Path
from PIL import Image, ImageDraw
from playwright.sync_api import sync_playwright
from fotografia import medir, alertas
import numpy as np

HOME = Path(__file__).resolve().parents[1]
def integrity():
    files = json.loads((HOME/'references/origen.json').read_text(encoding='utf8'))
    for entry in files:
        src = HOME / entry['archivo']
        if hashlib.sha256(src.read_bytes()).hexdigest()!=entry['sha256']:
            raise ValueError('Cambió el original incluido ' + str(src))
    print(len(files),'archivos de origen verificados',flush=True)

def default_project():
    root=HOME.parents[2]
    if (root/'kit_v6_prueba').is_dir():return root/'kit_v6_prueba'
    if (root/'package.json').is_file():return root
    return root/'kit_v6_prueba'

def find_remotion_chrome(project):
    rem=project/'node_modules/.remotion'
    if not rem.is_dir():return None
    for name in ('chrome-headless-shell.exe','chrome-headless-shell'):
        hit=next((p for p in rem.rglob(name) if p.is_file()),None)
        if hit:return hit
    return None

def main():
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--proyecto', type=Path, default=default_project())
    parser.add_argument('--out',type=Path,required=True)
    parser.add_argument('--ancho',type=int,default=360,choices=[270,360,540,720,1080])
    parser.add_argument('--contraste',action='store_true',help='Aislar sombra, reflejo y luz en la primera vista solicitada de sala o aula')
    parser.add_argument('--vista',choices=['cuerpo','cara','viaje','carrera'],help='Modo del banco de pruebas v2 con --entrada')
    parser.add_argument('--luz',choices=['dia','libre'],help='Avisos para un interior de día. Por defecto activos solo en aula.')
    parser.add_argument('--escena',choices=['sala','tunel','aula'],help='Por defecto usa sala para Palomitas y aula con --entrada personalizada.')
    parser.add_argument('--entrada',type=Path,help='Adaptación local de una de las dos escenas. Exporta las mismas funciones de prueba y dibujo')
    parser.add_argument('--total',type=int,default=300,help='Número de fotogramas de la adaptación')
    parser.add_argument('--frames',help='Lista de fotogramas separados por coma o todos')
    parser.add_argument('--reusar-tarjetas',action='store_true',help='Solo con una carpeta propia generada por este script')
    args=parser.parse_args()
    if not args.escena: args.escena='aula' if args.entrada else 'sala'
    integrity()
    project=args.proyecto.resolve()
    dest=args.out.resolve()
    if dest.is_relative_to(HOME):
        parser.error('Indica una carpeta de salida externa a la skill')
    tunel=args.escena=='tunel'
    aula=args.escena=='aula'
    if args.contraste and tunel and not args.entrada:parser.error('La comparativa utiliza las luces del carrito de la sala')
    frames=args.frames or ('0,23,51,68,89,112,130,160,181,209,240,291' if tunel else '0,29,51,57,84,125,158,168,196,229,252,298')
    if args.entrada and not args.entrada.is_file():parser.error('Falta la entrada adaptada')
    if aula and not args.frames:frames='43,0,14,82,100,120,129,154,170,184,204,222,246,270,291,299'
    if not args.entrada and args.total!=300:parser.error('La duración de las pruebas de referencia es 300 fotogramas')
    if args.entrada and not args.frames:frames='0'
    ids=list(range(args.total)) if frames=='todos' else [int(n) for n in frames.split(',')]
    if not ids or any(i<0 or i>=args.total for i in ids):
        parser.error('Frame fuera de rango')
    if not (project/'node_modules'/'three').is_dir():
        parser.error('Faltan dependencias Node en '+str(project)+'. Ejecuta: python instalar_y_verificar.py o npm install')
    chrome=find_remotion_chrome(project)
    if aula:
        if dest.exists() and any(dest.iterdir()) and not args.reusar_tarjetas:parser.error('Usa una carpeta nueva o --reusar-tarjetas para tu propia prueba')
        dest.mkdir(parents=True,exist_ok=True)
    elif args.reusar_tarjetas:
        if not (dest/'cards.js').is_file():parser.error('No se encontró la exportación de tarjetas')
    else:
        if dest.exists() and any(dest.iterdir()):parser.error('Usa una salida nueva para no sobrescribir otro trabajo')
        dest.mkdir(parents=True,exist_ok=True)
        subprocess.run([sys.executable,'-B',HOME/'scripts/reparto.py',dest],check=True)
    if tunel and not (dest/'azul/cards.js').is_file():
        subprocess.run([sys.executable,'-B',HOME/'scripts/reparto.py',dest/'azul','--azul'],check=True)
    subprocess.run(['node',HOME/'scripts/compilar.cjs',project,dest,args.escena]+([args.entrada.resolve()] if args.entrada else []),check=True)
    images=dest/(args.entrada.stem if args.entrada else args.escena)/str(args.ancho)
    images.mkdir(parents=True,exist_ok=True)
    errors=[]
    captures=[]
    fotos=[]
    with sync_playwright() as api:
        launch_opts=dict(args=['--use-angle=swiftshader','--enable-unsafe-swiftshader'])
        if chrome:launch_opts['executable_path']=str(chrome)
        try:
            browser=api.chromium.launch(**launch_opts)
        except Exception as exc:
            raise RuntimeError('Falta Chromium para Playwright. Ejecuta: python -m playwright install chromium') from exc
        page=browser.new_page()
        page.set_default_timeout(150000)
        page.on('pageerror',lambda e:errors.append(str(e)))
        page.on('console',lambda m:errors.append(m.text[:1800]) if m.type=='error' else None)
        page.evaluate('w=>window.W=w',args.ancho)
        page.add_script_tag(path=str(dest/'visor.js'))
        if errors:raise RuntimeError(errors)
        page.evaluate('ready.then(()=>true)')
        if args.vista:
            if not page.evaluate('!!window.estudio'):
                raise ValueError('--vista requiere el estudio v2')
            page.evaluate('v=>{ window.estudio.opciones.encuadre=v }',args.vista)
        # Ensayar también el contacto real en la malla, independientemente de los planos solicitados.
        contact=page.evaluate('typeof window.checkTouch === "function" ? window.checkTouch() : null')
        if contact is None:raise RuntimeError('Define checkTouch() con las distancias de contacto o [] para una toma sin contactos.')
        if args.contraste and not page.evaluate('typeof window.variantes === "function"'):
            raise RuntimeError('El modo --contraste necesita variantes() en la entrada.')
        if not tunel and not args.entrada and (len(contact)!=(20 if aula else 10) or max(map(abs,contact))>.001):
            raise RuntimeError('Error de contacto '+str(contact))
        camera=page.evaluate('typeof window.checkCamera === "function" ? window.checkCamera() : null')
        if camera:
            print('Camara',camera,flush=True)
            if camera['pausas']:print('Revisa la actuacion en las pausas de camara.')
        for gap in contact:
            if gap is None or not -.003<=gap<=.01:raise RuntimeError('Contacto fuera de tolerancia '+str(gap))
        stride=page.evaluate('typeof window.checkStride === "function" ? window.checkStride() : null')
        if tunel and not stride:raise RuntimeError('Falta el ensayo de carrera de checkStride()')
        if stride:
            print('Carrera',stride,flush=True)
            if stride['frames']!=args.total or not stride['checks'] or stride['maxDrift']>.002 or stride['maxLift']>.005 or stride['clipped']:
                raise RuntimeError('Revisa la carrera y las cabezas en cuadro '+str(stride))
        for i in ids:
            buf=base64.b64decode(page.evaluate('i=>draw(i)',i))
            if errors:raise RuntimeError(errors)
            report=page.evaluate('window.evidence')
            if not all(report[k] for k in ('common','shadow','light','floor','cards')):
                raise ValueError(report)
            file=images/f'{i:03}.png'
            file.write_bytes(buf)
            with Image.open(file) as im:
                if im.size!=(args.ancho,args.ancho*16//9) or max(b-a for a,b in im.convert('RGB').getextrema())<32:
                    raise ValueError('Imagen inválida '+str(file))
                muestra=im.convert('RGB')
                fotos.append(dict(f=i,**medir(np.asarray(muestra)[:,:,::-1].copy())))
            if args.contraste and i==ids[0]:
                from PIL import ImageChops
                with Image.open(file) as rgb:
                    diff={}
                    for key,b in page.evaluate("window.variantes()").items():
                        path=images/(key+'.png')
                        path.write_bytes(base64.b64decode(b))
                        with Image.open(path) as other:
                            delta=ImageChops.difference(rgb.convert('RGB'),other.convert('RGB'))
                            if not delta.getbbox():raise ValueError('Sin cambio visible al separar '+key)
                            delta.point(lambda v:min(255, v*5)).save(images/('delta-'+key+'.png'))
                            diff[key]=sum(delta.convert('L').histogram()[3:])
                    report['pixeles_distintos']=diff
                    print(diff,flush=True)
            captures.append(report)
            print(file.name,flush=True)
        browser.close()
    (images/'datos.json').write_text(json.dumps({'prueba':args.entrada.stem if args.entrada else args.escena,'vista':args.vista,'contactos_m':contact or None,'carrera':stride,'camara':camera,'frames':captures},indent=2),encoding='utf8')
    dia=args.luz=='dia' if args.luz else aula
    avisos=alertas(fotos) if dia else {}
    medianas={k:round(float(np.median([a[k] for a in fotos])),2) for k in fotos[0] if k!='f'}
    (images/'fotografia.json').write_text(json.dumps(dict(mediana=medianas,revisar=avisos,muestras=fotos),indent=2),encoding='utf8')
    print('Medianas de imagen',medianas)
    for nombre,marcas in avisos.items():
        if marcas:print('Revisar',nombre,len(marcas),'de',len(fotos),'muestras. Primeras',marcas[:8])
    if args.entrada and not camera:
        print('Sin prueba de trayectoria. Comprueba desplazamiento y encuadre sobre los fotogramas.')
    if len(ids)>28:ids=ids[::math.ceil(len(ids)/28)]
    cols=min(len(ids),4)
    sheet=Image.new('RGB',(198*cols,372*math.ceil(len(ids)/cols)),'#111322')
    draw=ImageDraw.Draw(sheet)
    for k,i in enumerate(ids):
        x,y=(k%cols)*198,(k//cols)*372
        with Image.open(images/f'{i:03}.png') as im:
            sheet.paste(im.resize((198,352),Image.Resampling.LANCZOS),(x,y))
        draw.text((x+6,y+354),f'F {i:03}   {i/30:.2f} s',fill='#FFDD99')
    sheet.save(images/'planos.png')
    print('Revisar composición, luces, sombras y contacto en',images/'planos.png')

if __name__=='__main__':
    main()
