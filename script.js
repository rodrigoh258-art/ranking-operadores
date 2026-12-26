const NOMES_MESES = ["Janeiro","Fevereiro","Março","Abril","Maio","Junho",
  "Julho","Agosto","Setembro","Outubro","Novembro","Dezembro"];

function numero(texto) {
  return Number(texto.replace(",", "."));
}

async function carregarPlanilha() {
  const resposta = await fetch("viagens.csv");
  const texto = await resposta.text();
  const linhas = texto.trim().split("\n").slice(1);

  const porMesEOperador = {};
  linhas.forEach(linha => {
    const [idViagem, data, idOperador, operador, velVazio, velCheio, manobraCarga, manobraBascula] =
      linha.split(";");
    const mes = Number(data.slice(5, 7)) - 1;
    const chave = mes + "-" + idOperador;
    if (!porMesEOperador[chave]) {
      porMesEOperador[chave] = {
        mes, id: Number(idOperador), nome: operador,
        somaVMV: 0, somaVMC: 0, somaTMC: 0, somaTMB: 0, viagens: 0
      };
    }
    const registro = porMesEOperador[chave];
    registro.somaVMV += numero(velVazio);
    registro.somaVMC += numero(velCheio);
    registro.somaTMC += numero(manobraCarga);
    registro.somaTMB += numero(manobraBascula);
    registro.viagens++;
  });

  const meses = NOMES_MESES.map((mes, m) => ({
    mes,
    operadores: Object.values(porMesEOperador)
      .filter(r => r.mes === m)
      .map(r => ({
        id: r.id,
        nome: r.nome,
        vmv: r.somaVMV / r.viagens,
        vmc: r.somaVMC / r.viagens,
        tmc: r.somaTMC / r.viagens,
        tmb: r.somaTMB / r.viagens
      }))
  })).filter(m => m.operadores.length > 0);

  montarPagina(meses);
}

function pontosPorVariavel(operadores, variavel, maiorMelhor) {
  const ordenados = [...operadores].sort((a, b) =>
    maiorMelhor ? b[variavel] - a[variavel] : a[variavel] - b[variavel]
  );
  const pontos = {};
  ordenados.forEach((op, i) => {
    pontos[op.id] = Math.max(11 - (i + 1), 1);
  });
  return pontos;
}

function rankingDoMes(operadores) {
  const pVMV = pontosPorVariavel(operadores, "vmv", true);
  const pVMC = pontosPorVariavel(operadores, "vmc", true);
  const pTMC = pontosPorVariavel(operadores, "tmc", false);
  const pTMB = pontosPorVariavel(operadores, "tmb", false);
  return operadores
    .map(op => ({
      id: op.id,
      nome: op.nome,
      pontos: pVMV[op.id] + pVMC[op.id] + pTMC[op.id] + pTMB[op.id]
    }))
    .sort((a, b) => b.pontos - a.pontos);
}

function desenharPodio(elemento, ranking) {
  const [primeiro, segundo, terceiro] = ranking;
  elemento.innerHTML = `
    <div class="card prata">🥈<div class="nome">${segundo.nome}</div>${segundo.pontos} pontos<div class="degrau">2</div></div>
    <div class="card ouro">🥇<div class="nome">${primeiro.nome}</div>${primeiro.pontos} pontos<div class="degrau">1</div></div>
    <div class="card bronze">🥉<div class="nome">${terceiro.nome}</div>${terceiro.pontos} pontos<div class="degrau">3</div></div>
  `;
}

function desenharTabela(elemento, ranking) {
  elemento.innerHTML =
    "<table>" +
    ranking.slice(0, 10).map((op, i) =>
      `<tr><td>${i + 1}º</td><td>${op.nome}</td><td>${op.pontos} pontos</td></tr>`
    ).join("") +
    "</table>";
}

function semAcento(texto) {
  return texto.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
}

function montarPagina(meses) {
  const rankingsMensais = meses.map(m => ({ mes: m.mes, ranking: rankingDoMes(m.operadores) }));

  const acumuladoPorId = {};
  rankingsMensais.forEach(({ ranking }) => {
    ranking.forEach(op => {
      if (!acumuladoPorId[op.id]) acumuladoPorId[op.id] = { id: op.id, nome: op.nome, pontos: 0 };
      acumuladoPorId[op.id].pontos += op.pontos;
    });
  });
  const rankingAcumulado = Object.values(acumuladoPorId).sort((a, b) => b.pontos - a.pontos);

  const seletor = document.getElementById("mes");
  seletor.innerHTML = rankingsMensais.map((m, i) => `<option value="${i}">${m.mes}</option>`).join("");
  seletor.value = rankingsMensais.length - 1;

  function mostrarMes() {
    const ranking = rankingsMensais[Number(seletor.value)].ranking;
    desenharPodio(document.getElementById("podio"), ranking);
    desenharTabela(document.getElementById("tabela"), ranking);
  }
  seletor.addEventListener("change", mostrarMes);
  mostrarMes();

  desenharPodio(document.getElementById("podioAcumulado"), rankingAcumulado);
  desenharTabela(document.getElementById("tabelaAcumulada"), rankingAcumulado);

  document.getElementById("busca").addEventListener("input", (evento) => {
    const termo = semAcento(evento.target.value.trim());
    const resultado = document.getElementById("resultado");
    if (termo.length < 3) { resultado.textContent = ""; return; }
    const achados = rankingAcumulado
      .map((op, i) => ({ ...op, posicao: i + 1 }))
      .filter(op => semAcento(op.nome).includes(termo) || String(op.id) === termo);
    resultado.innerHTML = achados.length
      ? achados.map(op => `${op.nome}: ${op.posicao}º no campeonato, com ${op.pontos} pontos.`).join("<br>")
      : "Nome não encontrado. Confira a escrita.";
  });
}

carregarPlanilha();