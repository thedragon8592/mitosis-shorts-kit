// El cristal se proyecta en coordenadas de aula. Al cambiar el encuadre, la franja sigue en el mismo lugar.
export function ventana(mat,sector){
 const old=mat.onBeforeCompile,cache=mat.customProgramCacheKey()
 const piel=sector==='cutis',tela=sector==='torso'
 mat.onBeforeCompile=(sh,renderer)=>{
  old.call(mat,sh,renderer)
  sh.vertexShader='varying vec3 enClase;varying vec2 texLocal;\n'+sh.vertexShader.replace('#include <project_vertex>', '#include <project_vertex>\nenClase=(modelMatrix*vec4(transformed,1.)).xyz;texLocal=uv;')
  let sol=`
   vec2 p=texLocal-vec2(.50);
   float banda=enClase.y+.42*enClase.x+.13*enClase.z;
   float clave=smoothstep(.79,1.18,banda)*(1.-smoothstep(1.34,1.59,banda));
   float ventanaIzq=1.-smoothstep(-.21,.16,enClase.x+.19*enClase.z);
   float luzSol=clave*(.19+.81*ventanaIzq);
   vec3 reboteAula=mix(vec3(.80,.81,.91),vec3(1.34,1.15,1.01),luzSol);
   outgoingLight*=reboteAula;
  `
  if(piel)sol+=`
    float curva=smoothstep(.06,.284,length(p*vec2(1.06,.9)));
    float barbilla=smoothstep(.10,.24,-p.y);
    float fleco=smoothstep(.084,.206,p.y+.017*cos(35.*p.x));
    float sombra=(.28*curva+.18*barbilla+.24*fleco)*smoothstep(-.23,.14,p.x-.2*p.y);
    outgoingLight*=vec3(1.,.977,.912)*(1.-sombra*vec3(.96,1.,.64));
    float brillo=smoothstep(.18,.262,-p.x+.18*p.y)*(1.-smoothstep(.265,.285,length(p)));
    outgoingLight+=vec3(.285,.14,.062)*brillo*smoothstep(.12,.54,outgoingLight.r);
  `
  if(tela)sol+=`
    float cuello=smoothstep(.169,.392,p.y);
    outgoingLight*=mix(vec3(1.),vec3(.58,.66,.69),cuello);
    outgoingLight*=.986+.014*sin(1190.*p.x+2.*sin(60.*p.y));
  `
  sh.fragmentShader='varying vec3 enClase;varying vec2 texLocal;\n'+sh.fragmentShader.replace('#include <opaque_fragment>',sol+'\n#include <opaque_fragment>')
 }
 mat.customProgramCacheKey=()=>cache+'-luzAula-'+sector
 mat.needsUpdate=true
}
