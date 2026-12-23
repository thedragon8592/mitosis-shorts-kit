"""Pintor de tarjetas del reparto v2. Unidades de toonparts (R, Y hacia abajo).
Adapta las siluetas kid/dress/suit y los peinados de Animated charparts.ts al
pincel Pen de Rick y conserva sus pivotes. El rostro móvil se genera aparte.
"""
from math import sin, cos, pi
from pathlib import Path
import numpy as np
from PIL import Image, ImageChops

R = 240
INK = '#2f2228'


def _canvas(p, w, h):
    # Mismo pincel y supermuestreo de vec.Canvas, limitando la composición
    # de cada costura al área que toca en vez de reservar un lienzo por botón.
    vec = p['vec']

    class Capa(vec.Canvas):
        def paint(self, m, color, clip=None, opacity=1.):
            if not getattr(self, 'on', True):
                return
            bbox = m.getbbox()
            if not bbox:
                return
            mask = m.crop(bbox)
            if clip is not None:
                mask = ImageChops.darker(mask, clip.crop(bbox))
            if opacity < 1:
                mask = mask.point(lambda n: int(n * opacity))
            if isinstance(color, np.ndarray):
                x, y, u, v = bbox
                src = Image.fromarray(color[y:v, x:u])
            else:
                if isinstance(color, str) and color == vec.INK:
                    color = INK
                src = Image.new('RGBA', mask.size, vec.rgba(color))
            src.putalpha(ImageChops.multiply(mask, src.getchannel('A')))
            self.im.alpha_composite(src, bbox[:2])

    return Capa(w*R, h*R)


def _cara(p, style, spec, atras=False):
    cv = _canvas(p, p['HEAD_C'], p['HEAD_C'])
    pen = p['head_pen'](cv, style, R, cv.w/2, cv.h/2)
    h, c, a = spec['peinado'], spec['cabello'], spec['acento']
    mix = p['vec'].mix
    sombra, brillo = mix(c, INK, .45), mix(c, '#ffce94', .27)
    if atras:
        if h == 'coleta':
            pen.shape([(-.72,-.83),(-1.16,-.99),(-1.4,-.72),(-1.39,-.06),
                       (-1.56,.46),(-1.22,.41),(-.98,.05),(-.87,-.45)], c)
            pen.line([(-1.12,-.81),(-1.27,-.60),(-1.28,-.23)], .052, brillo)
            pen.ell(-.94,-.72,.15,.22,a,lw=.036,rot=-.45)
        elif h == 'mono':
            pen.ell(.45,-1.11,.44,.39,c)
            pen.line([(.21,-1.18),(.41,-1.35),(.72,-1.24)],.047,brillo)
            pen.line([(.1,-1.11),(.41,-1.04),(.8,-.87)],.09,a)
        if h in ('bob','largo'):
            y = .89 if h == 'bob' else 1.54
            pen.shape([(-1.1,-.11),(-.85,-.87),(-.17,-1.13),(.75,-1.00),
                       (1.10,-.45),(1.14,.29),(1.23,y-.13),(.87,y),(.62,y-.11),
                       (.16,y+.02),(-.44,y-.08),(-.98,y),(-1.21,y-.17)], sombra)
            for s in [-1,1]:
                pen.line([(s*.97,-.21),(s*1.02,.31),(s*1.08,y-.17)],.043,c)
        return cv.out()

    p['head_shape'](pen, ry=.99 if spec['tipo']=='escolar' else 1.035)
    # Mechones por encima de la silueta, con la frente libre para las cejas.
    if h == 'juvenil' and not style.get('hat'):
        pelo = [(-.99,-.12),(-1.07,-.64),(-.84,-.94),(-.96,-1.17),
                (-.48,-1.09),(-.21,-1.29),(.06,-1.12),(.68,-1.19),
                (.59,-1.02),(1.01,-.74),(.95,-.13),(.75,-.59),
                (.39,-.51),(.26,-.74),(-.11,-.53),(-.32,-.70),(-.77,-.53)]
    elif h in ('bob','largo','mono','coleta'):
        pelo = [(-.97,.20),(-1.075,-.40),(-.79,-.95),(-.29,-1.14),
                (.23,-1.13),(.75,-1.02),(1.08,-.55),(.99,.23),(.86,-.22),
                (.67,-.49),(.26,-.78),(-.21,-.59),(-.74,-.46)]
    else:
        pelo = [(-.99,-.08),(-1,-.54),(-.71,-.93),(-.37,-1.06),
                (.36,-1.10),(.88,-.77),(1,-.24),(.95,-.05),(.78,-.54),
                (.32,-.60),(-.32,-.75),(-.79,-.56)]
    m = pen.shape(pelo, c, lw=.048, n=12)
    pen.line([(-.89,-.56),(-.55,-.88),(-.04,-1.0)],.071,brillo,clip=m)
    pen.line([(-.64,-.55),(-.32,-.77),(-.11,-.83)],.022,sombra,clip=m)
    pen.line([(.21,-.99),(.66,-.85),(.88,-.56)],.042,brillo,clip=m)
    if h in ('bob','largo'):
        for s in (-1,1):
            pen.ell(.969*s,.36,.065,.08,a,lw=.022)
            pen.eblob(.969*s-.016,.34,.019,.023,'#fff2b9')
    if 'auricular' in spec['accesorios']:
        pen.line([(.98,.24),(1.09,.59),(.82,.85),(.47,1.03)], .041, INK)
        pen.ell(.98,.24,.09,.15,'#374658',lw=.034)
        pen.line([(.97,.17),(.97,.29)],.032,'#82dadf')
    return cv.out()


def _ropa(p, style, spec):
    g = p['geom'](style)
    x, y, w, h = g['bx'], g['y0'], g['bw'], g['bh']
    cv = _canvas(p, p['BODY_W'], p['BODY_H'])
    pen = p['Pen'](cv, cv.w/2, p['BODY_OY']*R, R)
    c, b, a = spec['principal'], spec['secundario'], spec['acento']
    acc, ropa = spec['accesorios'], spec['ropa']
    mix = p['vec'].mix
    dark, light = mix(c, '#1d1935', .35), mix(c, '#fff2db', .36)
    # Las coordenadas normalizadas siguen la talla y el centro del vestuario.
    def pts(*vs):
        return [(x+i*w, y+j*h) for i,j in vs]
    if 'mochila' in acc:
        pen.shape(pts((-1,.2),(-1.38,.29),(-1.47,.72),(-1.24,.88),(-.65,.84),(-.66,.31)),a,lw=.05)
        pen.line(pts((-1.43,.52),(-1.32,.47),(-1.01,.49)),.04,INK)
        pen.line(pts((-1.32,.5),(-1.34,.59)),.036,'#ffefd4')
    vestido = ropa=='vestido'
    if vestido or spec['tipo']=='escolar':
        # sackFor de Animated: evasé con base abierta o cápsula escolar compacta.
        borde = ([(0,-.01),(.71,.05),(.83,.45),(1.19,.96),(.97,1.0),(0,1.03),
                  (-1.16,.97),(-.9,.55),(-.7,.07)] if vestido else
                 [(0,-.01),(.78,.06),(1.03,.36),(1.02,.75),(.70,.98),(0,1.02),
                  (-.75,.965),(-1.04,.72),(-1.04,.35),(-.83,.08)])
        sil = pts(*borde)
        pen.blob([(i-.072,j+.037) for i,j in sil],INK)
        m = pen.shape(sil,pen.grad(mix(c,'#ffffff',.085),mix(c,INK,.16),(x-w,y),(x+w,y+h)),lw=.052)
        pen.body_outline = p['vec'].smooth(pen.P(sil),closed=True,n=24)
    else:
        m = p['cast'].underrobe(pen,g['x0'],g['x1'],y,g['y1'],col=c,back=(-.075,.036,1.02))
    def linea(col,lw,*vs):
        pen.line(pts(*vs),lw,col,clip=m)
    def pieza(col,*vs):
        pen.poly(pts(*vs),col,lw=.024,clip=m)
    def boton(u,v,r=.033,col=None):
        pen.ell(x+w*u,y+h*v,r,r,col or a,lw=.012,clip=m)
    if ropa in ('polera','casaca','casual'):
        linea(b,.116,(-.69,.09),(0,.235),(.69,.09))
        linea(a,.026,(-.73,.14),(0,.278),(.73,.14))
        linea(dark,.145,(-1.15,.86),(.03,.895),(1.14,.86))
        linea(light,.022,(-1.1,.835),(0,.855),(1.1,.835))
        if ropa=='casaca':
            linea(INK,.052,(0,.24),(.01,.89))
            linea(b,.02,(0,.24),(.01,.89))
            pieza(a,(-.058,.26),(.058,.26),(.07,.36),(-.04,.36))
        elif ropa=='polera':
            pieza(a,(-.03,.34),(.29,.34),(.065,.50),(.24,.50),(-.24,.73),(-.06,.54),(-.28,.54))
        else:
            pieza(b,(-.55,.13),(-.09,.22),(-.35,.34),(-.67,.2))
            pieza(b,(.55,.13),(.09,.22),(.35,.34),(.67,.2))
            for v in [.30,.38]:
                boton(0,v)
    elif ropa in ('bata','cardigan','traje','uniforme'):
        end=.48 if ropa=='cardigan' else .62
        pieza(b,(-.66,.03),(.66,.03),(0,end))
        for s in [-1,1]:
            if ropa=='cardigan':
                linea(light,.049,(s*.55,.12),(s*.13,.40),(0,end))
            else:
                pieza(light,(s*.47,.05),(s*.77,.23),(s*.47,.26),(s*.61,.32),(0,end))
                linea(dark,.018,(s*.42,.14),(s*.27,.35),(0,end))
        if 'corbata' in acc:
            pieza(a,(-.17,.14),(.17,.14),(.07,.25),(.15,.43),(0,.55),(-.15,.43),(-.07,.25))
            linea('#fff2bc',.022,(-.1,.36),(.10,.32))
        linea(dark,.026,(0,end),(-.03,.95))
        for v in [end+.03,end+.14,end+.25]:
            boton(.065,v,.031,b)
        if ropa=='bata':
            for s in [-1,1]:
                pieza(light,(s*.34,.72),(s*.82,.71),(s*.81,.855),(s*.52,.88),(s*.34,.85))
    elif ropa in ('blusa','vestido'):
        linea(b,.094,(-.8,.13),(0,.24),(.8,.13))
        if vestido:
            linea(b,.119,(-1.18,.54),(0,.57),(1.18,.54))
            for row in [.68,.8,.92]:
                for col in [-.75,-.25,.25,.75]:
                    pen.eblob(x+col*w,y+row*h,.027,.027,b,clip=m)
        else:
            for v in [.45,.56,.67]:
                boton(0,v,.026,b)
            linea(b,.24,(-1.07,.90),(0,.91),(1.06,.90))
    elif ropa in ('policia','fbi'):
        pieza(b,(-.62,.03),(.62,.03),(.32,.26),(-.32,.26))
        linea(b,.078,(0,.27),(0,.85))
        linea(INK,.14,(-1.1,.81),(0,.84),(1.1,.81))
        pieza(a,(-.16,.807),(.16,.807),(.16,.865),(-.16,.865))
        for s in [-1,1]:
            pieza(b,(s*.46,.14),(s*1,.12),(s*1,.22),(s*.42,.21))
            boton(.55*s,.18,.025)
            for v in [.61,.69]:
                linea(b,.04,(s*.20,v),(s*.77,v-.012))
    if 'mochila' in acc:
        for s in [-1,1]:
            correa=((.8*s,.06),(.66*s,.39),(.88*s,.8))
            linea(INK,.115,*correa)
            linea(a,.081,*correa)
            linea(b,.034,(.61*s,.56),(.84*s,.55))
    if 'collar' in acc:
        linea(a,.031,(-.62,.13),(-.25,.29),(0,.32),(.25,.29),(.62,.13))
        boton(0,.35,.058)
    if 'bolsillo' in acc or 'boligrafos' in acc:
        if 'boligrafos' in acc:
            for u,v,col in [(.61,.30,a),(.73,.32,b)]:
                linea(col,.045,(u,v),(u-.035,.47))
        pieza(light,(.28,.4),(.81,.39),(.78,.55),(.53,.585),(.28,.55))
        linea(dark,.018,(.28,.432),(.54,.435),(.80,.424))
    if 'credencial' in acc:
        pieza(a,(-.87,.36),(-.32,.37),(-.33,.58),(-.88,.57))
        pieza('#fff9ed',(-.85,.41),(-.34,.42),(-.35,.56),(-.86,.55))
        boton(-.73,.48,.047,b)
        for v in [.46,.50]:
            linea(b,.022,(-.59,v),(-.41,v))
    if {'placa','insignia'}.intersection(acc):
        pieza(a,(-.84,.33),(-.62,.292),(-.40,.33),(-.455,.465),(-.62,.523),(-.79,.46))
        boton(-.62,.39,.054,b)
    # La luz de la izquierda da volumen incluso antes del sombreado Three.
    pen.eblob(x+.89*w,y+.63*h,.24*w,.60*h,'#301e49',clip=m,opacity=.21,blur=.062)
    pen.eblob(x-.77*w,y+.57*h,.14*w,.52*h,'#fff6e7',clip=m,opacity=.20,blur=.055)
    p['cast'].reink(pen,.05)
    return cv.out()


def _gorra(p,style,spec):
    cv = _canvas(p, p['HAT_W'], p['HAT_H'])
    hp = p['head_pen'](cv,style,R,cv.w/2,p['HAT_CY']*R)
    p['cast'].hat(hp,dict(style,hat='cap',hat_col=spec['principal']))
    if spec['ropa']=='fbi':
        # Monograma vectorial, independiente de las fuentes del equipo.
        for x in [-.45,-.22,.035]:
            hp.line([(x,-1.147),(x,-.875)],.055,spec['acento'])
        for y in [-1.132,-1.01]:
            hp.line([(-.45,y),(-.31,y)],.046,spec['acento'])
        for y in [-1.13,-1.01]:
            hp.line([(-.22,y),(-.104,y),(-.086,y+.056),(-.132,y+.11),(-.22,y+.11)],.04,spec['acento'])
    if spec['ropa']=='policia':
        hp.poly([(-.35,-1.12),(-.16,-1.18),(.03,-1.12),(0,-.96),(-.16,-.84),(-.32,-.96)],spec['acento'],lw=.03)
        hp.ell(-.16,-1.025,.06,.06,spec['secundario'],lw=.018)
    return cv.out()


def pintar(p, paint, style, perfil, dst):
    """Devuelve las piezas para cards.js, sin rostro estático ni datos de voz."""
    dst = Path(dst)
    dst.mkdir(parents=True,exist_ok=True)
    piezas = []
    def guardar(nombre, imagen):
        salida = paint(imagen,371,1.22)
        if not ImageChops.difference(salida.getchannel('A'),imagen.getchannel('A')).getbbox() is None:
            raise ValueError('El pincel alteró la silueta de ' + nombre)
        salida.save(dst/(nombre+'.png'))
        piezas.append(nombre)
    guardar('head',_cara(p,style,perfil))
    guardar('body',_ropa(p,style,perfil))
    if perfil['peinado'] in ('coleta','mono','bob','largo'):
        guardar('backhair',_cara(p,style,perfil,True))
    if style.get('hat') or 'gorra' in perfil['accesorios']:
        guardar('hat',_gorra(p,style,perfil))
    return piezas
