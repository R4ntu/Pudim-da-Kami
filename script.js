/* ============================================================
   PUDIM DA KAMI · Sistema de Precificação
   Lógica de cálculo: ingredientes, embalagens, preços,
   simulador de produção, simulador de vendas e dashboard.
   ============================================================ */

const TAMANHOS = { P: 120, M: 500, G: 1100 };

// Receita-base informada: 1 lata de leite condensado, 1 lata de leite
// integral (mesma medida da lata de leite condensado, ~395 ml) e 3 ovos.
// Rendimento total: 700 ml.
const RECEITA_BASE = {
  leitecond: 1,   // latas
  leite: 1,       // latas / medidas (mesma medida da lata de leite condensado)
  ovo: 3,         // unidades
};

/* ---------------- Formatação ---------------- */
function fmt(n) {
  return Number(n).toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}
function fmtR(n) {
  return 'R$ ' + fmt(n);
}
function fmtQtd(n) {
  // Quantidades de ingredientes: até 2 casas decimais, sem casas
  // desnecessárias (ex: 20 em vez de 20,00)
  const arred = Math.round(n * 100) / 100;
  return arred.toLocaleString('pt-BR', { maximumFractionDigits: 2 });
}
function fmtUnit(n) {
  // Custo por unidade pequena (ml, g): mostra mais casas decimais
  // para não exibir valores arredondados que escondem a precisão real
  if (n > 0 && n < 0.10) {
    return 'R$ ' + n.toLocaleString('pt-BR', { minimumFractionDigits: 4, maximumFractionDigits: 4 });
  }
  return fmtR(n);
}

/* ---------------- Cálculos base ---------------- */

// Custo por unidade de cada ingrediente (ex: R$/lata, R$/medida, R$/ovo, R$/g)
function getCustoUnitarios() {
  const ingredientes = ['leitecond', 'leite', 'ovo', 'acucar'];
  const out = {};
  ingredientes.forEach(id => {
    const qc = parseFloat(document.getElementById('qc-' + id).value) || 0;
    const vp = parseFloat(document.getElementById('vp-' + id).value) || 0;
    out[id] = qc > 0 ? vp / qc : 0;
  });
  return out;
}

// Custo total da receita-base (1 lata leite condensado + 1 lata leite integral + 3 ovos)
function getCustoReceitaBase() {
  const cu = getCustoUnitarios();
  let total = 0;
  total += cu.leitecond * RECEITA_BASE.leitecond;
  total += cu.leite * RECEITA_BASE.leite;
  total += cu.ovo * RECEITA_BASE.ovo;
  return total;
}

// Embalagens e sacolas cadastradas por tamanho
function getEmbalagens() {
  return {
    P: {
      emb: parseFloat(document.getElementById('emb-p').value) || 0,
      sac: parseFloat(document.getElementById('sac-p').value) || 0,
    },
    M: {
      emb: parseFloat(document.getElementById('emb-m').value) || 0,
      sac: parseFloat(document.getElementById('sac-m').value) || 0,
    },
    G: {
      emb: parseFloat(document.getElementById('emb-g').value) || 0,
      sac: parseFloat(document.getElementById('sac-g').value) || 0,
    },
  };
}

// Custo dos ingredientes por ml (custo da receita-base / volume total produzido)
function getCustoPorMl() {
  const mlTotal = parseFloat(document.getElementById('ml-total').value) || 1;
  const custoIng = getCustoReceitaBase();
  return custoIng / mlTotal;
}

// Quantidade de açúcar (em g) usada na calda de cada tamanho de pudim
function getCaldaGramas() {
  return {
    P: parseFloat(document.getElementById('calda-p').value) || 0,
    M: parseFloat(document.getElementById('calda-m').value) || 0,
    G: parseFloat(document.getElementById('calda-g').value) || 0,
  };
}

// Custo da calda (apenas açúcar; água é desprezível) para um pudim do tamanho informado
function getCustoCalda(tam) {
  const cu = getCustoUnitarios();
  const calda = getCaldaGramas();
  return cu.acucar * calda[tam];
}

// Custo total (ingredientes da massa + calda + embalagem + sacola) de UM pudim do tamanho informado
function getCustoUnitarioTamanho(tam) {
  const custoMl = getCustoPorMl();
  const emb = getEmbalagens()[tam];
  const custoCalda = getCustoCalda(tam);
  return custoMl * TAMANHOS[tam] + custoCalda + emb.emb + emb.sac;
}

/* ============================================================
   PAINEL 1 — INGREDIENTES
   ============================================================ */
function updateIngredientes() {
  const cu = getCustoUnitarios();
  document.getElementById('cu-leitecond').textContent = fmtR(cu.leitecond) + ' / lata';
  document.getElementById('cu-leite').textContent = fmtR(cu.leite) + ' / medida';
  document.getElementById('cu-ovo').textContent = fmtR(cu.ovo) + ' / ovo';
  document.getElementById('cu-acucar').textContent = fmtUnit(cu.acucar) + ' / g';

  document.getElementById('custo-total-ing').textContent = fmtR(getCustoReceitaBase());
  document.getElementById('custo-por-ml').textContent = fmtUnit(getCustoPorMl()) + ' / ml';
}

/* ============================================================
   PAINEL 1B — CALDA DE CARAMELO
   ============================================================ */
function updateCalda() {
  const cu = getCustoUnitarios();
  const calda = getCaldaGramas();

  document.getElementById('ccalda-p').textContent = fmtR(cu.acucar * calda.P) + ' (' + fmtQtd(calda.P) + ' g)';
  document.getElementById('ccalda-m').textContent = fmtR(cu.acucar * calda.M) + ' (' + fmtQtd(calda.M) + ' g)';
  document.getElementById('ccalda-g').textContent = fmtR(cu.acucar * calda.G) + ' (' + fmtQtd(calda.G) + ' g)';
}

/* ============================================================
   PAINEL 2 — EMBALAGENS
   ============================================================ */
function updateEmbalagens() {
  const emb = getEmbalagens();
  document.getElementById('cemb-p').textContent = fmtR(emb.P.emb + emb.P.sac);
  document.getElementById('cemb-m').textContent = fmtR(emb.M.emb + emb.M.sac);
  document.getElementById('cemb-g').textContent = fmtR(emb.G.emb + emb.G.sac);
}

/* ============================================================
   PAINEL 3 — PREÇOS SUGERIDOS
   ============================================================ */
function updatePrecos() {
  const container = document.getElementById('precos-cards');
  container.innerHTML = '';

  ['P', 'M', 'G'].forEach(tam => {
    const custoMassa = getCustoPorMl() * TAMANHOS[tam];
    const custoCalda = getCustoCalda(tam);
    const emb = getEmbalagens()[tam];
    const custoEmb = emb.emb + emb.sac;
    const custo = custoMassa + custoCalda + custoEmb;

    const min = custo * 1.30;
    const rec = custo * 1.60;
    const prem = custo * 2.00;

    const card = document.createElement('div');
    card.className = 'preco-card';
    card.innerHTML = `
      <div class="preco-card-header">
        <svg class="icone-pudim" width="36" height="32" viewBox="0 0 110 100" fill="none" xmlns="http://www.w3.org/2000/svg">
          <path d="M8 70 Q6 77 6 80 Q6 87 55 91 Q104 87 104 80 Q104 77 102 70 Q98 58 55 56 Q12 58 8 70 Z" fill="#E8A44A"/>
          <ellipse cx="55" cy="68" rx="47" ry="14" fill="#D4891F"/>
          <ellipse cx="55" cy="68" rx="17" ry="12" fill="#5A3825"/>
          <ellipse cx="55" cy="65" rx="46" ry="13" fill="#C97A2B"/>
          <ellipse cx="55" cy="64" rx="45" ry="12" fill="#D4891F"/>
          <ellipse cx="55" cy="63" rx="12" ry="8" fill="#5A3825" opacity="0.55"/>
        </svg>
        <div>
          <h3>Pudim ${tam}</h3>
          <span class="vol">${TAMANHOS[tam]} ml</span>
        </div>
      </div>
      <div class="preco-card-body">
        <div class="preco-linha" style="font-size:12px; color:var(--cafe-claro); padding-top:0;">
          <span>Massa: ${fmtR(custoMassa)} &middot; Calda: ${fmtR(custoCalda)} &middot; Embalagem: ${fmtR(custoEmb)}</span>
        </div>
        <div class="preco-linha custo">
          <span>Custo total</span>
          <span class="valor">${fmtR(custo)}</span>
        </div>
        <div class="preco-linha">
          <span>Preço mínimo <small style="opacity:0.6;">(margem 30%)</small></span>
          <span class="valor">${fmtR(min)}</span>
        </div>
        <div class="preco-linha recomendado">
          <span>Preço recomendado<span class="badge-recomendado">60%</span></span>
          <span class="valor">${fmtR(rec)}</span>
        </div>
        <div class="preco-linha">
          <span>Preço premium <small style="opacity:0.6;">(margem 100%)</small></span>
          <span class="valor">${fmtR(prem)}</span>
        </div>
      </div>
    `;
    container.appendChild(card);
  });
}

/* ============================================================
   PAINEL 4 — SIMULADOR DE PRODUÇÃO
   ============================================================ */
function updateProducao() {
  const qtdP = parseInt(document.getElementById('qtd-p').value) || 0;
  const qtdM = parseInt(document.getElementById('qtd-m').value) || 0;
  const qtdG = parseInt(document.getElementById('qtd-g').value) || 0;
  const cenario = document.getElementById('cenario-venda').value;

  // Volume total que será produzido, comparado ao volume da receita-base,
  // gera o "fator de multiplicação" da receita.
  const mlTotalProduzir = qtdP * TAMANHOS.P + qtdM * TAMANHOS.M + qtdG * TAMANHOS.G;
  const mlTotalReceitaBase = parseFloat(document.getElementById('ml-total').value) || 1;
  const fator = mlTotalProduzir / mlTotalReceitaBase;

  // Tabela de ingredientes necessários
  const calda = getCaldaGramas();
  const acucarCaldaTotal = calda.P * qtdP + calda.M * qtdM + calda.G * qtdG;

  const tabIng = document.getElementById('tabela-ingredientes-prod');
  tabIng.innerHTML = `
    <tr><th>Ingrediente</th><th>Quantidade necessária</th></tr>
    <tr><td>Leite condensado</td><td>${fmtQtd(RECEITA_BASE.leitecond * fator)} lata(s)</td></tr>
    <tr><td>Leite integral</td><td>${fmtQtd(RECEITA_BASE.leite * fator)} lata(s)/medida(s)</td></tr>
    <tr><td>Ovos</td><td>${fmtQtd(RECEITA_BASE.ovo * fator)} ovo(s)</td></tr>
    <tr><td>Açúcar (calda)</td><td>${fmtQtd(acucarCaldaTotal)} g</td></tr>
  `;

  // Tabela de embalagens necessárias
  const tabEmb = document.getElementById('tabela-embalagens-prod');
  tabEmb.innerHTML = `
    <tr><th>Item</th><th>Quantidade</th></tr>
    <tr><td>Embalagens P + sacolas P</td><td>${qtdP} un.</td></tr>
    <tr><td>Embalagens M + sacolas M</td><td>${qtdM} un.</td></tr>
    <tr><td>Embalagens G + sacolas G</td><td>${qtdG} un.</td></tr>
  `;

  // Custos e projeções financeiras
  const custoP = getCustoUnitarioTamanho('P');
  const custoM = getCustoUnitarioTamanho('M');
  const custoG = getCustoUnitarioTamanho('G');

  const custoTotal = custoP * qtdP + custoM * qtdM + custoG * qtdG;

  const margemMap = { min: 1.30, rec: 1.60, prem: 2.00 };
  const margem = margemMap[cenario];

  const faturamento = (custoP * margem * qtdP) + (custoM * margem * qtdM) + (custoG * margem * qtdG);
  const lucro = faturamento - custoTotal;

  document.getElementById('prod-custo').textContent = fmtR(custoTotal);
  document.getElementById('prod-fat').textContent = fmtR(faturamento);
  document.getElementById('prod-lucro').textContent = fmtR(lucro);
}

/* ============================================================
   PAINEL 5 — SIMULADOR DE VENDAS
   ============================================================ */
function updateVendas() {
  const qtds = {
    P: parseInt(document.getElementById('lv-p').value) || 0,
    M: parseInt(document.getElementById('lv-m').value) || 0,
    G: parseInt(document.getElementById('lv-g').value) || 0,
  };
  const precos = {
    P: parseFloat(document.getElementById('lpv-p').value) || 0,
    M: parseFloat(document.getElementById('lpv-m').value) || 0,
    G: parseFloat(document.getElementById('lpv-g').value) || 0,
  };

  let faturamento = 0;
  let custoTotal = 0;

  ['P', 'M', 'G'].forEach(tam => {
    const receita = qtds[tam] * precos[tam];
    document.getElementById('lr-' + tam.toLowerCase()).textContent = fmtR(receita);
    faturamento += receita;
    custoTotal += getCustoUnitarioTamanho(tam) * qtds[tam];
  });

  const lucroBruto = faturamento - custoTotal;
  const margem = faturamento > 0 ? (lucroBruto / faturamento) * 100 : 0;

  document.getElementById('lucro-fat').textContent = fmtR(faturamento);
  document.getElementById('lucro-custo').textContent = fmtR(custoTotal);
  document.getElementById('lucro-bruto').textContent = fmtR(lucroBruto);
  document.getElementById('lucro-margem').textContent = fmt(margem) + '%';
}

/* ============================================================
   PAINEL 6 — DASHBOARD
   ============================================================ */
function updateDashboard() {
  const custos = {
    P: getCustoUnitarioTamanho('P'),
    M: getCustoUnitarioTamanho('M'),
    G: getCustoUnitarioTamanho('G'),
  };
  const recos = { P: custos.P * 1.6, M: custos.M * 1.6, G: custos.G * 1.6 };
  const lucros = { P: recos.P - custos.P, M: recos.M - custos.M, G: recos.G - custos.G };
  const margens = {
    P: custos.P > 0 ? (lucros.P / custos.P) * 100 : 0,
    M: custos.M > 0 ? (lucros.M / custos.M) * 100 : 0,
    G: custos.G > 0 ? (lucros.G / custos.G) * 100 : 0,
  };

  // Produto mais lucrativo (maior lucro em R$ por unidade, no preço recomendado)
  let maisLucrativoTam = 'P';
  ['M', 'G'].forEach(t => {
    if (lucros[t] > lucros[maisLucrativoTam]) maisLucrativoTam = t;
  });

  document.getElementById('dash-mais-lucrativo').textContent =
    `Pudim ${maisLucrativoTam} (${fmtR(lucros[maisLucrativoTam])} de lucro/unid.)`;

  // Faturamento e lucro projetados com base na simulação de vendas (painel 5)
  const qtds = {
    P: parseInt(document.getElementById('lv-p').value) || 0,
    M: parseInt(document.getElementById('lv-m').value) || 0,
    G: parseInt(document.getElementById('lv-g').value) || 0,
  };
  const precos = {
    P: parseFloat(document.getElementById('lpv-p').value) || 0,
    M: parseFloat(document.getElementById('lpv-m').value) || 0,
    G: parseFloat(document.getElementById('lpv-g').value) || 0,
  };

  let faturamento = 0;
  let custoTotal = 0;
  ['P', 'M', 'G'].forEach(tam => {
    faturamento += qtds[tam] * precos[tam];
    custoTotal += custos[tam] * qtds[tam];
  });
  const lucroProjetado = faturamento - custoTotal;
  const margemReal = faturamento > 0 ? (lucroProjetado / faturamento) * 100 : 0;

  document.getElementById('dash-faturamento').textContent = fmtR(faturamento);
  document.getElementById('dash-lucro').textContent = fmtR(lucroProjetado);
  document.getElementById('dash-melhor-margem').textContent =
    faturamento > 0 ? fmt(margemReal) + '%' : '—';

  // Ponto de equilíbrio (com base no mix de vendas informado)
  const totalUnidades = qtds.P + qtds.M + qtds.G;
  const elEquilibrio = document.getElementById('dash-equilibrio');

  if (totalUnidades > 0 && faturamento > 0) {
    const custoMedioMix = custoTotal / totalUnidades;
    const precoMedioMix = faturamento / totalUnidades;
    const margemUnidMedia = precoMedioMix - custoMedioMix;

    if (margemUnidMedia > 0) {
      const unidadesEquilibrio = Math.ceil(custoTotal / margemUnidMedia);
      elEquilibrio.innerHTML =
        `Considerando o seu mix de vendas atual (preço médio de <b>${fmtR(precoMedioMix)}</b> ` +
        `e custo médio de <b>${fmtR(custoMedioMix)}</b> por unidade), você precisa vender ` +
        `aproximadamente <b>${unidadesEquilibrio} unidades</b> para cobrir o custo total da produção informada.`;
    } else {
      elEquilibrio.innerHTML =
        `Com os preços praticados atualmente, o custo médio é maior ou igual ao preço médio de venda. ` +
        `Reveja seus preços para garantir que cada pudim cubra seu custo de produção.`;
    }
  } else {
    elEquilibrio.textContent = 'Informe as vendas na etapa 5 para calcular o ponto de equilíbrio.';
  }

  // Ranking de rentabilidade
  // Observação: como o preço recomendado é sempre "custo x 1,6", a margem
  // percentual dá 60% para os três tamanhos — não serve para comparar.
  // O que realmente diferencia os tamanhos é o LUCRO EM R$ por unidade
  // vendida, então o ranking é ordenado por esse valor.
  const ranking = ['P', 'M', 'G'].map(t => ({
    tam: t,
    margem: margens[t],
    lucro: lucros[t],
    custo: custos[t],
  }));
  ranking.sort((a, b) => b.lucro - a.lucro);

  const rankList = document.getElementById('ranking-list');
  rankList.innerHTML = '';
  const classes = ['p1', 'p2', 'p3'];

  ranking.forEach((item, i) => {
    const div = document.createElement('div');
    div.className = 'ranking-item';
    div.innerHTML = `
      <div class="ranking-pos ${classes[i]}">${i + 1}</div>
      <div class="ranking-info">
        <div class="ranking-nome">Pudim ${item.tam} (${TAMANHOS[item.tam]} ml)</div>
        <div class="ranking-detalhe">Custo ${fmtR(item.custo)} &middot; Margem de ${fmt(item.margem)}% sobre o custo</div>
      </div>
      <div class="ranking-pct">${fmtR(item.lucro)}</div>
    `;
    rankList.appendChild(div);
  });
}

/* ============================================================
   ATUALIZAÇÃO GERAL
   ============================================================ */
function updateAll() {
  document.getElementById('ml-total-out').textContent =
    document.getElementById('ml-total').value + ' ml';

  updateIngredientes();
  updateCalda();
  updateEmbalagens();
  updatePrecos();
  updateProducao();
  updateVendas();
  updateDashboard();
}

/* ============================================================
   NAVEGAÇÃO ENTRE PAINÉIS
   ============================================================ */
function initNavegacao() {
  const tabs = document.querySelectorAll('.nav-tab');
  const paineis = document.querySelectorAll('.painel');

  tabs.forEach(tab => {
    tab.addEventListener('click', () => {
      const alvo = tab.dataset.painel;

      tabs.forEach(t => t.classList.remove('ativa'));
      paineis.forEach(p => p.classList.remove('ativa'));

      tab.classList.add('ativa');
      document.getElementById('painel-' + alvo).classList.add('ativa');

      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  });
}

/* ============================================================
   INICIALIZAÇÃO
   ============================================================ */
document.addEventListener('DOMContentLoaded', () => {
  initNavegacao();

  document.querySelectorAll('input, select').forEach(el => {
    el.addEventListener('input', updateAll);
  });

  updateAll();
});
