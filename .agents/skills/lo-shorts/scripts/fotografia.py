"""Prueba rápida previa al render y contraste con material local. Solo imagen, sin audio."""
import argparse, json, math
from pathlib import Path
import cv2 as cv
import numpy as np
from PIL import Image, ImageDraw
cv.setNumThreads(2)

def muestras(path,hz):
    if path.is_dir():
        files=sorted((p for p in path.glob('*.png') if p.stem.isdigit()),key=lambda p:int(p.stem))
        for file in files:
            yield int(file.stem),cv.imdecode(np.fromfile(file,np.uint8),cv.IMREAD_COLOR)
    elif path.suffix.lower() in ['.png','.jpg','.jpeg']:
        yield 0,cv.imdecode(np.fromfile(path,np.uint8),cv.IMREAD_COLOR)
    else:
        cap=cv.VideoCapture(str(path))
        if not cap.isOpened(): raise ValueError(path)
        fps=cap.get(cv.CAP_PROP_FPS)
        step=max(1,round(fps/hz))
        i=0
        while cap.grab():
            if i%step==0:
                ok,bgr=cap.retrieve()
                if not ok: raise ValueError((path,i))
                yield i,bgr
            i+=1
        cap.release()

def medir(im):
    if not im.size: raise ValueError('La zona es menor de un píxel. Amplía el recorte.')
    if im.shape[0]>480 or im.shape[1]>270:
        scale=min(270/im.shape[1],480/im.shape[0])
        im=cv.resize(im,(max(1,round(im.shape[1]*scale)),max(1,round(im.shape[0]*scale))),interpolation=cv.INTER_AREA)
    b,g,r=cv.split(im.astype(np.float32))
    y=.2126*r+.7152*g+.0722*b
    p5,p95=np.percentile(y,[5,95])
    lab=cv.cvtColor(im,cv.COLOR_BGR2LAB).astype(np.float32)
    l=lab[:,:,0]/2.55
    c=np.hypot(lab[:,:,1]-128,lab[:,:,2]-128)
    l50,l90=np.percentile(l,[50,90])
    rg=r-g
    yb=(r+g)*.5-b
    color=np.hypot(rg.std(),yb.std())+.3*np.hypot(rg.mean(),yb.mean())
    return {k:round(float(v),2) for k,v in dict(Y=y.mean(),Y05=p5,Y95=p95,contraste=p95-p5,
        L50=l50,L90=l90,C90=np.percentile(c,90),color=color,
        blancos=100*np.mean(y>=250),negros=100*np.mean(y<12),S=100*cv.cvtColor(im,cv.COLOR_BGR2HSV)[:,:,1].mean()/255).items()}

def alertas(rows):
    """Avisos para interiores de día. Una macro, un contraluz o un gag pueden justificar la excepción."""
    tests={
        'medios_oscuros':lambda a:a['L50']<48,
        'altas_bajas':lambda a:a['Y95']<178,
        'blancos_extensos':lambda a:a['blancos']>4,
        'poco_color':lambda a:a['color']<40,
        'poco_contraste':lambda a:a['L90']-a['L50']<18}
    return {k:[a['f'] for a in rows if test(a)] for k,test in tests.items()}

def main():
    ap=argparse.ArgumentParser(description=__doc__)
    ap.add_argument('entrada',type=Path)
    ap.add_argument('--out',type=Path,required=True)
    ap.add_argument('--hz',type=float,default=5)
    ap.add_argument('--hoja',type=int,default=16,help='Máximo de muestras de la hoja, 0 para omitir')
    ap.add_argument('--zona',nargs=4,type=float,metavar=('X0','Y0','X1','Y1'),default=[0,0,1,1])
    ap.add_argument('--dia',action='store_true',help='Advertencias para un interior diurno como el aula')
    args=ap.parse_args()
    x,y,u,v=args.zona
    if not (0<=x<u<=1 and 0<=y<v<=1 and args.hz>0 and args.hoja>=0): ap.error('Revisa zona, hz y hoja')
    if args.out.exists(): ap.error('Elige otra carpeta para conservar las mediciones')
    rows=[]; thumbs=[]
    for i,im in muestras(args.entrada,args.hz):
        if im is None: raise ValueError(i)
        h,w=im.shape[:2]
        crop=im[int(y*h):int(v*h),int(x*w):int(u*w)]
        if not crop.size: ap.error('La zona es menor de un píxel. Amplía el recorte.')
        row=medir(crop)
        rows.append(dict(f=i,**row))
        if args.hoja:
            thumb=cv.resize(im,(144,256),interpolation=cv.INTER_AREA)
            if args.zona!=[0,0,1,1]:
                cv.rectangle(thumb,(int(144*x),int(256*y)),(int(144*u)-1,int(256*v)-1),(27,230,255),2)
            thumbs.append(thumb)
    if not rows: ap.error('No se encontraron muestras')
    med={k:round(float(np.median([a[k] for a in rows])),2) for k in rows[0] if k!='f'}
    alerts=alertas(rows) if args.dia else {}
    obj=dict(archivo=args.entrada.name,zona=args.zona,n=len(rows),mediana=med,revisar=alerts,muestras=rows)
    args.out.mkdir(parents=True)
    (args.out/'fotografia.json').write_text(json.dumps(obj,indent=2),encoding='utf8')
    print(obj['archivo'],len(rows),med,{k:len(v) for k,v in alerts.items()},flush=True)
    if thumbs:
        ids=np.linspace(0,len(rows)-1,min(len(rows),args.hoja)).round().astype(int)
        cols=min(6,len(ids))
        sheet=Image.new('RGB',(144*cols,282*math.ceil(len(ids)/cols)),'#101724')
        d=ImageDraw.Draw(sheet)
        for n,j in enumerate(ids):
            x=n%cols*144;y=n//cols*282
            sheet.paste(Image.fromarray(thumbs[j][:,:,::-1]),(x,y))
            a=rows[j]
            d.text((x+4,y+260),f"F{a['f']}  Y {a['Y']:.0f}  P95 {a['Y95']:.0f}",fill='#ffdf94')
        sheet.save(args.out/'hoja.jpg',quality=94)
if __name__=='__main__': main()
