"""Genera un Visor Estudio en Vivo sin exportar video (visor-vivo.html).

Compila la escena Three.js con esbuild (compilar.cjs) y construye un reproductor
HTML local que apunta a 30 fps con audio WAV sincronizado,
subtítulos #1a1822, barra cuadro a cuadro, inspección L.wet y captura PNG instantánea.

Uso:
  python -B scripts/vivo.py --entrada escena.js --out carpeta_preview --total 180 --audio voz.wav --captions captions.json
"""
from __future__ import annotations

import argparse
import base64
import json
import shutil
import subprocess
import sys
import time
from pathlib import Path

from integrar import HOME, default_project, integrity

HTML_TEMPLATE = r"""<!DOCTYPE html>
<html lang="es">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width,initial-scale=1" />
<title>lo-shorts v2 · Visor Estudio en Vivo (Sin Render)</title>
<style>
  :root {
    --bg: #0c0f17; --panel: #151926; --border: #252c40;
    --text: #f3f5fa; --muted: #98a2bd; --accent: #ff7a2f; --ok: #38c976;
  }
  * { box-sizing: border-box; margin: 0; padding: 0; font-family: "Segoe UI", system-ui, sans-serif; }
  body { background: var(--bg); color: var(--text); height: 100vh; display: flex; flex-direction: column; overflow: hidden; }
  header {
    height: 46px; padding: 0 16px; border-bottom: 1px solid var(--border); background: var(--panel);
    display: flex; align-items: center; justify-content: space-between; gap: 12px; font-size: 13px;
  }
  .brand { font-weight: 800; letter-spacing: .3px; display: flex; align-items: center; gap: 8px; }
  .pill { background: #232a3e; color: #dbe3f8; padding: 3px 9px; border-radius: 999px; font-size: 11px; font-weight: 700; }
  .pill.live { background: rgba(56,201,118,.18); color: #6ef0a4; border: 1px solid rgba(56,201,118,.35); }
  main { flex: 1; display: flex; min-height: 0; }
  .stage-wrap {
    flex: 1; display: flex; align-items: center; justify-content: center; position: relative;
    background: radial-gradient(circle at 50% 40%, #192033 0%, #0b0d14 75%); padding: 14px; min-width: 0;
  }
  .viewport {
    position: relative; height: 100%; max-height: calc(100vh - 156px); aspect-ratio: 9 / 16;
    border-radius: 14px; overflow: hidden; box-shadow: 0 20px 60px rgba(0,0,0,.65);
    border: 1px solid #2b334b; background: #000;
  }
  #stageCanvas, #overlayCanvas {
    position: absolute; inset: 0; width: 100%; height: 100%; display: block;
  }
  #overlayCanvas { pointer-events: none; }
  .loading {
    position: absolute; inset: 0; display: flex; flex-direction: column; align-items: center; justify-content: center;
    background: rgba(12,15,23,.9); z-index: 10; gap: 10px; font-weight: 700; font-size: 14px;
  }
  aside {
    width: 280px; border-left: 1px solid var(--border); background: var(--panel);
    padding: 14px; display: flex; flex-direction: column; gap: 14px; overflow-y: auto; font-size: 12px;
  }
  .card { background: #101420; border: 1px solid var(--border); border-radius: 10px; padding: 10px 12px; }
  .card h3 { font-size: 11px; text-transform: uppercase; letter-spacing: .7px; color: var(--muted); margin-bottom: 8px; }
  .row { display: flex; gap: 6px; flex-wrap: wrap; }
  button, select {
    background: #1f263a; color: var(--text); border: 1px solid #303a56; border-radius: 7px;
    padding: 6px 10px; font-size: 12px; font-weight: 600; cursor: pointer;
  }
  button:hover { background: #2a334e; }
  button.primary { background: var(--accent); border-color: var(--accent); color: #111; }
  button.primary:hover { filter: brightness(1.08); }
  button.active { background: #2f5597; border-color: #5b8ef0; }
  .stat-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 6px; }
  .stat { background: #151b2b; border-radius: 7px; padding: 6px 8px; }
  .stat span { display: block; font-size: 10px; color: var(--muted); }
  .stat strong { font-size: 13px; font-variant-numeric: tabular-nums; }
  footer {
    height: 92px; border-top: 1px solid var(--border); background: var(--panel);
    padding: 10px 16px; display: flex; flex-direction: column; justify-content: center; gap: 8px;
  }
  .transport { display: flex; align-items: center; gap: 8px; }
  .scrubber { flex: 1; accent-color: var(--accent); cursor: pointer; }
  .timecode { font-variant-numeric: tabular-nums; font-size: 12px; color: #dbe3f8; min-width: 155px; text-align: right; }
  .hint { color: var(--muted); font-size: 11px; display: flex; justify-content: space-between; }
  /* Ocultar el canvas crudo que crea Three.js en body; pintamos todo sobre #stageCanvas. */
  body > canvas { display: none !important; }
  #casting label {display:grid;gap:5px;color:#b3c3db;font-size:12px;margin:9px 0}
  #casting select {width:100%;background:#202a3d;color:#f7f7fb;border:1px solid #39475c;border-radius:7px;padding:6px}
  #casting p {color:#9bc5bd;margin-top:10px;line-height:1.5}
  #casting button {margin-top:6px}
  @media(max-width:690px){
    body {height:auto;min-height:100vh;overflow-y:auto}
    header, footer {flex-wrap:wrap;height:auto;padding:10px}
    main {flex-direction:column}
    aside {width:100%;overflow:visible}
    .viewport {height:min(60vh,150vw)}
    .transport {flex-wrap:wrap}
  }
</style>
</head>
<body>
<header>
  <div class="brand">
    <span>lo-shorts v2 · Estudio en Vivo</span>
    <span class="pill live">Vista local · 30 fps objetivo</span>
    <span class="pill" id="resBadge">540×960</span>
  </div>
  <div class="row">
    <button onclick="cambiarRes(360)">360p</button>
    <button onclick="cambiarRes(540)">540p</button>
    <button onclick="cambiarRes(720)">720p</button>
    <button onclick="cambiarRes(1080)">1080p HD</button>
  </div>
</header>

<main>
  <div class="stage-wrap">
    <div class="viewport">
      <div class="loading" id="loading">Cargando escena 3D y tarjetas...</div>
      <canvas id="stageCanvas"></canvas>
      <canvas id="overlayCanvas"></canvas>
    </div>
  </div>
  <aside>
    <div id="casting" class="card" hidden><h3>Reparto y fotografía</h3></div>
    <div class="card">
      <h3>Telemetría</h3>
      <div class="stat-grid">
        <div class="stat"><span>Fotograma</span><strong id="stFrame">0 / 0</strong></div>
        <div class="stat"><span>Tiempo</span><strong id="stTime">0.00 s</strong></div>
        <div class="stat"><span>Velocidad real</span><strong id="stFps">-- fps</strong></div>
        <div class="stat"><span>Audio</span><strong id="stAudio">Sin pista</strong></div>
      </div>
    </div>
    <div class="card">
      <h3>Inspección Visual</h3>
      <div class="row" style="margin-bottom:8px">
        <button id="btnSafe" onclick="toggleSafe()">Zona Segura</button>
        <button id="btnSubs" class="active" onclick="toggleSubs()">Subtítulos</button>
      </div>
      <div class="row">
        <button id="wet0" class="active" onclick="setWet(0)">L.wet Normal</button>
        <button id="wet1" onclick="setWet(1)">Piso Seco</button>
        <button id="wet2" onclick="setWet(2)">Solo Espejo</button>
      </div>
    </div>
    <div class="card">
      <h3>Acciones Rápidas</h3>
      <div class="row">
        <button onclick="guardarPng()">Guardar PNG Actual</button>
        <button id="btnLoop" class="active" onclick="toggleLoop()">Bucle: ON</button>
      </div>
      <div id="shotBtns" class="row" style="margin-top:8px"></div>
    </div>
    <div class="card">
      <h3>Atajos de Teclado</h3>
      <div style="color:var(--muted);line-height:1.6">
        <b>Espacio</b>: Reproducir / Pausar<br/>
        <b>← / →</b>: Retroceder / Avanzar 1 cuadro<br/>
        <b>Shift + ← / →</b>: Saltar 10 cuadros<br/>
        <b>S</b>: Guardar PNG del cuadro actual
      </div>
    </div>
  </aside>
</main>

<footer>
  <div class="transport">
    <button class="primary" id="btnPlay" onclick="togglePlay()">▶ Play</button>
    <button onclick="step(-1)">-1f</button>
    <button onclick="step(1)">+1f</button>
    <select id="selSpeed" onchange="setSpeed(this.value)">
      <option value="0.25">0.25×</option>
      <option value="0.5">0.5×</option>
      <option value="1" selected>1.0×</option>
    </select>
    <input class="scrubber" id="scrub" type="range" min="0" max="179" value="0" />
    <div class="timecode" id="tc">F000 · 0.00 s / 6.00 s</div>
  </div>
  <div class="hint">
    <span id="statusTxt">Compilado en tiempo real con esbuild + Sen makeLook + ActorVivo v2</span>
    <span id="capPreview"></span>
  </div>
</footer>

<script>
window.VIVO_CONFIG = __VIVO_CONFIG__;
(function () {
  const qs = new URLSearchParams(location.search);
  const wParam = parseInt(qs.get('w') || '', 10);
  window.W = [360, 540, 720, 1080].includes(wParam) ? wParam : (window.VIVO_CONFIG.ancho || 540);
})();
</script>
<script src="./visor.js"></script>
<script>
(function () {
  const CFG = window.VIVO_CONFIG;
  const TOTAL = CFG.total || 180;
  const FPS = CFG.fps || 30;
  const W = window.W;
  const H = Math.round(W * 16 / 9);

  const stage = document.getElementById('stageCanvas');
  const over = document.getElementById('overlayCanvas');
  stage.width = over.width = W;
  stage.height = over.height = H;
  const sg = stage.getContext('2d');
  const og = over.getContext('2d');

  document.getElementById('resBadge').textContent = `${W}×${H}`;
  const scrub = document.getElementById('scrub');
  scrub.max = Math.max(0, TOTAL - 1);

  let audio = null;
  if (CFG.audioSrc) {
    audio = new Audio(CFG.audioSrc);
    audio.preload = 'auto';
    document.getElementById('stAudio').textContent = 'WAV listo';
  }

  let curFrame = 0, playing = false, looping = true, showSafe = false, showSubs = true;
  let speed = 1.0, busy = false, lastTick = performance.now(), startWall = 0, startFrame = 0;
  let wetMode = 0, fpsSmooth = 30;

  // Botones de salto rápido (inicio, 25%, 50%, 75%, final o tomas declaradas).
  const shotBox = document.getElementById('shotBtns');
  const puntos = window.estudio ? [
    {label:'Reposo',f:0},{label:'Sonrisa',f:51},{label:'Risa',f:75},{label:'Sorpresa',f:93},{label:'Pánico',f:115}
  ] : CFG.tomas?.length ? CFG.tomas : [
    {label: 'Inicio', f: 0},
    {label: '25%', f: Math.floor(TOTAL * .25)},
    {label: '50%', f: Math.floor(TOTAL * .50)},
    {label: '75%', f: Math.floor(TOTAL * .75)},
    {label: 'Final', f: Math.max(0, TOTAL - 1)},
  ];
  for (const pt of puntos) {
    const b = document.createElement('button');
    b.textContent = pt.label;
    b.onclick = () => seek(pt.f);
    shotBox.appendChild(b);
  }

  function captionAt(t) {
    const caps = CFG.captions || [];
    for (const c of caps) {
      const a = Array.isArray(c) ? c[0] : (c.s ?? c.start ?? 0);
      const b = Array.isArray(c) ? c[1] : (c.e ?? c.end ?? 0);
      const txt = Array.isArray(c) ? c[2] : (c.text ?? c.w ?? c.word ?? '');
      if (t >= a && t < b) return txt;
    }
    return '';
  }

  function drawOverlay(f) {
    og.clearRect(0, 0, W, H);
    const t = f / FPS;
    const cap = captionAt(t);
    document.getElementById('capPreview').textContent = cap ? `Subtítulo: "${cap}"` : '';

    if (showSubs && cap && !CFG.escenaPintaSubtitulos) {
      const k = W / 1080;
      og.save();
      og.font = `900 ${Math.round(88 * k)}px "Arial Rounded MT Bold", "Nunito", "Arial Black", "Segoe UI Black", sans-serif`;
      og.textAlign = 'center';
      og.textBaseline = 'middle';
      const x = W * .5, y = H * .70;
      og.shadowColor = 'rgba(26,24,34,0.55)';
      og.shadowBlur = 16 * k;
      og.shadowOffsetY = 5 * k;
      og.lineWidth = Math.max(4, 15 * k);
      og.strokeStyle = '#1a1822';
      og.lineJoin = 'round';
      og.strokeText(cap, x, y);
      og.shadowColor = 'transparent';
      og.fillStyle = '#fffdf8';
      og.fillText(cap, x, y);
      og.restore();
    }

    if (showSafe) {
      og.save();
      og.strokeStyle = 'rgba(255,122,47,0.85)';
      og.lineWidth = Math.max(2, W / 270);
      og.setLineDash([8, 6]);
      // Zona limpia central y línea de subtítulo al 70%.
      og.strokeRect(W * .06, H * .10, W * .80, H * .72);
      og.strokeStyle = 'rgba(56,201,118,0.9)';
      og.beginPath(); og.moveTo(0, H * .70); og.lineTo(W, H * .70); og.stroke();
      // Columna de botones UI TikTok / Shorts a la derecha.
      og.fillStyle = 'rgba(255,80,80,0.16)';
      og.fillRect(W * .86, H * .45, W * .14, H * .42);
      og.restore();
    }
  }

  let pendiente=null;
  async function renderOne(f) {
    if (busy) { pendiente=f; return; }
    busy = true;
    const t0 = performance.now();
    try {
      curFrame = Math.max(0, Math.min(TOTAL - 1, f | 0));
      window.WET_SHOW = wetMode;
      if (typeof window.drawLive === 'function') {
        await window.drawLive(curFrame);
      } else if (typeof window.draw === 'function') {
        await window.draw(curFrame);
      }
      if (window.FRAME) {
        sg.clearRect(0, 0, W, H);
        sg.drawImage(window.FRAME, 0, 0, W, H);
      }
      drawOverlay(curFrame);
      scrub.value = curFrame;
      const sec = (curFrame / FPS).toFixed(2);
      const totSec = (TOTAL / FPS).toFixed(2);
      document.getElementById('tc').textContent = `F${String(curFrame).padStart(3, '0')} · ${sec} s / ${totSec} s`;
      document.getElementById('stFrame').textContent = `${curFrame} / ${TOTAL - 1}`;
      document.getElementById('stTime').textContent = `${sec} s`;
      const dt = Math.max(1, performance.now() - t0);
      const now = performance.now()
      if (playing) {
        fpsSmooth = fpsSmooth*.80 + Math.min(FPS,1000/Math.max(1,now-lastTick))*.20
        document.getElementById('stFps').textContent = `${fpsSmooth.toFixed(1)} fps`;
      } else document.getElementById('stFps').textContent = 'En pausa'
      lastTick=now
    } catch (err) {
      document.getElementById('statusTxt').textContent = 'Error: ' + err.message;
      playing = false;
      window.VIVO_ERROR = err.message;
      if(audio) audio.pause()
      console.error(err);
    } finally {
      busy = false;
      if(pendiente!==null) { const next=pendiente; pendiente=null; await renderOne(next) }
    }
  }

  async function loop(now) {
    if (!playing) return;
    let targetF;
    if (audio && !audio.paused && !audio.ended) {
      targetF = Math.floor(audio.currentTime * FPS);
    } else {
      const elapsed = (now - startWall) / 1000 * speed;
      targetF = startFrame + Math.floor(elapsed * FPS);
    }
    if (targetF >= TOTAL) {
      if (looping) {
        startWall = now; startFrame = 0; targetF = 0;
        if (audio) { audio.currentTime = 0; audio.play().catch(() => {}); }
      } else {
        playing = false;
        document.getElementById('btnPlay').textContent = '▶ Play';
        if (audio) audio.pause();
        return;
      }
    }
    if (targetF !== curFrame && !busy) {
      await renderOne(targetF);
    }
    if (playing) requestAnimationFrame(loop);
  }

  window.togglePlay = function () {
    playing = !playing;
    document.getElementById('btnPlay').textContent = playing ? '⏸ Pausa' : '▶ Play';
    if (playing) {
      if (curFrame >= TOTAL - 1) curFrame = 0;
      startWall = performance.now();
      startFrame = curFrame;
      if (audio) {
        audio.playbackRate = speed;
        audio.currentTime = curFrame / FPS;
        audio.play().catch(() => {});
      }
      requestAnimationFrame(loop);
    } else if (audio) {
      audio.pause();
    }
  };

  window.seek = function (f) {
    const nf = Math.max(0, Math.min(TOTAL - 1, f | 0));
    startWall = performance.now();
    startFrame = nf;
    if (audio) audio.currentTime = nf / FPS;
    renderOne(nf);
  };
  window.step = d => { if (playing) window.togglePlay(); window.seek(curFrame + d); };
  window.setSpeed = v => {
    speed = parseFloat(v) || 1;
    if (audio) audio.playbackRate = speed;
    startWall = performance.now(); startFrame = curFrame;
  };
  window.toggleLoop = () => {
    looping = !looping;
    const b = document.getElementById('btnLoop');
    b.textContent = 'Bucle: ' + (looping ? 'ON' : 'OFF');
    b.classList.toggle('active', looping);
  };
  window.toggleSafe = () => {
    showSafe = !showSafe;
    document.getElementById('btnSafe').classList.toggle('active', showSafe);
    drawOverlay(curFrame);
  };
  window.toggleSubs = () => {
    showSubs = !showSubs;
    document.getElementById('btnSubs').classList.toggle('active', showSubs);
    drawOverlay(curFrame);
  };
  window.setWet = m => {
    wetMode = m;
    for (let i = 0; i < 3; i++) document.getElementById('wet' + i).classList.toggle('active', i === m);
    renderOne(curFrame);
  };
  function urlActual() {
    const u = new URL(location.href);
    const o = window.estudio?.opciones
    if (o) {
      for (const k of ['izq','der','gesto']) u.searchParams.set(k,o[k])
      u.searchParams.set('vista',o.encuadre)
      u.searchParams.set('sombras',o.sombras?'1':'0')
    }
    u.searchParams.set('f',String(curFrame))
    return u
  }
  window.cambiarRes = w => {
    const u = urlActual()
    u.searchParams.set('w', String(w));
    location.href = u.toString();
  };
  window.guardarPng = () => {
    const tmp = document.createElement('canvas');
    tmp.width = W; tmp.height = H;
    const g = tmp.getContext('2d');
    g.drawImage(stage, 0, 0);
    g.drawImage(over, 0, 0);
    const a = document.createElement('a');
    a.download = `vivo_F${String(curFrame).padStart(3, '0')}_${W}p.png`;
    a.href = tmp.toDataURL('image/png');
    a.click();
  };

  scrub.addEventListener('input', () => window.seek(parseInt(scrub.value, 10)));
  window.addEventListener('keydown', e => {
    if (e.target.matches('input,select,textarea')) return;
    if (e.code === 'Space') { e.preventDefault(); window.togglePlay(); }
    else if (e.code === 'ArrowRight') { e.preventDefault(); window.step(e.shiftKey ? 10 : 1); }
    else if (e.code === 'ArrowLeft') { e.preventDefault(); window.step(e.shiftKey ? -10 : -1); }
    else if (e.key === 's' || e.key === 'S') window.guardarPng();
  });

  if (window.estudio) {
    const {opciones:o,ids,valores,lugar,actores}=window.estudio
    const box=document.getElementById('casting')
    box.hidden=false
    const info=document.createElement('p')
    const titulo=s=>({companera:'Compañera',papa:'Papá',policia:'Policía',fbi:'FBI',cientifica:'Científica',cientifico:'Científico'}[s] || s.charAt(0).toUpperCase()+s.slice(1).replaceAll('_',' '))
    function estado() {
      const a=actores[o.izq].ficha
      info.textContent=titulo(a.modelo)+' · '+a.ropa+' · '+a.peinado+' · escala '+a.escala
    }
    function selector(nombre,key,items,v){
      const label=document.createElement('label'),select=document.createElement('select')
      label.textContent=nombre
      select.id='lo-'+key
      for (const [id,text] of items) select.add(new Option(text,id))
      select.value=v
      label.append(select);box.append(label)
      select.addEventListener('change',()=>{
        if(key==='luz'){
          const u=urlActual()
          u.searchParams.set('luz',select.value)
          location.href=u.href;return
        }
        o[key]=select.value;estado();renderOne(curFrame)
      })
    }
    const actoresList=ids.map(id=>[id,titulo(id)])
    selector('Personaje principal','izq',actoresList,o.izq)
    selector('Comparar con','der',[['','Solo'],...actoresList],o.der)
    selector('Cámara','encuadre',[['cuerpo','Cuerpo entero'],['cara','Rostro del primero'],['viaje','Recorrido en pareja'],['carrera','Carrera con seguimiento']],o.encuadre)
    const es=['Neutro','Orgullo','Sonrisa','Risa','Picardía','Guiño','Sorpresa','Pánico','Tristeza','Enojo']
    selector('Expresión','gesto',[['auto','Secuencia de gestos'],...valores.map((k,i)=>[k,es[i]])],o.gesto)
    selector('Paleta','luz',[['dia','Interior de día'],['laboratorio','Laboratorio'],['exterior','Exterior soleado'],['noche','Noche de neón']],lugar)
    const btn=document.createElement('button')
    btn.textContent=o.sombras?'Sombras activas':'Sombras apagadas'
    btn.onclick=()=>{o.sombras=!o.sombras;btn.textContent=o.sombras?'Sombras activas':'Sombras apagadas';renderOne(curFrame)}
    box.append(btn,info);estado()
  }
  Promise.resolve(window.ready).then(async () => {
    document.getElementById('loading').style.display = 'none';
    await renderOne(Number(new URLSearchParams(location.search).get('f'))||0);
    if (window.VIVO_ERROR) throw Error(window.VIVO_ERROR)
    window.VIVO_READY = true;
  }).catch(err => {
    document.getElementById('loading').textContent = 'Error cargando escena: ' + err.message;
    console.error(err);
  });
})();
</script>
</body>
</html>
"""


def main():
    t0 = time.perf_counter()
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--proyecto", type=Path, default=default_project())
    ap.add_argument("--escena", choices=["aula", "sala", "tunel", "estudio"])
    ap.add_argument("--entrada", type=Path, help="Escena local .js a compilar para el visor en vivo.")
    ap.add_argument("--out", type=Path, required=True, help="Carpeta nueva o de preview fuera de la skill.")
    ap.add_argument("--audio", type=Path, help="Pista WAV/MP3 real sincronizada al reproductor.")
    ap.add_argument("--captions", type=Path, help="JSON de subtítulos [[s,e,txt]] o [{s,e,text}].")
    ap.add_argument("--total", type=int, help="Total de fotogramas a 30 fps.")
    ap.add_argument("--ancho", type=int, default=540, choices=[360, 540, 720, 1080])
    ap.add_argument("--portatil",action="store_true",help="Integrar visor.js y el audio en el HTML para abrirlo sin carpeta adjunta.")
    ap.add_argument("--escena-pinta-subtitulos", action="store_true",
                    help="Activar si escena.js ya pinta los subtítulos sobre window.FRAME.")
    a = ap.parse_args()

    integrity()
    project = a.proyecto.resolve()
    dest = a.out.resolve()
    if dest.is_relative_to(HOME):
        ap.error("Guarda el visor en vivo fuera de la skill.")
    if a.entrada and not a.entrada.is_file():
        ap.error(f"No existe la entrada: {a.entrada}")
    dest.mkdir(parents=True, exist_ok=True)
    if a.escena == 'estudio' or (not a.entrada and not a.escena):
        if not a.entrada:
            ep=dest/'reparto-v2'
            if not ep.exists():
                subprocess.run([sys.executable,'-B',HOME/'scripts/preparar.py',ep,'--catalogo'],check=True)
            a.entrada=ep/'escena.js'
            if not a.entrada.is_file():
                ap.error('Falta escena.js. Conserva la prueba anterior y usa una salida nueva.')
        if a.total is None: a.total=150
        a.escena='aula'
    if not a.escena: a.escena='aula'
    if a.total is None: a.total=300
    if a.total<=0: ap.error('La duración debe ser positiva.')

    # Si no hay entrada personalizada para sala/tunel, asegurar tarjetas de ejemplo.
    if not a.entrada and a.escena in ("sala", "tunel") and not (dest / "cards.js").is_file():
        subprocess.run([sys.executable, "-B", HOME / "scripts/reparto.py", dest], check=True)
    if not a.entrada and a.escena == "tunel" and not (dest / "azul/cards.js").is_file():
        subprocess.run([sys.executable, "-B", HOME / "scripts/reparto.py", dest / "azul", "--azul"], check=True)

    cmd = ["node", str(HOME / "scripts/compilar.cjs"), str(project), str(dest), a.escena]
    if a.entrada:
        cmd.append(str(a.entrada.resolve()))
    subprocess.run(cmd, check=True)

    audio_src = None
    if a.audio:
        if not a.audio.is_file():
            ap.error(f"No existe el audio: {a.audio}")
        size_mb = a.audio.stat().st_size / (1024 * 1024)
        ext = a.audio.suffix.lower() or ".wav"
        mime = "audio/mpeg" if ext == ".mp3" else "audio/wav"
        if a.portatil or size_mb <= 6.0:
            b64 = base64.b64encode(a.audio.read_bytes()).decode("ascii")
            audio_src = f"data:{mime};base64,{b64}"
        else:
            dst_aud = dest / ("audio" + ext)
            shutil.copy2(a.audio, dst_aud)
            audio_src = "./" + dst_aud.name

    captions = []
    if a.captions:
        if not a.captions.is_file():
            ap.error(f"No existe captions: {a.captions}")
        raw_cap = json.loads(a.captions.read_text(encoding="utf-8-sig"))
        captions = raw_cap.get("captions", raw_cap) if isinstance(raw_cap, dict) else raw_cap

    cfg = {
        "total": a.total,
        "fps": 30,
        "ancho": a.ancho,
        "audioSrc": audio_src,
        "captions": captions,
        "escenaPintaSubtitulos": bool(a.escena_pinta_subtitulos),
    }
    html = HTML_TEMPLATE.replace("__VIVO_CONFIG__", json.dumps(cfg, ensure_ascii=False).replace('<',r'\u003c'))
    if a.portatil:
        bundle=base64.b64encode((dest/'visor.js').read_bytes()).decode('ascii')
        html=html.replace('src="./visor.js"','src="data:text/javascript;base64,'+bundle+'"',1)
    out_html = dest / "visor-vivo.html"
    out_html.write_text(html, encoding="utf8")
    dt = time.perf_counter() - t0
    print(f"Visor en vivo listo en {dt:.2f} s -> {out_html}")


if __name__ == "__main__":
    main()
