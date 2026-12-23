"""Ensayo en directorio temporal. Usa archivos ficticios para los errores de aprobación."""
import sys,subprocess as sp,json,copy,tempfile,wave,unittest
from pathlib import Path
D=Path(__file__).resolve().parent;S=D.parents[1]/'.agents/skills'
v=S/'lo-direccion';s=S/'lo-shorts'
sys.path[:0]=[str(v/'scripts'),str(s/'scripts')]
import plan,voz_v2
from escucha import medir_marcas
from lectura import analizar,guardar
class Pruebas(unittest.TestCase):
 def setUp(self):
  self.c=plan.leer(s/'assets/v2/elenco.json');self.p=plan.leer(v/'assets/ensayo.json')
  td=tempfile.TemporaryDirectory();self.addCleanup(td.cleanup);self.d=Path(td.name)
 def comp(self,**kw):return plan.comprobar(self.p,self.c,**kw)
 def cli(self,name):
  p=self.d/(name+'.json');p.write_text(json.dumps(self.p),'utf8')
  dest=self.d/name
  sp.run([sys.executable,'-B',v/'scripts/plan.py',p,s/'assets/v2/elenco.json','--out',dest],check=True,capture_output=True)
  return dest
 def test_aprobacion(self):
  self.p['modo']='aprobado'; txt=self.d/'texto.txt';txt.write_text('ensayo','utf8')
  sha=plan.huella(txt)
  with self.assertRaises(ValueError): self.comp()
  self.assertEqual(self.comp(guion=txt,sello=sha)['guion_sha256'],sha)
  txt.write_text('cambio de prueba','utf8')
  with self.assertRaises(ValueError): self.comp(guion=txt,sello=sha)
 def test_cortes(self):
  r=self.comp();self.assertEqual(r['tramos'][0]['hasta'],23)
  self.assertEqual(r['relevos'][0]['ms'],200)
  self.p['planos'][1]['desde']=25
  with self.assertRaises(ValueError):self.comp()
 def test_actor(self):
  self.p['turnos'][0]['id']='fantasma'
  with self.assertRaises(ValueError):self.comp()
 def test_cruce(self):
  self.p['turnos'][1]['desde']=40
  with self.assertRaises(ValueError):self.comp()
  self.p['turnos'][1]['interrupcion']='Empieza antes del cierre'
  self.assertEqual(self.comp()['relevos'][0]['diferencia_f'],-5)
  dest=self.cli('cruce')
  self.assertFalse((dest/'turnos.json').exists())
  for k in ['alumno','profe']:self.assertEqual(voz_v2.leer(dest/('turnos-'+k+'.json'),'turnos')[0]['speaker'],k)
 def test_fonemas(self):
  d=self.cli('normal');t=voz_v2.leer(d/'turnos.json','turnos')
  w=[dict(s=.15,e=.65,w='voz'),dict(s=1.9,e=2.2,w='luz')]
  for i,k in enumerate(['alumno','profe']):self.assertEqual(voz_v2.asignar(w,t,k)[0]['w'],w[i]['w'])
  with self.assertRaises(sp.CalledProcessError):self.cli('normal')
 def test_musica(self):
  self.p['musica'][0]['ultimo_dato']=14
  self.p['sonidos'][0]['ataque']=46
  avisos=self.comp()['avisos'];self.assertEqual(len(avisos),2)
 def test_pista(self):
  (self.d/'alumno.json').write_text(json.dumps(dict(actor='profe',fps=30,frames=[{}]*99)),'utf8')
  with self.assertRaises(ValueError):self.comp(voces=self.d)
 def test_audio_y_mezcla(self):
  file=self.d/'p.wav'
  with wave.open(str(file),'wb')as w:
   w.setparams((1,2,48000,0,'NONE','not compressed'));w.writeframes(bytes(43*3200)+b'\x00\x30'*1600+bytes(55*3200))
  m=medir_marcas(self.comp(mezcla=file),file)
  self.assertEqual(m['acentos'][0]['mayor_subida_f'],43)
  self.p['total']=105
  with self.assertRaises(ValueError):medir_marcas(self.p,file)
 def test_voz_de_extra(self):
  self.c['actores'][0]['voz']=None
  with self.assertRaises(ValueError):self.comp()
 def test_lectura(self):
  base=plan.leer(D/'no-le-escribas-lectura.json')
  d=analizar(base)
  self.assertEqual((d['palabras'],d['turnos'],d['ppm_global']),(161,13,193.2))
  self.assertEqual([b['ppm'] for b in d['bloques'] if b['desde'] in [20,26,41]],[320,205.26,288])
  base['bloques'][0]['reserva']=2
  with self.assertRaises(ValueError):analizar(base)
 def test_lectura_privada(self):
  base={'titulo':'Prueba </script>','duracion':5,'bloques':[{'desde':0,'fin':5,'nombre':'entrada','turnos':[{'id':'A','texto':'¿Borrador único?'},{'id':'B','n':8}]}]}
  x=analizar(base);self.assertEqual(x['bloques'][0]['ppm'],120)
  guardar(x,self.d/'salida')
  for ruta in (self.d/'salida').iterdir():
   self.assertNotIn('Borrador',ruta.read_text('utf8'))
  self.assertNotIn('Prueba </script>',(self.d/'salida/Mesa.html').read_text('utf8'))
if __name__=='__main__':unittest.main(verbosity=2)
