/* --- Variables para 2 jugadores --- */
let puntos = [0,0];
let turno = 0;
const puntosParaGanar = 5;
let tiempo = 15;
let intervaloTiempo = null;
let girando = false;

/* --- Sonidos --- */
const sonidoRuleta = new Audio('sounds/ruleta.mp3');
const sonidoCorrecto = new Audio('sounds/correcto.mp3');
const sonidoError = new Audio('sounds/error.mp3');

/* --- Preguntas por categoría --- */
const preguntas = {
  ciencia: [
    { pregunta: "¿Cuál es el planeta más grande del sistema solar?", respuestas: ["Tierra","Júpiter","Saturno","Marte"], correcta: 1 },
    { pregunta: "¿Qué partícula tiene carga negativa?", respuestas: ["Protón","Electrón","Neutrón","Positrón"], correcta: 1 },
    { pregunta: "¿Cuál es el gas más abundante en la atmósfera?", respuestas: ["Oxígeno","Nitrógeno","Hidrógeno","Dióxido de carbono"], correcta: 1 },
    { pregunta: "¿Qué instrumento mide la presión atmosférica?", respuestas: ["Barómetro","Termómetro","Higrómetro","Anemómetro"], correcta: 0 },
    { pregunta: "¿Cuál es el órgano que produce insulina?", respuestas: ["Hígado","Páncreas","Riñón","Corazón"], correcta: 1 }
  ],
  entretenimiento: [
    { pregunta: "¿Quién interpretó a Jack en Titanic?", respuestas: ["Leonardo DiCaprio","Brad Pitt","Tom Cruise","Johnny Depp"], correcta: 0 },
    { pregunta: "¿En qué serie aparece Sheldon Cooper?", respuestas: ["Friends","Big Bang Theory","How I Met Your Mother","Breaking Bad"], correcta: 1 },
    { pregunta: "¿Qué película ganó el Oscar a Mejor Película en 2020?", respuestas: ["1917","Joker","Parásitos","Once Upon a Time"], correcta: 2 },
    { pregunta: "¿Quién canta 'Shape of You'?", respuestas: ["Ed Sheeran","Shawn Mendes","Justin Bieber","Bruno Mars"], correcta: 0 },
    { pregunta: "¿Qué superhéroe es Tony Stark?", respuestas: ["Iron Man","Batman","Superman","Spider-Man"], correcta: 0 }
  ],
  geografia: [
    { pregunta: "¿Cuál es el río más largo del mundo?", respuestas: ["Nilo","Amazonas","Yangtsé","Misisipi"], correcta: 1 },
    { pregunta: "¿En qué continente está Egipto?", respuestas: ["Asia","África","Europa","Oceanía"], correcta: 1 },
    { pregunta: "¿Cuál es la capital de Japón?", respuestas: ["Tokio","Kioto","Osaka","Nagoya"], correcta: 0 },
    { pregunta: "¿Qué país tiene la mayor superficie?", respuestas: ["China","Rusia","Canadá","Estados Unidos"], correcta: 1 },
    { pregunta: "¿En qué país se encuentra Machu Picchu?", respuestas: ["Perú","Chile","Bolivia","Ecuador"], correcta: 0 }
  ],
  historia: [
    { pregunta: "¿Quién fue el primer presidente de EE.UU.?", respuestas: ["Thomas Jefferson","Abraham Lincoln","George Washington","John Adams"], correcta: 2 },
    { pregunta: "¿En qué año cayó el muro de Berlín?", respuestas: ["1987","1989","1991","1993"], correcta: 1 },
    { pregunta: "¿Quién descubrió América?", respuestas: ["Cristóbal Colón","Magallanes","Pizarro","Vespucci"], correcta: 0 },
    { pregunta: "¿Qué civilización construyó las pirámides de Egipto?", respuestas: ["Mayas","Aztecas","Egipcios","Incas"], correcta: 2 },
    { pregunta: "¿Qué guerra se libró entre 1939 y 1945?", respuestas: ["Primera Guerra Mundial","Segunda Guerra Mundial","Guerra Fría","Guerra de Vietnam"], correcta: 1 }
  ]
};

/* --- Ruleta e imágenes --- */
const segmentos = ["ciencia","entretenimiento","geografia","historia"];
const colores = ["#FF5733","#33FF57","#3357FF","#F0FF33"];
const imagenes = {};
segmentos.forEach(cat => { const img = new Image(); img.src = `img/${cat}.png`; imagenes[cat]=img; });

const canvas = document.getElementById('ruleta');
const ctx = canvas.getContext('2d');
const size = 300; const radio = size/2;

function dibujarRuletaBase(){
  const tam = segmentos.length; const ang = 2*Math.PI/tam;
  for(let i=0;i<tam;i++){
    ctx.beginPath(); ctx.moveTo(radio,radio); ctx.arc(radio,radio,radio,i*ang,(i+1)*ang); ctx.fillStyle=colores[i]; ctx.fill();
    ctx.strokeStyle="#111"; ctx.lineWidth=1; ctx.stroke();
    const img = imagenes[segmentos[i]]; const angMedio = i*ang+ang/2;
    const x = radio + Math.cos(angMedio)*radio*0.6 - 20; const y = radio + Math.sin(angMedio)*radio*0.6 -20;
    if(img.complete){ ctx.drawImage(img,x,y,40,40); } else { img.onload=()=>ctx.drawImage(img,x,y,40,40); }
  }
}

let angulo = 0;
function renderRuleta(){ ctx.clearRect(0,0,size,size); ctx.save(); ctx.translate(radio,radio); ctx.rotate(angulo); ctx.translate(-radio,-radio); dibujarRuletaBase(); ctx.restore(); }
renderRuleta();

/* --- Funciones del juego --- */
function categoriaSeleccionada(){
  const anguloNormalizado = angulo%(2*Math.PI);
  const tam = segmentos.length; const angSector = 2*Math.PI/tam;
  const index = Math.floor((2*Math.PI-anguloNormalizado)/angSector)%tam;
  return segmentos[index];
}

function mostrarPregunta(q){
  clearInterval(intervaloTiempo); tiempo=15; document.getElementById('tiempo').textContent=tiempo;
  document.getElementById('pregunta').textContent=q.pregunta;
  const respuestasDiv = document.getElementById('respuestas'); respuestasDiv.innerHTML='';
  q.respuestas.forEach((r,i)=>{
    const btn=document.createElement('button'); btn.textContent=r;
    btn.addEventListener('click',()=>comprobarRespuesta(i===q.correcta));
    respuestasDiv.appendChild(btn);
  });
  document.getElementById('pregunta-container').classList.remove('hidden');

  intervaloTiempo=setInterval(()=>{ tiempo--; document.getElementById('tiempo').textContent=tiempo;
    if(tiempo<=0){ clearInterval(intervaloTiempo); comprobarRespuesta(false); }
  },1000);
}

function comprobarRespuesta(correcta){
  clearInterval(intervaloTiempo); document.getElementById('pregunta-container').classList.add('hidden');
  const modal = document.getElementById('modal');

  if(correcta){ puntos[turno]++; document.getElementById(`puntos${turno+1}`).textContent=puntos[turno]; document.getElementById('mensaje').textContent="✅ Correcto!"; sonidoCorrecto.play();}
  else{ document.getElementById('mensaje').textContent="❌ Incorrecto"; sonidoError.play(); }

  modal.classList.add('show');

  turno = turno===0 ? 1 : 0; document.getElementById('turno').textContent=`Jugador ${turno+1}`;

  if(puntos[0]>=puntosParaGanar || puntos[1]>=puntosParaGanar){
    let ganador = puntos[0]>=puntosParaGanar ? 1 : 2;
    document.getElementById('mensaje').textContent=`🎉 ¡Jugador ${ganador} ha ganado!`;
    puntos=[0,0];
    document.getElementById('puntos1').textContent=0; document.getElementById('puntos2').textContent=0;
    turno=0; document.getElementById('turno').textContent=`Jugador 1`;
  }
}

document.getElementById('cerrar').addEventListener('click',()=>{
  document.getElementById('modal').classList.remove('show');
  document.getElementById('girar').disabled=false;
});

document.getElementById('girar').addEventListener('click',()=>{
  if(girando) return; girando=true; document.getElementById('girar').disabled=true; sonidoRuleta.play();
  let velocidad=Math.random()*80;
  const friction=0.990; const frameMs=16;
  const anim=setInterval(()=>{
    angulo+=velocidad*(frameMs/1000); velocidad*=friction;
    if(angulo>Math.PI*2) angulo-=Math.floor(angulo/(Math.PI*2))*(Math.PI*2);
    renderRuleta();
    if(velocidad<0.02){ clearInterval(anim); girando=false;
      const categoria=categoriaSeleccionada();
      const lista=preguntas[categoria]; const index=Math.floor(Math.random()*lista.length);
      mostrarPregunta(lista[index]);
    }
  },frameMs);
});
