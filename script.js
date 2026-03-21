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
  });
});

botoes[0].click();

// ── Tabela de horários: clique na célula ──
document
  .querySelectorAll(".tabela-horarios td:not(:first-child)")
  .forEach((cel) => {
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
        m.aulas.some((a) => a.dia === dia && a.periodo === periodo),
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

  document
    .querySelectorAll(".tabela-horarios td:not(:first-child)")
    .forEach((cel) => {
      const cb = cel.querySelector("input");
      const [dia, periodo] = cb.value.split("-");
      const ocupado = salvas.some((m) =>
        m.aulas.some((a) => a.dia === dia && a.periodo === periodo),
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
  const nome = document.getElementById("input-nome").value.trim();

  const aulasMarcadas = [
    ...document.querySelectorAll(".tabela-horarios input:checked"),
  ].map((cb) => {
    const [dia, periodo] = cb.value.split("-");
    return { dia, periodo };
  });

  if (!nome) {
    alert("Digite o nome da matéria!");
    return;
  }
  if (aulasMarcadas.length === 0) {
    alert("Selecione pelo menos um horário!");
    return;
  }

  const materia = { id: Date.now(), nome, aulas: aulasMarcadas };

  salvarMateria(materia);
  renderizarMaterias();

  document.getElementById("input-nome").value = "";
  atualizarTabelaOcupados();
});

// ── Salvar e remover ──
function salvarMateria(materia) {
  const salvas = JSON.parse(localStorage.getItem("materias") || "[]");
  salvas.push(materia);
  localStorage.setItem("materias", JSON.stringify(salvas));
}

function removerMateria(id) {
  let salvas = JSON.parse(localStorage.getItem("materias") || "[]");
  salvas = salvas.filter((m) => m.id !== id);
  localStorage.setItem("materias", JSON.stringify(salvas));
  renderizarMaterias();
  atualizarTabelaOcupados();
}

// ── Renderizar cards de matérias ──
const NOMES_DIAS = {
  seg: "Seg",
  ter: "Ter",
  qua: "Qua",
  qui: "Qui",
  sex: "Sex",
};
const NOMES_PERIODOS = { 1: "M1", 2: "M2", 3: "M3" };

function renderizarMaterias() {
  const salvas = JSON.parse(localStorage.getItem("materias") || "[]");
  const lista = document.getElementById("lista-materias");
  lista.innerHTML = "";

  salvas.forEach((mat) => {
    const horarios = mat.aulas
      .map((a) => `${NOMES_DIAS[a.dia]} ${NOMES_PERIODOS[a.periodo]}`)
      .join(" · ");
    const card = document.createElement("div");
    card.classList.add("card-materia");
    card.innerHTML = `
      <strong>${mat.nome}</strong>
      <span>${horarios}</span>
      <button class="btn-remover">✕</button>
    `;
    lista.appendChild(card);
    card
      .querySelector(".btn-remover")
      .addEventListener("click", () => removerMateria(mat.id));
  });
}

// ── Calendário ──
const FERIADOS = [
  "2026-04-02",
  "2026-04-03",
  "2026-04-04",
  "2026-04-05",
  "2026-04-21",
  "2026-05-01",
  "2026-06-04",
];

const INICIO_SEMESTRE = new Date(2026, 2, 2);
const FIM_SEMESTRE = new Date(2026, 6, 9);

let mesAtual = 2;
let anoAtual = 2026;

function formatarData(ano, mes, dia) {
  return `${ano}-${String(mes + 1).padStart(2, "0")}-${String(dia).padStart(2, "0")}`;
}

const NOMES_MESES = [
  "Janeiro",
  "Fevereiro",
  "Março",
  "Abril",
  "Maio",
  "Junho",
  "Julho",
  "Agosto",
  "Setembro",
  "Outubro",
  "Novembro",
  "Dezembro",
];
const DIAS_SEMANA = ["dom", "seg", "ter", "qua", "qui", "sex", "sab"];

function gerarCalendario(ano, mes) {
  document.getElementById("cal-titulo").textContent =
    `${NOMES_MESES[mes]} ${ano}`;

  const grade = document.getElementById("cal-grade");
  grade.innerHTML = "";

  ["Dom", "Seg", "Ter", "Qua", "Qui", "Sex", "Sáb"].forEach((d) => {
    const cel = document.createElement("div");
    cel.classList.add("cal-cabecalho");
    cel.textContent = d;
    grade.appendChild(cel);
  });

  const primeiroDia = new Date(ano, mes, 1).getDay();
  const totalDias = new Date(ano, mes + 1, 0).getDate();

  for (let i = 0; i < primeiroDia; i++) {
    const vazio = document.createElement("div");
    vazio.classList.add("cal-vazio");
    grade.appendChild(vazio);
  }

  for (let dia = 1; dia <= totalDias; dia++) {
    const dataStr = formatarData(ano, mes, dia);
    const data = new Date(ano, mes, dia);
    const diaSem = DIAS_SEMANA[data.getDay()];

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
  if (mesAtual < 0) {
    mesAtual = 11;
    anoAtual--;
  }
  gerarCalendario(anoAtual, mesAtual);
});

document.getElementById("btn-mes-proximo").addEventListener("click", () => {
  if (mesAtual === 6 && anoAtual === 2026) return;
  mesAtual++;
  if (mesAtual > 11) {
    mesAtual = 0;
    anoAtual++;
  }
  gerarCalendario(anoAtual, mesAtual);
});

// ── Sidebar ──
function abrirSidebar(dataStr, diaSem) {
  const materias = JSON.parse(localStorage.getItem("materias") || "[]");

  const aulasNoDia = [];
  materias.forEach((mat) => {
    mat.aulas
      .filter((a) => a.dia === diaSem)
      .forEach((a) => {
        aulasNoDia.push({ mat, periodo: a.periodo });
      });
  });

  if (aulasNoDia.length === 0) return;

  const [ano, mes, dia] = dataStr.split("-");
  document.getElementById("sidebar-data").textContent = `${dia}/${mes}/${ano}`;

  const container = document.getElementById("sidebar-aulas");
  container.innerHTML = "";

  const nomesPeriodos = {
    1: "Manhã 1 (8h–9h30)",
    2: "Manhã 2 (9h45–11h15)",
    3: "Manhã 3 (11h30–13h)",
  };

  const hoje = new Date();
  hoje.setHours(0, 0, 0, 0);
  const dataAula = new Date(dataStr);

  aulasNoDia.forEach(({ mat, periodo }) => {
    const chave = `${mat.id}-${dataStr}-${periodo}`;
    const status = localStorage.getItem(chave);
    const statusFinal = status || (dataAula <= hoje ? "presente" : null);

    const aula = document.createElement("div");
    aula.classList.add("sidebar-aula");
    aula.innerHTML = `
      <span class="aula-nome">${mat.nome}</span>
      <span class="aula-periodo">${nomesPeriodos[periodo]}</span>
      <div class="aula-botoes">
        <button class="btn-presente ${statusFinal === "presente" ? "ativo" : ""}">✓ Presente</button>
        <button class="btn-falta ${statusFinal === "falta" ? "ativo" : ""}">✗ Falta</button>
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
  let presencas = 0;
  let faltas = 0;

  const data = new Date(INICIO_SEMESTRE);
  while (data <= FIM_SEMESTRE) {
    const dataStr = formatarData(
      data.getFullYear(),
      data.getMonth(),
      data.getDate(),
    );
    const diaSem = DIAS_SEMANA[data.getDay()];
    const aulasNoDia = mat.aulas.filter((a) => a.dia === diaSem);

    if (!FERIADOS.includes(dataStr) && aulasNoDia.length > 0) {
      aulasNoDia.forEach((a) => {
        totalAulas += 2;
        const chave = `${mat.id}-${dataStr}-${a.periodo}`;
        const status = localStorage.getItem(chave);

        const hoje = new Date();
        hoje.setHours(0, 0, 0, 0);
        const dataAula = new Date(dataStr);
        const statusFinal = status || (dataAula <= hoje ? "presente" : null);

        if (statusFinal === "presente") presencas += 2;
        else if (statusFinal === "falta") faltas += 2;
      });
    }

    data.setDate(data.getDate() + 1);
  }

  const percentual =
    totalAulas > 0 ? Math.round((presencas / totalAulas) * 100) : 100;
  const limiteFaltas = Math.floor(totalAulas * 0.25);
  const faltasRestantes = limiteFaltas - faltas;

  return {
    totalAulas,
    presencas,
    faltas,
    percentual,
    limiteFaltas,
    faltasRestantes,
  };
}

function renderizarResumo() {
  const salvas = JSON.parse(localStorage.getItem("materias") || "[]");
  const container = document.getElementById("resumo");
  container.innerHTML = "";

  if (salvas.length === 0) {
    container.innerHTML =
      '<p style="text-align:center; opacity:0.5; padding:3rem">Nenhuma matéria cadastrada.</p>';
    return;
  }

  const grid = document.createElement("div");
  grid.classList.add("resumo-grid");

  salvas.forEach((mat) => {
    const {
      totalAulas,
      presencas,
      faltas,
      percentual,
      limiteFaltas,
      faltasRestantes,
    } = calcularEstatisticas(mat);

    const cor =
      percentual >= 85
        ? "#3ecf8e"
        : percentual >= 75
          ? "var(--amarelo)"
          : "var(--rosa)";
    const alerta =
      faltasRestantes <= 0
        ? "🚨 Bolsa em risco!"
        : faltasRestantes <= 4
          ? "⚠️ Atenção!"
          : "";
    const horarios = mat.aulas
      .map((a) => `${NOMES_DIAS[a.dia]} ${NOMES_PERIODOS[a.periodo]}`)
      .join(" · ");

    const card = document.createElement("div");
    card.classList.add("resumo-card");
    card.innerHTML = `
      <strong class="resumo-nome">${mat.nome}</strong>
      <span class="resumo-horarios">${horarios}</span>
      <div class="barra-container">
        <div class="barra-progresso" style="width: ${percentual}%; background: ${cor}"></div>
      </div>
      <span class="resumo-percentual" style="color: ${cor}">${percentual}%</span>
      <div class="resumo-detalhes">
        <span>${presencas}/${totalAulas} presenças</span>
        <span>${faltas} falta${faltas !== 1 ? "s" : ""} · ${Math.max(0, faltasRestantes)} restante${faltasRestantes !== 1 ? "s" : ""}</span>
      </div>
      ${alerta ? `<span class="resumo-alerta">${alerta}</span>` : ""}
    `;

    grid.appendChild(card);
  });

  container.appendChild(grid);
}

// ── Inicialização ──
gerarCalendario(anoAtual, mesAtual);
renderizarMaterias();
atualizarTabelaOcupados();
