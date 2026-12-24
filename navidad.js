// Navegación y apertura del sobre
const buscar = selector => document.querySelector(selector);
const quieto = matchMedia('(prefers-reduced-motion: reduce)').matches;
const abrir = buscar('#abrir');

function mostrar(id) {
  for (const pantalla of document.querySelectorAll('main > *')) {
    pantalla.hidden = pantalla.id !== id;
  }
  const destino = buscar('#' + id + ' h2') || abrir;
  destino.focus({preventScroll:true});
  scrollTo(0, 0);
}

abrir.onclick = () => {
  if (!iniciado) reproducir();
  abrir.disabled = true;
  abrir.classList.add('abierto');
  setTimeout(() => {
    mostrar('carta');
    abrir.classList.remove('abierto');
    abrir.disabled = false;
  }, quieto ? 0 : 1000);
};
buscar('#ver').onclick = () => mostrar('deseo');
buscar('#leer').onclick = () => mostrar('carta');
buscar('#inicio').onclick = buscar('#cerrar').onclick = () => mostrar('portada');

// Árbol formado por una espiral de luces
for (let i = 1; i <= 190; i++) {
  const luz = document.createElement('i');
  const t = i / 190;
  luz.style.left = 88 + 83*t*Math.sin(t*43) + 'px';
  luz.style.top = 31 + 145*t + 7*t*Math.cos(t*43) + 'px';
  luz.style.width = luz.style.height = 2 + Math.random()*3 + 'px';
  luz.style.animationDelay = -Math.random()*3 + 's';
  buscar('.arbol').append(luz);
}

// Paisaje estático. Se vuelve a dibujar al cambiar el tamaño de la ventana.
const fondo = buscar('#paisaje').getContext('2d');
const copos = buscar('#nieve').getContext('2d');
let ancho, alto, semilla;

function azar() {
  semilla = semilla * 16807 % 2147483647;
  return semilla / 2147483647;
}
function circulo(ctx, x, y, radio, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(x,y,radio,0,2*Math.PI);
  ctx.fill();
}
function halo(x,y,r,color) {
  const luz = fondo.createRadialGradient(x,y,0,x,y,r);
  luz.addColorStop(0,color);
  luz.addColorStop(1,'transparent');
  circulo(fondo,x,y,r,luz);
}
function forma(puntos,color) {
  fondo.beginPath();
  for(const [x,y] of puntos) fondo.lineTo(x,y);
  fondo.closePath();
  fondo.fillStyle = color;
  fondo.fill();
}
function pino(x,y,h,color,iluminado) {
  fondo.save();
  fondo.translate(x,y);
  fondo.scale(h/100,h/100);
  fondo.fillStyle = color;
  fondo.fillRect(-1,-99,2,100);
  for(let i=0;i<13;i++) {
    const base = -84+i*6.5;
    const r = (5+i*1.45)*(.85+azar()*.22);
    for(const lado of [-1,1]) {
      const borde = r*lado;
      forma([[0,base-17],[borde,base],[borde*.68,base-1],[borde*.83,base+2],[0,base-2]],color);
      forma([[0,base-17],[borde,base],[borde*.55,base-5],[0,base-13]],'#c5efff42');
    }
  }
  if(iluminado) {
    for(let i=0;i<55;i++) {
      const t = i/55;
      const px = Math.sin(t*32)*t*20;
      const py = -92+84*t+Math.cos(t*32)*3;
      halo(px,py,3.5,'#ffb341cc');
      circulo(fondo,px,py,.48,'#fff6bd');
    }
    halo(0,-101,9,'#ffc556');
    circulo(fondo,0,-101,1.3,'#fff6ba');
  }
  fondo.restore();
}
function paisaje() {
  semilla = 46;
  const w = ancho, h = alto;
  const cielo = fondo.createLinearGradient(0,0,0,h);
  ['#041125','#0c3046','#296077','#f8c6a0'].forEach((color,i) => cielo.addColorStop(i/3,color));
  fondo.fillStyle = cielo;
  fondo.fillRect(0,0,w,h);
  for(let i=0;i<w*h/2900;i++) {
    const x = azar()*w, y = azar()*h*.77;
    circulo(fondo,x,y,azar()+.3,'#fff2cbba');
    if(i%11===0) {
      halo(x,y,12,'#ffdc8499');
      forma([[x,y-6],[x+1,y-1],[x+4,y],[x+1,y+1],[x,y+6],[x-1,y+1],[x-4,y],[x-1,y-1]],'#ffe5af');
    }
  }
  const radio = Math.min(w*.044,h*.046);
  halo(w*.13,h*.13,radio*4,'#ffe9b679');
  circulo(fondo,w*.13,h*.13,radio,'#fff1ca');

  // Colinas y bosque, de lejos hacia cerca
  for(let i=0;i<4;i++) {
    const color = ['#406780','#23495f','#11364a','#081f32'][i];
    const suelo = x => h*(.63+i*.086+.084*Math.sin(x/w*4+i*.85)+.026*Math.cos(x/w*13+i));
    const puntos = [[0,h]];
    for(let x=0;x<w+6;x+=5) puntos.push([x,suelo(x)]);
    forma([...puntos,[w,h]],color);
    for(let x=0;x<w;x+=4+i*3) pino(x,suelo(x)+3,(.02+azar()*.06)*(i+1)*h*.55,color,false);
  }
  const altoPino = Math.min(w*.48,h*.54);
  for(const lado of [1,-1]) {
    const x = lado===1 ? 0 : w;
    pino(x+lado*altoPino*.06,h*.95,altoPino*1.22,'#041827',false);
    pino(x+lado*altoPino*.42,h*.97,altoPino*(lado===1?.85:1),'#062436',true);
    pino(x+lado*altoPino*.78,h*1.02,altoPino*.55,'#041827',false);
  }
  const nieve = [[0,h]];
  for(let x=0;x<w+5;x+=4) nieve.push([x,h*(.946+.035*Math.sin(4*x/w-.5))]);
  forma([...nieve,[w,h]],'#b1d2e1');
  forma([[0,h],[0,h*.95],[w*.63,h],[w,h*.94],[w,h]],'#e0eef4');
}

// Nieve con pausa y compatibilidad con movimiento reducido
const particulas = Array.from({length:135},()=>[Math.random(),Math.random(),Math.random()]);
let tiempo = 0, previo = 0, activo = !quieto;
const pausa = buscar('#pausa');
function nevar() {
  copos.clearRect(0,0,ancho,alto);
  for(const [x,y,r] of particulas) {
    const altura = (y*alto + tiempo*(.015+r*.045)) % alto;
    circulo(copos,x*ancho+12*Math.sin(tiempo*.0007+y*40),altura,.5+r*r*2,'#ffffffaa');
  }
}
function cuadro(t) {
  if(!activo) return;
  tiempo += Math.min(50,t-previo);
  previo = t;
  nevar();
  requestAnimationFrame(cuadro);
}
function estado() {
  pausa.textContent = activo ? 'Ⅱ' : '▶';
  pausa.title = activo ? 'Pausar nieve' : 'Reanudar nieve';
  pausa.setAttribute('aria-label',pausa.title);
}
pausa.onclick = () => {
  activo = !activo;
  estado();
  if(activo) requestAnimationFrame(cuadro);
};
function ajustar() {
  ancho = innerWidth;
  alto = innerHeight;
  const escala = Math.min(2,devicePixelRatio);
  for(const ctx of [fondo,copos]) {
    ctx.canvas.width = ancho*escala;
    ctx.canvas.height = alto*escala;
    ctx.canvas.style.width = ancho+'px';
    ctx.canvas.style.height = alto+'px';
    ctx.setTransform(escala,0,0,escala,0,0);
  }
  paisaje();
  nevar();
}
addEventListener('resize',ajustar);
ajustar();
estado();
if(activo) requestAnimationFrame(cuadro);


// La primera apertura del sobre inicia la música. Se respeta la pausa manual.
const audio = buscar('#audio');
const tocar = buscar('#tocar');
let iniciado = false;
audio.volume = 0.45;
async function reproducir() {
  buscar('#aviso').textContent = '';
  try {
    await audio.play();
  } catch (error) {
    if (error.name !== 'AbortError') buscar('#aviso').textContent = 'Pulsa ▶ para reintentar';
  }
}
function actualizarMusica() {
  if (!audio.paused) iniciado = true;
  buscar('#icono').textContent = audio.paused ? '▶' : 'Ⅱ';
  tocar.setAttribute('aria-label', (audio.paused ? 'Reproducir' : 'Pausar') + ' 7 Years de Lukas Graham');
}
audio.onplaying = audio.onpause = audio.onended = actualizarMusica;
tocar.onclick = () => audio.paused ? reproducir() : audio.pause();
