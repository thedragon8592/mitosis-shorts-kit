"""Control reproducible de los archivos distribuidos de Mitosis. No cambia los episodios."""
from pathlib import Path
import json
import subprocess as sp
import sys
import tempfile

ROOT = Path(__file__).resolve().parent
AULA = ROOT / 'produccion_mitosis/la_risa/v01'
SCRIPTS = ROOT / '.agents/skills/lo-shorts/scripts'
ELENCO = ROOT / 'laboratorio_comedia/Mitosis_Elenco'
ESTUDIO = ROOT / 'laboratorio_comedia/direccion_24'


def exigir(ok, mensaje):
    if not ok:
        raise SystemExit(mensaje)


def leer(p):
    return json.loads(p.read_text(encoding='utf-8-sig'))


def ejecutar(p, *args):
    sp.run([sys.executable, '-B', str(p), *args], check=True, cwd=ROOT)


def verificar():
    perfiles = leer(ELENCO / 'identidades.json')
    fichas = leer(ELENCO / 'reparto-base.json')['actores']
    exigir(len(fichas) == 12 and {a['id'] for a in fichas} | {'zorro'} == set(perfiles), 'Revisar elenco y mascota')
    exigir(str(perfiles['juanito']['edad']) == '9', 'Revisar edad de Juanito')
    exigir((ELENCO / 'retratos/zorro0.webp').is_file(), 'Falta el dibujo de El Zorro')
    exigir(len(list((ESTUDIO / 'investigaciones').glob('0[123]-*.md'))) == 3, 'Revisar investigaciones')
    casos = list(ESTUDIO.glob('[0-9][0-9]/res.json'))
    exigir(len(casos) == 24 and leer(ESTUDIO / 'resumen.json')['cuadros'] == 20233, 'Revisar mediciones')
    for f in casos:
        exigir(f.with_name('cuadros.csv').is_file(), f'Falta tabla de {f.parent.name}')
    mp4 = ROOT / 'videos_finales/35_la_risa/Que-nadie-se-ria.mp4'
    media = json.loads(sp.check_output(['ffprobe','-v','error','-show_streams','-of','json',str(mp4)]))['streams']
    video = next(x for x in media if x['codec_type'] == 'video')
    exigir((video['width'],video['height'],video['r_frame_rate'],int(video['nb_frames'])) == (1080,1920,'30/1',156), 'Revisar formato del aula')
    exigir(any(x['codec_type']=='audio' for x in media), 'Falta la mezcla de la toma')
    ejecutar(ESTUDIO / 'pruebas.py')
    ejecutar(SCRIPTS / 'verificar_v2.py','--episodio',AULA / 'ep')
    with tempfile.TemporaryDirectory() as td:
        salida = Path(td) / 'escena'
        ejecutar(SCRIPTS / 'vivo.py','--entrada',AULA / 'ep/escena.js','--total','156','--audio',AULA / 'mezcla.wav','--ancho','360','--out',salida,'--portatil')
        exigir((salida / 'visor-vivo.html').stat().st_size > 100000, 'Revisar visor')
    print('MITOSIS_OK | 12 actores + El Zorro | 3 informes | 24 casos | 156 cuadros en la referencia')


if __name__ == '__main__':
    verificar()
