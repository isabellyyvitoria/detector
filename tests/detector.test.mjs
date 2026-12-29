import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const html = fs.readFileSync(path.join(root, "index.html"), "utf8");
const css = fs.readFileSync(path.join(root, "style.css"), "utf8");
const js = fs.readFileSync(path.join(root, "script.js"), "utf8");
const readme = fs.readFileSync(path.join(root, "README.md"), "utf8");

class ClassList {
  constructor(element) { this.element = element; this.values = new Set(); }
  add(name) { this.values.add(name); this.sync(); }
  remove(name) { this.values.delete(name); this.sync(); }
  contains(name) { return this.values.has(name); }
  sync() { this.element.className = [...this.values].join(" "); }
}

class Element {
  constructor(id = "") {
    this.id = id;
    this.value = "";
    this.textContent = "";
    this._innerHTML = "";
    this.className = "";
    this.classList = new ClassList(this);
    this.style = {};
    this.attributes = {};
    this.listeners = {};
    this.buttons = [];
    this.focused = false;
  }
  set innerHTML(value) {
    this._innerHTML = value;
    this.buttons = [];
    const buttonPattern = /<button\b([^>]*)>/g;
    let match;
    while ((match = buttonPattern.exec(value)) !== null) {
      const button = new Element();
      for (const attr of match[1].matchAll(/([\w-]+)="([^"]*)"/g)) {
        button.attributes[attr[1]] = attr[2];
      }
      this.buttons.push(button);
    }
  }
  get innerHTML() { return this._innerHTML; }
  addEventListener(type, handler) { this.listeners[type] = handler; }
  click() { if (this.listeners.click) this.listeners.click(); }
  focus() { this.focused = true; }
  scrollIntoView() {}
  setAttribute(name, value) { this.attributes[name] = String(value); }
  getAttribute(name) { return this.attributes[name]; }
  querySelectorAll(selector) { return selector === "button" ? this.buttons : []; }
  querySelector(selector) { return selector === "button" ? this.buttons[0] : null; }
  select() {}
}

const ids = [
  "job-text", "analyze-btn", "clear-btn", "error-msg", "result", "score-num",
  "stamp", "meter-fill", "verdict-text", "signals-intro", "signals-list",
  "positives-block", "positives-list", "checklist", "guidance-list",
  "share-btn", "copy-btn", "copy-feedback", "example-fake", "example-real"
];
const elements = Object.fromEntries(ids.map((id) => [id, new Element(id)]));
let shared = null;
let copied = null;

const context = {
  console,
  setTimeout,
  document: {
    getElementById: (id) => elements[id],
    createElement: () => new Element(),
    body: { appendChild() {}, removeChild() {} },
    execCommand: () => true
  },
  navigator: {
    share: async (payload) => { shared = payload; },
    clipboard: { writeText: async (text) => { copied = text; } }
  },
  window: {
    matchMedia: () => ({ matches: true })
  }
};
context.window.navigator = context.navigator;
vm.createContext(context);
vm.runInContext(js, context, { filename: "script.js" });

const api = context.window.DetectorVagaSuspeita;
assert.ok(api, "funções puras devem estar disponíveis para teste");

let checks = 0;
function check(name, fn) {
  fn();
  checks += 1;
  console.log(`ok ${checks} - ${name}`);
}

check("limites de risco baixo, moderado e elevado", () => {
  assert.equal(api.verdictFor(0).stamp, "Risco baixo");
  assert.equal(api.verdictFor(24).stamp, "Risco baixo");
  assert.equal(api.verdictFor(25).stamp, "Risco moderado");
  assert.equal(api.verdictFor(54).stamp, "Risco moderado");
  assert.equal(api.verdictFor(55).stamp, "Risco elevado");
  assert.equal(api.verdictFor(100).stamp, "Risco elevado");
});

check("checklist cobre as cinco categorias", () => {
  assert.deepEqual(
    [...new Set(api.questions.map((q) => q.category))],
    ["Empresa", "Contato", "Descrição da vaga", "Processo seletivo", "Pagamentos"]
  );
  assert.equal(api.questions.length, 12);
});

check("Não sei é neutro e ausência não vira prova", () => {
  const answers = Object.fromEntries(api.questions.map((q) => [q.id, "unknown"]));
  assert.equal(api.checklistContributions(answers).length, 0);
  const guidance = api.guidanceFor(0, answers, []);
  assert.ok(guidance.some((item) => item.text.includes("não comprova fraude")));
});

check("pagamento, recarga e documento cedo têm peso alto", () => {
  const contributions = api.checklistContributions({
    "q-pagamento": "yes",
    "q-recarga": "yes",
    "q-documento-cedo": "yes"
  });
  assert.deepEqual([...contributions.map((item) => item.points)], [30, 45, 40]);
  assert.ok(contributions.every((item) => item.level === "bad"));
});

check("vaga comum não recebe sinal grave", () => {
  const result = api.analyze([
    "Analista de Suporte Júnior — São Bernardo do Campo (híbrido)",
    "Regime CLT. Atividades: atendimento e registro de chamados.",
    "Requisitos: curso técnico em Redes de Computadores.",
    "Candidaturas pelo e-mail rh@empresaexemplo.com.br. CNPJ 12.345.678/0001-90."
  ].join("\n"));
  assert.equal(result.signals.filter((item) => item.level === "bad").length, 0);
  assert.ok(result.positives.length >= 4);
});

check("anúncio com múltiplos sinais é identificado", () => {
  const result = api.analyze(
    "VAGA URGENTE! Ganhe R$ 4.800 de casa sem experiência. Contratação imediata sem entrevista. Chama no WhatsApp, pague a taxa de cadastro via PIX, envie foto do RG e compre o kit."
  );
  const titles = result.signals.map((item) => item.title);
  assert.ok(titles.includes("Pede dinheiro do candidato"));
  assert.ok(titles.includes("Exige comprar kit, curso ou equipamento"));
  assert.ok(titles.includes("Pede foto de documento logo no início"));
  assert.ok(result.floor >= 60);
});

check("empresa que declara não cobrar taxa não é penalizada por isso", () => {
  const result = api.analyze(
    "Processo seletivo para suporte técnico. Não cobramos taxa de cadastro e nunca pedimos pagamento aos candidatos. Envie o currículo pelo site oficial da empresa."
  );
  assert.ok(!result.signals.some((item) => item.title === "Pede dinheiro do candidato"));
});

check("documento na admissão não é tratado como pedido antecipado", () => {
  const result = api.analyze(
    "Após a aprovação e assinatura do contrato, na etapa de admissão, envie foto do RG e CPF para cadastro em folha de pagamento."
  );
  assert.ok(!result.signals.some((item) => item.title === "Pede foto de documento logo no início"));
});

check("contratação imediata após entrevista não é sinal isolado", () => {
  const result = api.analyze(
    "Contratação imediata após entrevista e análise de currículo para analista de suporte em regime CLT."
  );
  assert.ok(!result.signals.some((item) => item.title === "Contratação sem processo seletivo"));
});

check("orientações respondem aos principais riscos", () => {
  const guidance = api.guidanceFor(80, {
    "q-pagamento": "yes",
    "q-documento-cedo": "yes",
    "q-link-desconhecido": "yes",
    "q-empresa-confirmada": "unknown",
    "q-vaga-oficial": "unknown"
  }, []);
  const titles = guidance.map((item) => item.title);
  assert.ok(titles.includes("Não pague para continuar"));
  assert.ok(titles.includes("Proteja documentos e dados"));
  assert.ok(titles.includes("Confira o destino do link"));
  assert.ok(titles.includes("Pause antes de responder"));
});

check("exemplo de vaga comum resulta em risco baixo", () => {
  elements["example-real"].click();
  assert.equal(elements.stamp.textContent, "Risco baixo");
  assert.ok(elements.result.classList.contains("show"));
  assert.ok(elements["guidance-list"].innerHTML.includes("Mantenha a conferência normal"));
});

check("exemplo com múltiplos sinais resulta em risco elevado sem declarar golpe", () => {
  elements["example-fake"].click();
  assert.equal(elements.stamp.textContent, "Risco elevado");
  assert.ok(elements["verdict-text"].innerHTML.includes("não declara"));
  assert.ok(!elements.stamp.textContent.toLowerCase().includes("golpe"));
});

check("resumo pode ser compartilhado e copiado", async () => {});
elements["share-btn"].click();
await Promise.resolve();
assert.ok(shared?.text.includes("Nível de atenção: risco elevado"));
assert.ok(shared.text.includes("não declara, sozinho, que a vaga é golpe"));
assert.ok(shared.text.includes("Orientações práticas:"));
elements["copy-btn"].click();
await Promise.resolve();
assert.ok(copied?.includes("Detector de vaga suspeita"));
checks += 1;
console.log(`ok ${checks} - conteúdo do resumo compartilhável`);

check("análise só pelo checklist funciona", () => {
  elements["clear-btn"].click();
  const paymentYes = elements.checklist.buttons.find(
    (button) => button.getAttribute("data-q") === "q-pagamento" && button.getAttribute("data-a") === "yes"
  );
  paymentYes.click();
  elements["analyze-btn"].click();
  assert.equal(elements.stamp.textContent, "Risco elevado");
  assert.ok(elements["signals-list"].innerHTML.includes("Pagamento solicitado ao candidato"));
});

check("arquivos separados e identidade própria", () => {
  assert.ok(html.includes('<link rel="stylesheet" href="style.css" />'));
  assert.ok(html.includes('<script src="script.js"></script>'));
  assert.ok(html.includes("Projeto independente vinculado ao ecossistema"));
  assert.ok(!html.includes("<style"));
  assert.ok(!/<script(?![^>]+src=)/.test(html));
});

check("layout móvel sem largura fixa estourando a tela", () => {
  assert.ok(html.includes('name="viewport"'));
  assert.ok(css.includes("* { box-sizing: border-box; }"));
  assert.ok(css.includes("@media (max-width: 560px)"));
  assert.ok(css.includes(".toggle { width: 100%; }"));
  assert.ok(css.includes(".toggle button { flex: 1 1 0; min-width: 0;"));
  assert.ok(css.includes("overflow-wrap: anywhere"));
  const fixedWidths = [...css.matchAll(/(?:^|[;{]\s*)width:\s*(\d+)px/g)].map((m) => Number(m[1]));
  assert.ok(fixedWidths.every((width) => width <= 360), `larguras fixas: ${fixedWidths.join(", ")}`);
});

check("índice heurístico e limite salarial são explicados sem acusação", () => {
  assert.ok(html.includes("índice de 0 a 100 é heurístico"));
  assert.ok(html.includes("sem representar uma probabilidade estatística de fraude"));
  assert.ok(readme.includes("não é uma probabilidade estatística de fraude"));
  assert.ok(readme.includes("R$ 4.500"));
  assert.ok(readme.includes("R$ 9.000"));
  assert.ok(readme.includes("referências contextuais aproximadas e heurísticas"));
  assert.ok(readme.includes("não são limites universais de salário"));
  const result = api.analyze("Salário de R$ 4.500, sem experiência, para atendimento remoto.");
  const salarySignal = result.signals.find((item) => item.title === "Salário alto demais para a exigência");
  assert.ok(salarySignal.explain.includes("R$ 4.500 e R$ 9.000"));
  assert.ok(salarySignal.explain.includes("referências contextuais aproximadas e heurísticas"));
  assert.ok(salarySignal.explain.includes("não limites universais de salário"));
  const juniorResult = api.analyze("Vaga para assistente iniciante com salário de R$ 9.000.");
  const juniorSignal = juniorResult.signals.find((item) => item.title === "Salário alto demais para a exigência");
  assert.ok(juniorSignal);
  assert.ok(juniorSignal.explain.includes("R$ 9.000"));
  assert.ok(!`${html}\n${js}\n${readme}`.toLowerCase().includes("empresa séria " + "publica"));
  assert.ok(!`${html}\n${js}\n${readme}`.toLowerCase().includes("material para " + "golpe"));
  assert.ok(html.includes("Nem toda empresa divulga vagas nesses canais"));
  assert.ok(html.includes("não encontrar o anúncio neles não comprova fraude"));
});

check("README completo e sem menções proibidas", () => {
  for (const term of ["Empresa", "Contato", "Descrição da vaga", "Processo seletivo", "Pagamentos", "Baixo", "Moderado", "Elevado", "Compartilhamento"]) {
    assert.ok(readme.toLowerCase().includes(term.toLowerCase()), term);
  }
  const forbidden = ["intelig" + "ência artificial", "intelig" + "encia artificial", "cop" + "ilot", "cloud" + "flare"];
  assert.ok(!forbidden.some((term) => `${html}\n${css}\n${js}\n${readme}`.toLowerCase().includes(term)));
  assert.ok(readme.includes("https://isabellyyvitoria.github.io/detector/"));
  assert.ok(readme.includes("testes automatizados foram executados com sucesso"));
  assert.ok(readme.includes("19 verificações aprovadas"));
});

console.log(`\n${checks} verificações aprovadas.`);
