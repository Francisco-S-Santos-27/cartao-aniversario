document.documentElement.classList.add('js');

let efeitosAtivos = false;
let audioContext = null;
let fontesAudio = [];
let intervaloMusica = null;

const mensagem =
`Que alegria celebrar este dia tão especial!

Que o Senhor continue conduzindo seus passos,
renovando suas forças e derramando sobre sua vida
uma porção ainda maior de graça, sabedoria e amor.

Que cada novo amanhecer seja uma oportunidade
de viver as promessas de Deus.

Que nunca faltem paz, saúde, alegria e motivos
para agradecer.

Sua vida é uma bênção!`;

function esperar(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

async function escrever(elemento, texto, velocidade = 25) {
  elemento.innerHTML = '';

  const cursor = document.createElement('span');
  cursor.className = 'digitando';
  elemento.appendChild(cursor);

  for (const letra of texto) {
    cursor.textContent += letra;
    await esperar(velocidade);
  }

  cursor.classList.remove('digitando');
}

async function abrirCartao() {
  const intro = document.getElementById('intro');
  const principal = document.getElementById('principal');

  intro.style.opacity = '0';
  intro.style.webkitTransform = 'scale(1.08)';
  intro.style.transform = 'scale(1.08)';

  await esperar(1100);

  intro.classList.add('oculto');
  principal.classList.add('visivel');

  if (!efeitosAtivos) {
    efeitosAtivos = true;
    setInterval(criarPetala, 1300);
    setInterval(criarLuz, 900);
  }

  await esperar(1500);

  await escrever(document.getElementById('texto'), mensagem, 25);

  await esperar(500);
  document.getElementById('biblia').classList.add('visivel');
}

function criarPetala() {
  const p = document.createElement('div');
  p.className = 'petala';
  p.textContent = ['🌸','🌷','✨','💗','🥰'][Math.floor(Math.random()*5)];
  p.style.left = Math.random()*100+'vw';
  p.style.fontSize = (12+Math.random()*15)+'px';
  p.style.animationDuration = (7+Math.random()*4)+'s';
  p.style.webkitAnimationDuration = p.style.animationDuration;
  document.body.appendChild(p);
  setTimeout(() => p.remove(), 12000);
}

function criarLuz() {
  const luz = document.createElement('div');
  luz.className = 'luz';
  luz.style.left = Math.random()*100+'vw';
  luz.style.top = (40+Math.random()*60)+'vh';
  document.body.appendChild(luz);
  setTimeout(() => luz.remove(), 5000);
}

async function revelar() {
  document.getElementById('botaoFinal').style.display = 'none';

  const final = document.getElementById('mensagemFinal');
  final.style.display = 'block';

  await escrever(
    final,
    'Que Deus surpreenda você com bênçãos extraordinárias! 🌸❤️',
    55
  );
}

function registrarFonte(fonte) {
  fontesAudio.push(fonte);
  fonte.onended = () => {
    fontesAudio = fontesAudio.filter(item => item !== fonte);
  };
}

function tocarNota(frequencia, inicio, duracao, volume) {
  const oscillator = audioContext.createOscillator();
  const ganho = audioContext.createGain();

  oscillator.type = 'sine';
  oscillator.frequency.value = frequencia;

  ganho.gain.setValueAtTime(0, inicio);
  ganho.gain.linearRampToValueAtTime(volume, inicio + 0.15);
  ganho.gain.exponentialRampToValueAtTime(0.001, inicio + duracao);

  oscillator.connect(ganho);
  ganho.connect(audioContext.destination);

  registrarFonte(oscillator);
  oscillator.start(inicio);
  oscillator.stop(inicio + duracao);
}

function iniciarMelodia() {
  const melodia = [
    392.00,440.00,523.25,440.00,392.00,349.23,392.00,330.00,
    392.00,440.00,523.25,587.33,523.25,440.00,392.00,330.00
  ];
  const acordes = [
    [261.63,329.63,392.00],
    [220.00,261.63,329.63],
    [174.61,220.00,261.63],
    [196.00,246.94,293.66]
  ];
  const baixos = [130.81,110.00,87.31,98.00];
  const passo = 60 / 68;
  let indice = 0;

  intervaloMusica = setInterval(() => {
    const agora = audioContext.currentTime;
    const posicao = indice % melodia.length;
    const compasso = Math.floor(posicao / 4);

    tocarNota(melodia[posicao], agora, passo * 1.35, 0.025);

    if (posicao % 4 === 0) {
      acordes[compasso % acordes.length].forEach(nota => {
        tocarNota(nota, agora, passo * 3.8, 0.008);
      });
      tocarNota(baixos[compasso % baixos.length], agora, passo * 3, 0.018);
    }

    indice++;
  }, passo * 1000);
}

async function controlarMusica() {
  const botao = document.getElementById('botaoMusica');

  if (!audioContext) {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) {
      botao.textContent = 'Áudio não suportado';
      return;
    }
    audioContext = new AudioCtx();
  }

  if (audioContext.state === 'suspended') {
    await audioContext.resume();
  }

  if (intervaloMusica) {
    clearInterval(intervaloMusica);
    intervaloMusica = null;
    fontesAudio.slice().forEach(fonte => {
      try { fonte.stop(); } catch (erro) {}
    });
    fontesAudio = [];
    botao.textContent = '♫ Ativar música';
  } else {
    iniciarMelodia();
    botao.textContent = '♫ Pausar música';
  }
}
