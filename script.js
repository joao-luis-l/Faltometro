// ── Abas ──
const botoes = document.querySelectorAll(".aba");
const secoes = document.querySelectorAll(".aba-conteudo");

botoes.forEach((botao) => {
  botao.addEventListener("click", () => {
    botoes.forEach((b) => b.classList.remove("ativa"));
    secoes.forEach((s) => s.classList.remove("ativa"));
    botao.classList.add("ativa");
    const alvo = botao.id.replace("button-", "");
    document.getElementById(alvo).classList.add("ativa");
    document.getElementById("cal-sidebar").classList.add("escondida");
    if (alvo === "resumo") renderizarResumo();
    if (alvo === "avulsas") renderizarAvulsas();
  });
});

botoes[0].click();

// ── Tabela de horários: clique na célula ──
document.querySelectorAll(".tabela-horarios td:not(:first-child)").forEach((cel) => {
  cel.addEventListener("click", () => {
    if (cel.classList.contains("ocupada")) return;

    const cb = cel.querySelector('input[type="checkbox"]');

    if (cb.checked) {
      cb.checked = false;
      cel.classList.remove("marcada");
      return;
    }

    const [dia, periodo] = cb.value.split("-");
    const salvas = JSON.parse(localStorage.getItem("materias") || "[]");
    const ocupado = salvas.some((m) =>
      m.aulas.some((a) => a.dia === dia && a.periodo === periodo)
    );

    if (ocupado) {
      alert("Já existe uma matéria nesse horário!");
      return;
    }

    cb.checked = true;
    cel.classList.add("marcada");
  });
});

// ── Atualizar células ocupadas na tabela ──
function atualizarTabelaOcupados() {
  const salvas = JSON.parse(localStorage.getItem("materias") || "[]");

  document.querySelectorAll(".tabela-horarios td:not(:first-child)").forEach((cel) => {
    const cb = cel.querySelector("input");
    const [dia, periodo] = cb.value.split("-");
    const ocupado = salvas.some((m) =>
      m.aulas.some((a) => a.dia === dia && a.periodo === periodo)
    );

    if (ocupado) {
      cel.classList.add("ocupada");
      cel.classList.remove("marcada");
      cb.checked = false;
    } else {
      cel.classList.remove("ocupada");
    }
  });
}

// ── Adicionar matéria ──
document.getElementById("button-adicionar").addEventListener("click", () => {
  const nome     = document.getElementById("input-nome").value.trim();
  const creditos = document.querySelector('input[name="creditos"]:checked')?.value || "4";

  const aulasMarcadas = [...document.querySelectorAll(".tabela-horarios input:checked")].map((cb) => {
    const [dia, periodo] = cb.value.split("-");
    return { dia, periodo };
  });

  if (!nome)                  { alert("Digite o nome da matéria!");          return; }
  if (!aulasMarcadas.length)  { alert("Selecione pelo menos um horário!");   return; }

  const materia = { id: Date.now(), nome, creditos: Number(creditos), aulas: aulasMarcadas };

  salvarMateria(materia);
  renderizarMaterias();

  document.getElementById("input-nome").value = "";
  atualizarTabelaOcupados();
});

// ── Salvar e remover matérias ──
function salvarMateria(materia) {
  const salvas = JSON.parse(localStorage.getItem("materias") || "[]");
  salvas.push(materia);
  localStorage.setItem("materias", JSON.stringify(salvas));
}

function removerMateria(id) {
  let salvas = JSON.parse(localStorage.getItem("materias") || "[]");
  salvas = salvas.filter((m) => m.id !== id);
  localStorage.setItem("materias", JSON.stringify(salvas));

  // Remove também as faltas avulsas dessa matéria
  localStorage.removeItem(`avulsas-${id}`);

  renderizarMaterias();
  atualizarTabelaOcupados();
}

// ── Renderizar cards de matérias ──
const NOMES_DIAS     = { seg: "Seg", ter: "Ter", qua: "Qua", qui: "Qui", sex: "Sex" };
const NOMES_PERIODOS = { 1: "M1", 2: "M2", 3: "M3" };

function renderizarMaterias() {
  const salvas = JSON.parse(localStorage.getItem("materias") || "[]");
  const lista  = document.getElementById("lista-materias");
  lista.innerHTML = "";

  salvas.forEach((mat) => {
    const horarios = mat.aulas
      .map((a) => `${NOMES_DIAS[a.dia]} ${NOMES_PERIODOS[a.periodo]}`)
      .join(" · ");

    const card = document.createElement("div");
    card.classList.add("card-materia");
    card.innerHTML = `
      <strong>${mat.nome}</strong>
      <span>${horarios} · ${mat.creditos || 4} créditos</span>
      <button class="btn-remover">✕</button>
    `;
    lista.appendChild(card);
    card.querySelector(".btn-remover").addEventListener("click", () => removerMateria(mat.id));
  });
}

// ── Tabela de limites de faltas PUCRS ──
const LIMITES_FALTAS = {
  4: {
    "seg-ter": 16, "seg-qua": 14, "seg-qui": 16, "seg-sex": 16,
    "ter-qua": 14, "ter-qui": 16, "ter-sex": 16,
    "qua-qui": 16, "qua-sex": 16,
    "qui-sex": 16,
  },
  2: {
    seg: 8, ter: 8, qua: 6, qui: 8, sex: 8,
  },
};

function getLimiteFaltas(mat) {
  const ordem = ["seg", "ter", "qua", "qui", "sex"];
  const dias  = [...new Set(mat.aulas.map((a) => a.dia))].sort(
    (a, b) => ordem.indexOf(a) - ordem.indexOf(b)
  );

  if (mat.creditos === 2) return LIMITES_FALTAS[2][dias[0]] || 8;

  if (dias.length >= 2) {
    const chave = `${dias[0]}-${dias[1]}`;
    return LIMITES_FALTAS[4][chave] || 16;
  }

  return 16;
}

// ── Faltas avulsas ──
function getAvulsas(id) {
  return Number(localStorage.getItem(`avulsas-${id}`) || 0);
}

function setAvulsas(id, valor) {
  localStorage.setItem(`avulsas-${id}`, Math.max(0, valor));
}

// Contador da tela de avulsas
let valorAvulsaAtual = 0;

document.getElementById("btn-aumentar-avulsa").addEventListener("click", () => {
  valorAvulsaAtual++;
  document.getElementById("valor-avulsa").textContent = valorAvulsaAtual;
});

document.getElementById("btn-diminuir-avulsa").addEventListener("click", () => {
  if (valorAvulsaAtual > 0) {
    valorAvulsaAtual--;
    document.getElementById("valor-avulsa").textContent = valorAvulsaAtual;
  }
});

document.getElementById("btn-salvar-avulsa").addEventListener("click", () => {
  const select = document.getElementById("select-materia-avulsa");
  const id     = Number(select.value);

  if (!id) { alert("Selecione uma matéria!"); return; }

  setAvulsas(id, valorAvulsaAtual);
  renderizarAvulsas();
  alert("Faltas avulsas salvas!");
});

function renderizarAvulsas() {
  const salvas = JSON.parse(localStorage.getItem("materias") || "[]");

  // Atualiza o select
  const select = document.getElementById("select-materia-avulsa");
  const idAtual = select.value;
  select.innerHTML = '<option value="">Selecione a matéria...</option>';
  salvas.forEach((mat) => {
    const op = document.createElement("option");
    op.value       = mat.id;
    op.textContent = mat.nome;
    select.appendChild(op);
  });
  select.value = idAtual;

  // Atualiza o contador para a matéria selecionada
  if (idAtual) {
    valorAvulsaAtual = getAvulsas(Number(idAtual));
    document.getElementById("valor-avulsa").textContent = valorAvulsaAtual;
  }

  // Lista com todas as matérias e suas avulsas
  const lista = document.getElementById("lista-avulsas");
  lista.innerHTML = "";

  salvas.forEach((mat) => {
    const avulsas = getAvulsas(mat.id);
    if (avulsas === 0) return;

    const item = document.createElement("div");
    item.classList.add("avulsa-item");
    item.innerHTML = `
      <span class="avulsa-nome">${mat.nome}</span>
      <span class="avulsa-valor">${avulsas} falta${avulsas !== 1 ? "s" : ""} avulsa${avulsas !== 1 ? "s" : ""}</span>
    `;
    lista.appendChild(item);
  });
}

// Quando trocar a matéria no select, atualiza o contador
document.getElementById("select-materia-avulsa").addEventListener("change", (e) => {
  const id = Number(e.target.value);
  valorAvulsaAtual = id ? getAvulsas(id) : 0;
  document.getElementById("valor-avulsa").textContent = valorAvulsaAtual;
});

// ── Calendário ──
const FERIADOS = [
  "2026-04-02", "2026-04-03", "2026-04-04", "2026-04-05",
  "2026-04-21",
  "2026-05-01",
  "2026-06-04",
];

const INICIO_SEMESTRE = new Date(2026, 2, 2);
const FIM_SEMESTRE    = new Date(2026, 6, 9);

let mesAtual = 2;
let anoAtual = 2026;

function formatarData(ano, mes, dia) {
  return `${ano}-${String(mes + 1).padStart(2, "0")}-${String(dia).padStart(2, "0")}`;
}

const NOMES_MESES = ["Janeiro","Fevereiro","Março","Abril","Maio","Junho","Julho","Agosto","Setembro","Outubro","Novembro","Dezembro"];
const DIAS_SEMANA = ["dom","seg","ter","qua","qui","sex","sab"];

function gerarCalendario(ano, mes) {
  document.getElementById("cal-titulo").textContent = `${NOMES_MESES[mes]} ${ano}`;

  const grade = document.getElementById("cal-grade");
  grade.innerHTML = "";

  ["Dom","Seg","Ter","Qua","Qui","Sex","Sáb"].forEach((d) => {
    const cel = document.createElement("div");
    cel.classList.add("cal-cabecalho");
    cel.textContent = d;
    grade.appendChild(cel);
  });

  const primeiroDia = new Date(ano, mes, 1).getDay();
  const totalDias   = new Date(ano, mes + 1, 0).getDate();

  for (let i = 0; i < primeiroDia; i++) {
    const vazio = document.createElement("div");
    vazio.classList.add("cal-vazio");
    grade.appendChild(vazio);
  }

  for (let dia = 1; dia <= totalDias; dia++) {
    const dataStr = formatarData(ano, mes, dia);
    const data    = new Date(ano, mes, dia);
    const diaSem  = DIAS_SEMANA[data.getDay()];

    const cel = document.createElement("div");
    cel.classList.add("cal-dia");
    cel.textContent = dia;

    if (data < INICIO_SEMESTRE || data > FIM_SEMESTRE) {
      cel.classList.add("fora-semestre");
    } else if (FERIADOS.includes(dataStr)) {
      cel.classList.add("feriado");
    } else if (diaSem === "dom" || diaSem === "sab") {
      cel.classList.add("fds");
    } else {
      cel.classList.add("letivo");
      cel.addEventListener("click", () => abrirSidebar(dataStr, diaSem));
    }

    grade.appendChild(cel);
  }
}

document.getElementById("btn-mes-anterior").addEventListener("click", () => {
  if (mesAtual === 2 && anoAtual === 2026) return;
  mesAtual--;
  if (mesAtual < 0) { mesAtual = 11; anoAtual--; }
  gerarCalendario(anoAtual, mesAtual);
});

document.getElementById("btn-mes-proximo").addEventListener("click", () => {
  if (mesAtual === 6 && anoAtual === 2026) return;
  mesAtual++;
  if (mesAtual > 11) { mesAtual = 0; anoAtual++; }
  gerarCalendario(anoAtual, mesAtual);
});

// ── Sidebar ──
function abrirSidebar(dataStr, diaSem) {
  const materias = JSON.parse(localStorage.getItem("materias") || "[]");

  const aulasNoDia = [];
  materias.forEach((mat) => {
    mat.aulas.filter((a) => a.dia === diaSem).forEach((a) => {
      aulasNoDia.push({ mat, periodo: a.periodo });
    });
  });

  if (!aulasNoDia.length) return;

  const [ano, mes, dia] = dataStr.split("-");
  document.getElementById("sidebar-data").textContent = `${dia}/${mes}/${ano}`;

  const container = document.getElementById("sidebar-aulas");
  container.innerHTML = "";

  const nomesPeriodos = {
    1: "Manhã 1 (8h–9h30)",
    2: "Manhã 2 (9h45–11h15)",
    3: "Manhã 3 (11h30–13h)",
  };

  const hoje     = new Date();
  hoje.setHours(0, 0, 0, 0);
  const dataAula = new Date(dataStr);

  aulasNoDia.forEach(({ mat, periodo }) => {
    const chave       = `${mat.id}-${dataStr}-${periodo}`;
    const status      = localStorage.getItem(chave);
    const statusFinal = status || (dataAula <= hoje ? "presente" : null);

    const aula = document.createElement("div");
    aula.classList.add("sidebar-aula");
    aula.innerHTML = `
      <span class="aula-nome">${mat.nome}</span>
      <span class="aula-periodo">${nomesPeriodos[periodo]}</span>
      <div class="aula-botoes">
        <button class="btn-presente ${statusFinal === "presente" ? "ativo" : ""}">Presente</button>
        <button class="btn-falta   ${statusFinal === "falta"    ? "ativo" : ""}">Falta</button>
      </div>
    `;

    aula.querySelector(".btn-presente").addEventListener("click", () => {
      localStorage.setItem(chave, "presente");
      abrirSidebar(dataStr, diaSem);
    });

    aula.querySelector(".btn-falta").addEventListener("click", () => {
      localStorage.setItem(chave, "falta");
      abrirSidebar(dataStr, diaSem);
    });

    container.appendChild(aula);
  });

  document.getElementById("cal-sidebar").classList.remove("escondida");
}

document.getElementById("btn-fechar-sidebar").addEventListener("click", () => {
  document.getElementById("cal-sidebar").classList.add("escondida");
});

// ── Resumo ──
function calcularEstatisticas(mat) {
  let totalAulas = 0;
  let presencas  = 0;
  let faltas     = 0;

  const data = new Date(INICIO_SEMESTRE);
  while (data <= FIM_SEMESTRE) {
    const dataStr    = formatarData(data.getFullYear(), data.getMonth(), data.getDate());
    const diaSem     = DIAS_SEMANA[data.getDay()];
    const aulasNoDia = mat.aulas.filter((a) => a.dia === diaSem);

    if (!FERIADOS.includes(dataStr) && aulasNoDia.length > 0) {
      aulasNoDia.forEach((a) => {
        totalAulas += 2;
        const chave  = `${mat.id}-${dataStr}-${a.periodo}`;
        const status = localStorage.getItem(chave);

        const hoje        = new Date();
        hoje.setHours(0, 0, 0, 0);
        const dataAula    = new Date(dataStr);
        const statusFinal = status || (dataAula <= hoje ? "presente" : null);

        if (statusFinal === "presente") presencas += 2;
        else if (statusFinal === "falta") faltas   += 2;
      });
    }

    data.setDate(data.getDate() + 1);
  }

  // Soma as faltas avulsas
  faltas += getAvulsas(mat.id);

  const limiteFaltas    = getLimiteFaltas(mat);
  const percentual      = totalAulas > 0 ? Math.round((presencas / totalAulas) * 100) : 100;
  const faltasRestantes = limiteFaltas - faltas;

  return { totalAulas, presencas, faltas, percentual, limiteFaltas, faltasRestantes };
}

function corFaltasRestantes(faltasRestantes, limiteFaltas) {
  if (faltasRestantes <= 0)                            return "var(--rosa)";
  if (faltasRestantes <= Math.ceil(limiteFaltas * 0.2)) return "var(--amarelo)";
  return "#3ecf8e";
}

function renderizarResumo() {
  const salvas    = JSON.parse(localStorage.getItem("materias") || "[]");
  const container = document.getElementById("resumo");
  container.innerHTML = "";

  if (!salvas.length) {
    container.innerHTML = '<p style="text-align:center; opacity:0.5; padding:3rem">Nenhuma matéria cadastrada.</p>';
    return;
  }

  const grid = document.createElement("div");
  grid.classList.add("resumo-grid");

  salvas.forEach((mat) => {
    const { totalAulas, presencas, faltas, percentual, limiteFaltas, faltasRestantes } = calcularEstatisticas(mat);

    const corBarra    = percentual >= 85 ? "#3ecf8e" : percentual >= 75 ? "var(--amarelo)" : "var(--rosa)";
    const corRestantes = corFaltasRestantes(faltasRestantes, limiteFaltas);
    const avulsas      = getAvulsas(mat.id);

    const textoAlerta =
      faltasRestantes <= 0          ? "Bolsa em risco!"  :
      faltasRestantes <= 4           ? "Atencao!"        : "";

    const horarios = mat.aulas
      .map((a) => `${NOMES_DIAS[a.dia]} ${NOMES_PERIODOS[a.periodo]}`)
      .join(" · ");

    const card = document.createElement("div");
    card.classList.add("resumo-card");
    card.innerHTML = `
      <strong class="resumo-nome">${mat.nome}</strong>
      <span class="resumo-horarios">${horarios} · ${mat.creditos || 4} creditos</span>

      <div class="barra-container">
        <div class="barra-progresso" style="width: ${percentual}%; background: ${corBarra}"></div>
      </div>
      <span class="resumo-percentual" style="color: ${corBarra}">${percentual}%</span>

      <div class="resumo-detalhes">
        <span>${presencas}/${totalAulas} presencas</span>
        <span>${faltas} faltas · limite ${limiteFaltas}</span>
      </div>

      <div class="resumo-restantes" style="color: ${corRestantes}">
        ${Math.max(0, faltasRestantes)} falta${faltasRestantes !== 1 ? "s" : ""} restante${faltasRestantes !== 1 ? "s" : ""}
      </div>

      ${avulsas > 0 ? `<span class="resumo-avulsas">${avulsas} avulsa${avulsas !== 1 ? "s" : ""} incluida${avulsas !== 1 ? "s" : ""}</span>` : ""}
      ${textoAlerta ? `<span class="resumo-alerta">${textoAlerta}</span>` : ""}
    `;

    grid.appendChild(card);
  });

  container.appendChild(grid);
}

// ── Inicializacao ──
gerarCalendario(anoAtual, mesAtual);
renderizarMaterias();
atualizarTabelaOcupados();