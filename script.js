const botoes = document.querySelectorAll('.aba');
const secoes = document.querySelectorAll('.aba-conteudo');

botoes.forEach(botao => {
  botao.addEventListener('click', () => {
    botoes.forEach(b => b.classList.remove('ativa'));
    secoes.forEach(s => s.classList.remove('ativa'));
    botao.classList.add('ativa');
    const alvo = botao.id.replace('button-', '');
    document.getElementById(alvo).classList.add('ativa');
  });
});

botoes[0].click();

document.getElementById('button-adicionar').addEventListener('click', () => {
  const nome = document.getElementById('input-nome').value.trim();
  const diasMarcados = [...document.querySelectorAll('.dias input:checked')].map(cb => cb.value);
  const periodosMarcados = [...document.querySelectorAll('.periodos input:checked')].map(cb => cb.value);

  if (!nome) { alert('Digite o nome da matéria!'); return; }
  if (diasMarcados.length === 0) { alert('Selecione pelo menos um dia!'); return; }
  if (periodosMarcados.length === 0) { alert('Selecione pelo menos um período!'); return; }

  const materia = { id: Date.now(), nome, dias: diasMarcados, periodos: periodosMarcados };

  salvarMateria(materia);
  renderizarMaterias();

  document.getElementById('input-nome').value = '';
  document.querySelectorAll('.dias input, .periodos input').forEach(cb => cb.checked = false);
});

function salvarMateria(materia) {
  const salvas = JSON.parse(localStorage.getItem('materias') || '[]');
  salvas.push(materia);
  localStorage.setItem('materias', JSON.stringify(salvas));
}

function removerMateria(id) {
  let salvas = JSON.parse(localStorage.getItem('materias') || '[]');
  salvas = salvas.filter(m => m.id !== id);
  localStorage.setItem('materias', JSON.stringify(salvas));
  renderizarMaterias();
}

function renderizarMaterias() {
  const salvas = JSON.parse(localStorage.getItem('materias') || '[]');
  const lista = document.getElementById('lista-materias');
  lista.innerHTML = '';

  salvas.forEach(mat => {
    const card = document.createElement('div');
    card.classList.add('card-materia');
    card.innerHTML = `
      <strong>${mat.nome}</strong>
      <span>${mat.dias.join(', ')} — Período(s): ${mat.periodos.join(', ')}</span>
      <button class="btn-remover" data-id="${mat.id}">✕</button>
    `;
    lista.appendChild(card);
    card.querySelector('.btn-remover').addEventListener('click', () => removerMateria(mat.id));
  });
}

const FERIADOS = [
  '2026-04-02', '2026-04-03', '2026-04-04', '2026-04-05', // Semana Santa
  '2026-04-21', // Tiradentes
  '2026-05-01', // Dia do Trabalho
  '2026-06-04'  // Corpus Christi
];

const INICIO_SEMESTRE = new Date(2026, 2, 2);  // 02/03/2026
const FIM_SEMESTRE    = new Date(2026, 6, 9);  // 09/07/2026

// Mês atual exibido (começa em março)
let mesAtual = 2;   // 0=jan, 2=março
let anoAtual = 2026;

function formatarData(ano, mes, dia) {
  return `${ano}-${String(mes + 1).padStart(2, '0')}-${String(dia).padStart(2, '0')}`;
}


const NOMES_MESES = ['Janeiro','Fevereiro','Março','Abril','Maio','Junho','Julho','Agosto','Setembro','Outubro','Novembro','Dezembro'];
const DIAS_SEMANA = ['dom','seg','ter','qua','qui','sex','sab'];

function gerarCalendario(ano, mes) {
  document.getElementById('cal-titulo').textContent = `${NOMES_MESES[mes]} ${ano}`;

  const grade = document.getElementById('cal-grade');
  grade.innerHTML = '';

  // Cabeçalho com dias da semana
  const cabecalho = ['Dom','Seg','Ter','Qua','Qui','Sex','Sáb'];
  cabecalho.forEach(d => {
    const cel = document.createElement('div');
    cel.classList.add('cal-cabecalho');
    cel.textContent = d;
    grade.appendChild(cel);
  });

  // Quantos dias tem o mês e qual dia da semana começa
  const primeiroDia = new Date(ano, mes, 1).getDay();
  const totalDias   = new Date(ano, mes + 1, 0).getDate();

  // Células vazias antes do dia 1
  for (let i = 0; i < primeiroDia; i++) {
    const vazio = document.createElement('div');
    vazio.classList.add('cal-vazio');
    grade.appendChild(vazio);
  }

  // Dias do mês
  for (let dia = 1; dia <= totalDias; dia++) {
    const dataStr = formatarData(ano, mes, dia);
    const data    = new Date(ano, mes, dia);
    const diaSem  = DIAS_SEMANA[data.getDay()];

    const cel = document.createElement('div');
    cel.classList.add('cal-dia');
    cel.textContent = dia;

    // Fora do semestre
    if (data < INICIO_SEMESTRE || data > FIM_SEMESTRE) {
      cel.classList.add('fora-semestre');
    }
    // Feriado
    else if (FERIADOS.includes(dataStr)) {
      cel.classList.add('feriado');
    }
    // Fim de semana
    else if (diaSem === 'dom' || diaSem === 'sab') {
      cel.classList.add('fds');
    }
    // Dia letivo — clicável
    else {
      cel.classList.add('letivo');
      cel.addEventListener('click', () => abrirSidebar(dataStr, diaSem));
    }

    grade.appendChild(cel);
  }
}


document.getElementById('btn-mes-anterior').addEventListener('click', () => {
  if (mesAtual === 2 && anoAtual === 2026) return; // não vai antes de março
  mesAtual--;
  if (mesAtual < 0) { mesAtual = 11; anoAtual--; }
  gerarCalendario(anoAtual, mesAtual);
});

document.getElementById('btn-mes-proximo').addEventListener('click', () => {
  if (mesAtual === 6 && anoAtual === 2026) return; // não vai depois de julho
  mesAtual++;
  if (mesAtual > 11) { mesAtual = 0; anoAtual++; }
  gerarCalendario(anoAtual, mesAtual);
});


function abrirSidebar(dataStr, diaSem) {
  const materias = JSON.parse(localStorage.getItem('materias') || '[]');
  const materiasNoDia = materias.filter(m => m.dias.includes(diaSem));
  if (materiasNoDia.length === 0) return;

  const [ano, mes, dia] = dataStr.split('-');
  document.getElementById('sidebar-data').textContent = `${dia}/${mes}/${ano}`;

  const container = document.getElementById('sidebar-aulas');
  container.innerHTML = '';

  const nomesPeriodos = { '1': 'Manhã 1 (8h–9h30)', '2': 'Manhã 2 (9h45–11h15)', '3': 'Manhã 3 (11h30–13h)' };

  materiasNoDia.forEach(mat => {
    mat.periodos.forEach(periodo => {
      const chave = `${mat.id}-${dataStr}-${periodo}`;
      const status = localStorage.getItem(chave);

      const aula = document.createElement('div');
      aula.classList.add('sidebar-aula');
      aula.innerHTML = `
        <span class="aula-nome">${mat.nome}</span>
        <span class="aula-periodo">${nomesPeriodos[periodo]}</span>
        <div class="aula-botoes">
          <button class="btn-presente ${status === 'presente' ? 'ativo' : ''}">✓ Presente</button>
          <button class="btn-falta ${status === 'falta' ? 'ativo' : ''}">✗ Falta</button>
        </div>
      `;

      aula.querySelector('.btn-presente').addEventListener('click', () => {
        localStorage.setItem(chave, 'presente');
        abrirSidebar(dataStr, diaSem);
      });

      aula.querySelector('.btn-falta').addEventListener('click', () => {
        localStorage.setItem(chave, 'falta');
        abrirSidebar(dataStr, diaSem);
      });

      container.appendChild(aula);
    });
  });

  //,ostra sidebar
  document.getElementById('cal-sidebar').classList.remove('escondida');
}

// Botão fechar
document.getElementById('btn-fechar-sidebar').addEventListener('click', () => {
  document.getElementById('cal-sidebar').classList.add('escondida');
});

// Gera o calendário ao carregar
gerarCalendario(anoAtual, mesAtual);
renderizarMaterias();

