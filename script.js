// Detector de vaga suspeita — análise do texto colado pela pessoa
(function () {
  "use strict";

  var textarea = document.getElementById("job-text");
  var analyzeBtn = document.getElementById("analyze-btn");
  var clearBtn = document.getElementById("clear-btn");
  var errorMsg = document.getElementById("error-msg");
  var result = document.getElementById("result");
  var scoreNum = document.getElementById("score-num");
  var stamp = document.getElementById("stamp");
  var meterFill = document.getElementById("meter-fill");
  var verdictText = document.getElementById("verdict-text");
  var signalsIntro = document.getElementById("signals-intro");
  var signalsList = document.getElementById("signals-list");
  var positivesBlock = document.getElementById("positives-block");
  var positivesList = document.getElementById("positives-list");
  var checklistBox = document.getElementById("checklist");
  var guidanceList = document.getElementById("guidance-list");
  var shareBtn = document.getElementById("share-btn");
  var copyBtn = document.getElementById("copy-btn");
  var copyFeedback = document.getElementById("copy-feedback");

  /* Tira acentos e caixa alta para comparar o texto com as regras.
     O mapa guarda a posição de cada letra no texto original, para o
     trecho exibido no relatório sair do lugar certo. */
  function normalizeWithMap(text) {
    var normalized = "";
    var map = [];
    for (var i = 0; i < text.length; i++) {
      var clean = text[i].toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
      for (var j = 0; j < clean.length; j++) {
        normalized += clean[j];
        map.push(i);
      }
    }
    return { text: normalized, map: map };
  }

  /* Cada regra: padrão no texto normalizado, peso no índice,
     título e explicação exibidos no relatório. */
  var RULES = [
    {
      id: "dinheiro",
      weight: 45,
      level: "bad",
      title: "Pede dinheiro do candidato",
      explain: "Taxa, depósito, PIX ou pagamento para começar a trabalhar é um sinal grave e pede interrupção até confirmar a oportunidade diretamente com a empresa por um canal oficial encontrado por você.",
      pattern: /(taxa|deposito|pix|transferencia|pagamento|pague|pagar|boleto)[^.\n]{0,60}(cadastro|inscricao|kit|material|treinamento|exame|uniforme|comecar|iniciar|garantir|reservar|vaga)|pague (a|o|uma|um|apenas)|taxa de (cadastro|inscricao|matricula)|investimento inicial|valor de r\$ ?\d+[^.\n]{0,40}(comecar|iniciar|kit|material)|(?:deposite|deposito de|faca um deposito|sinal de|transferencia de|pix de) ?r\$ ?\d|(?:custo|valor|exame admissional)[^.\n]{0,40}por conta do candidato|exame admissional[^.\n]{0,40}(pago|pix|pagamento)|taxa de r\$ ?\d|taxa[^.\n]{0,30}\b(pix|boleto)\b/
    },
    {
      id: "kit",
      weight: 35,
      level: "bad",
      title: "Exige comprar kit, curso ou equipamento",
      explain: "Comprar um kit, um curso ou um equipamento como condição para ser contratado é um padrão associado a fraudes de vaga. Quem contrata fornece as ferramentas de trabalho.",
      pattern: /(comprar|compre|adquirir|adquira|compra d[eo]|pagar pel[oa]|pagamento d[eo])[^.\n]{0,40}(kit|curso|equipamento|material|apostila|uniforme)|kit[^.\n]{0,40}(r\$|pago|pagamento|pix|comprar|adquirir)|curso obrigatorio[^.\n]{0,30}(pago|r\$)/
    },
    {
      id: "banco",
      weight: 40,
      level: "bad",
      title: "Pede dados bancários, senha ou código",
      explain: "Senha, código de verificação e dados bancários completos nunca fazem parte de um processo seletivo. Esse pedido serve para movimentar dinheiro ou abrir contas em seu nome.",
      pattern: /(senha|codigo de verificacao|codigo que (chegou|recebeu)|dados (pessoais e )?bancarios|numero do cartao|cvv|chave pix|conta bancaria)[^.\n]{0,50}(envie|mande|informe|passe|confirme|para)|(?:envie|enviar|mande|mandar|informe|informar|passe|preencha|forneca)[^.\n]{0,40}(senha|codigo de verificacao|dados (pessoais e )?bancarios|numero do cartao|chave pix)/
    },
    {
      id: "documento",
      weight: 25,
      level: "bad",
      title: "Pede foto de documento logo no início",
      explain: "Solicitações antecipadas de documentos podem aumentar a exposição ao uso indevido de dados pessoais. Antes de enviar, confirme a identidade da empresa, a finalidade da solicitação e a etapa do processo seletivo.",
      pattern: /(foto|imagem|copia|escaneie|envie|enviar|mande|mandar|informe|informar|passe|forneca)[^.\n]{0,40}\b(rg|cpf|cnh|documento|identidade)\b|documento com foto[^.\n]{0,30}(envie|mande|whatsapp)/
    },
    {
      id: "salario-facil",
      weight: 30,
      level: "bad",
      title: "Promessa de ganho fácil",
      explain: "\"Ganhe dinheiro de casa\", poucas horas por dia e renda alta sem exigência formam a isca clássica. Trabalho de verdade descreve função, rotina e requisitos, não só o ganho.",
      pattern: /ganhe (dinheiro|r\$|ate)|ganhando (muito )?dinheiro|renda extra|lucro garantido|dinheiro facil|\d+ ?h(oras)? por dia[^.\n]{0,40}(ganhe|r\$)|(?:trabalhe|trabalhando) (de casa|em casa|pelo celular)[^.\n]{0,40}(ganhe|ganhando|renda)|pelo celular[^.\n]{0,40}(ganhe|ganhando|renda extra)/
    },
    {
      id: "sem-entrevista",
      weight: 25,
      level: "bad",
      title: "Contratação sem processo seletivo",
      explain: "Promessa de contratação imediata, sem entrevista e sem análise de currículo, reduz o tempo para conferir empresa, contato e condições. Pause e confirme a oportunidade por um canal oficial antes de avançar; esse sinal isolado não comprova fraude.",
      pattern: /contratacao imediata|sem entrevista|comeca(r)? (hoje|amanha|imediatamente)|vaga garantida|aprovado sem|sem processo seletivo|sem analise de curriculo|selecionad[oa] sem|contratad[oa] sem|inicio imediato[^.\n]{0,30}sem/
    },
    {
      id: "urgencia",
      weight: 15,
      level: "mid",
      title: "Pressão e urgência artificial",
      explain: "\"Só hoje\", \"últimas vagas\" e \"responda agora\" são técnicas para impedir a conferência. Vaga legítima tem prazo de candidatura, não ultimato.",
      pattern: /ultimas vagas|ultimas \d+ vagas|so hoje|somente hoje|vagas limitadas|vagas encerrando|so restam \d+|responda (agora|imediatamente|ja)|nao perca|corre que|encerra hoje|ultima chance|apenas \d+ vagas restantes/
    },
    {
      id: "whatsapp",
      weight: 15,
      level: "mid",
      title: "Contato só por aplicativo de mensagem",
      explain: "Quando todo o contato é um número de WhatsApp ou Telegram, sem e-mail corporativo nem página oficial da vaga, não há como confirmar quem está do outro lado.",
      pattern: /(chama|chame|chamar|manda|mande|fala|fale|contato|interessados)[^.\n]{0,30}(whatsapp|whats|zap|telegram)|whatsapp[: ]*\(?\d{2}\)? ?9?\d{4}|(?:manda|mande|chama|chame)[^.\n]{0,25}(mensagem|no|para)[^.\n]{0,15}\(?\d{2}\)? ?9\d{4}[- ]?\d{4}/
    },
    {
      id: "link-curto",
      weight: 20,
      level: "mid",
      title: "Link encurtado ou domínio estranho",
      explain: "Link encurtado esconde o destino real. Antes de clicar ou preencher qualquer formulário, confira se o endereço pertence ao site oficial da empresa.",
      pattern: /(bit\.ly|tinyurl|encurtador|is\.gd|cutt\.ly|rebrand\.ly|t\.co\/|goo\.gl|shorturl|abre\.ai|linktr\.ee)/
    },
    {
      id: "app",
      weight: 25,
      level: "bad",
      title: "Pede para baixar ou instalar aplicativo",
      explain: "Instalar aplicativo desconhecido a pedido de um \"recrutador\" pode entregar o controle do celular. Processo seletivo acontece por e-mail, portal da empresa e entrevista, não por app avulso.",
      pattern: /(baixe|baixar|instale|instalar|download)[^.\n]{0,40}(aplicativo|app|programa|arquivo|apk)|\.apk/
    },
    {
      id: "email-generico",
      weight: 10,
      level: "mid",
      title: "E-mail de contato genérico",
      explain: "Gmail, Hotmail ou Outlook como contato de recrutamento pede uma confirmação adicional da identidade de quem recruta. Empresas pequenas podem usar e-mail genérico; isso, sozinho, não comprova fraude.",
      pattern: /[a-z0-9._%+-]+@(gmail|hotmail|outlook|yahoo|bol|uol)\.(com|com\.br)/
    },
    {
      id: "tarefas",
      weight: 40,
      level: "bad",
      title: "Tarefas remuneradas com recarga ou saldo",
      explain: "Avaliar produtos, curtir vídeos ou cumprir tarefas em plataforma que pede recarga de saldo é um padrão associado a fraudes: os primeiros valores até aparecem, e o prejuízo vem quando a pessoa deposita para liberar tarefas maiores.",
      pattern: /(avaliar|avaliando) (produtos|videos)|curtir (videos|posts)[^.\n]{0,40}(ganhe|dinheiro|r\$)|recarreg\w+ (o )?saldo|recarga de saldo|tarefas remuneradas|comissao por tarefa|plataforma de tarefas|saldo (na|da) plataforma/
    },
    {
      id: "link-dados",
      weight: 20,
      level: "mid",
      title: "Pede dados pessoais por link",
      explain: "Preencher dados pessoais em link recebido por mensagem, fora do site oficial da empresa, é o caminho usado para coletar documento e dados bancários. Confira o endereço antes de digitar qualquer dado.",
      pattern: /(clique|acesse|entre) (no|neste|nesse) link[^\n]{0,80}(dados|cadastro|preencha|informe)|preencha (seus|os) dados[^.\n]{0,40}(link|formulario)/
    },
    {
      id: "sem-experiencia-salario",
      weight: 0, /* calculado à parte, combinando salário e exigência */
      level: "bad",
      title: "Salário alto demais para a exigência",
      explain: "A combinação de salário e pouca exigência merece conferência. Os valores de R$ 4.500 e R$ 9.000 usados nesta regra são apenas referências contextuais aproximadas e heurísticas para chamar atenção, não limites universais de salário: compare função, experiência, jornada, região, regime de contratação e anúncios reais comparáveis antes de responder.",
      pattern: null
    }
  ];

  var POSITIVES = [
    {
      title: "CNPJ informado no anúncio",
      explain: "Permite conferir a existência e a situação da empresa em consulta pública.",
      points: 10,
      pattern: /cnpj[: ]*\d{2}\.?\d{3}\.?\d{3}\/?\d{4}-?\d{2}|\d{2}\.\d{3}\.\d{3}\/\d{4}-\d{2}/
    },
    {
      title: "E-mail com domínio próprio",
      explain: "Contato em domínio da empresa, e não em provedor gratuito, é um bom sinal de estrutura.",
      points: 8,
      pattern: /[a-z0-9._%+-]+@(?!gmail|hotmail|outlook|yahoo|bol|uol)[a-z0-9-]+\.(com\.br|com|org|net|io|tech|co)/
    },
    {
      title: "Regime de contratação claro",
      explain: "CLT, estágio com bolsa ou jovem aprendiz declarados indicam um anúncio feito dentro das regras.",
      points: 6,
      pattern: /\b(clt|estagio|jovem aprendiz|bolsa[- ]auxilio|vale[- ]transporte|vale[- ]refeicao|plano de saude)\b/
    },
    {
      title: "Requisitos e atividades descritos",
      explain: "Anúncio que detalha o que a pessoa vai fazer e o que precisa saber costuma ser de um processo real.",
      points: 6,
      pattern: /(requisitos|responsabilidades|atividades|atribuicoes|o que voce vai fazer|perfil desejado)/
    },
    {
      title: "Local de trabalho identificado",
      explain: "Cidade, bairro ou endereço da empresa permitem conferir se ela existe naquele lugar.",
      points: 5,
      pattern: /(santo andre|sao bernardo|sao caetano|diadema|maua|ribeirao pires|rio grande da serra|sao paulo|abc paulista|presencial em|hibrido em|endereco)/
    }
  ];

  var CATEGORIES = ["Empresa", "Contato", "Descrição da vaga", "Processo seletivo", "Pagamentos"];

  var QUESTIONS = [
    {
      id: "q-empresa-confirmada", category: "Empresa",
      text: "Você confirmou que a empresa existe por CNPJ, endereço ou página oficial?",
      hint: "Busque fora da conversa. Não encontrar de imediato não prova fraude, mas pede conferência.",
      titleYes: "Empresa confirmada por fonte independente", titleNo: "Empresa ainda não confirmada",
      explainYes: "CNPJ, endereço ou página oficial conferidos fora da conversa ajudam a confirmar a identidade da empresa.",
      explainNo: "A identidade da empresa ainda não foi confirmada. Isso não prova fraude; apenas mantém um ponto importante em aberto.",
      yes: -10, no: 8
    },
    {
      id: "q-vaga-oficial", category: "Empresa",
      text: "A vaga aparece no site oficial da empresa ou em um portal conhecido?",
      hint: "Confira na página de carreiras, não apenas no link recebido.",
      titleYes: "Vaga localizada em canal oficial", titleNo: "Vaga não localizada em canal oficial",
      explainYes: "Encontrar a mesma oportunidade em canal oficial reforça a credibilidade do anúncio.",
      explainNo: "Não localizar a vaga pode acontecer em empresas pequenas, mas a confirmação por canal oficial continua necessária.",
      yes: -12, no: 10
    },
    {
      id: "q-contato-identificavel", category: "Contato",
      text: "Quem recruta se identificou com nome, cargo e contato corporativo?",
      hint: "E-mail com domínio da empresa ou perfil profissional verificável.",
      titleYes: "Contato de recrutamento identificável", titleNo: "Contato de recrutamento não identificado",
      explainYes: "Nome, cargo e contato corporativo permitem confirmar quem conduz o processo.",
      explainNo: "Sem identificação verificável, fica mais difícil saber quem está do outro lado. Isso, sozinho, não confirma fraude.",
      yes: -8, no: 8
    },
    {
      id: "q-so-mensagem", category: "Contato",
      text: "Todo o contato acontece somente por WhatsApp, Telegram ou rede social?",
      hint: "Sem e-mail corporativo, página da vaga ou outro canal oficial.",
      titleYes: "Contato restrito a aplicativo de mensagem", titleNo: "Há outro canal de contato",
      explainYes: "Quando não existe canal oficial alternativo, a identidade de quem recruta fica mais difícil de confirmar.",
      explainNo: "Ter um canal oficial além da conversa facilita a conferência da oportunidade.",
      yes: 14, no: 0
    },
    {
      id: "q-link-desconhecido", category: "Contato",
      text: "Enviaram link encurtado ou de domínio que você não reconhece para cadastro ou dados?",
      hint: "Confira o endereço completo antes de clicar ou preencher qualquer campo.",
      titleYes: "Link encurtado ou domínio não reconhecido", titleNo: "Nenhum link desconhecido informado",
      explainYes: "Link que esconde o destino pode levar a formulário falso ou coleta indevida de dados.",
      explainNo: "Não foi informado link desconhecido para cadastro ou envio de dados.",
      yes: 16, no: 0
    },
    {
      id: "q-descricao-clara", category: "Descrição da vaga",
      text: "A descrição informa atividades, requisitos, regime de contratação e local ou formato de trabalho?",
      hint: "Detalhes coerentes ajudam a comparar a vaga com oportunidades reais da função.",
      titleYes: "Descrição detalhada e coerente", titleNo: "Descrição incompleta ou pouco clara",
      explainYes: "Atividades, requisitos e condições claras são sinais de um anúncio preparado com cuidado.",
      explainNo: "Descrição vaga pode ser apenas um anúncio mal feito, mas dificulta avaliar se a proposta faz sentido.",
      yes: -8, no: 6
    },
    {
      id: "q-promessa", category: "Descrição da vaga",
      text: "Há promessa de ganho alto com pouca exigência, poucas horas ou resultado garantido?",
      hint: "Compare salário e exigências com anúncios reais da mesma função e região.",
      titleYes: "Promessa de ganho desproporcional", titleNo: "Sem promessa de ganho desproporcional",
      explainYes: "Ganho alto combinado com pouca exigência é uma isca frequente para apressar a resposta.",
      explainNo: "Não foi informada promessa de ganho incompatível com a função.",
      yes: 24, no: 0
    },
    {
      id: "q-entrevista", category: "Processo seletivo",
      text: "Houve entrevista ou conversa com uma pessoa identificável da empresa?",
      hint: "Nome, cargo e canal corporativo de quem participou.",
      titleYes: "Entrevista com pessoa identificável", titleNo: "Ainda sem entrevista identificável",
      explainYes: "Uma etapa com pessoa identificável torna o processo mais verificável.",
      explainNo: "Ainda não ter entrevista é comum no início e não prova fraude; o ponto é não avançar para dados ou pagamentos sem processo formal.",
      yes: -10, no: 8
    },
    {
      id: "q-sem-processo", category: "Processo seletivo",
      text: "Prometeram contratação ou aprovação sem entrevista e sem análise de currículo?",
      hint: "Pressa para aceitar antes de qualquer etapa formal.",
      titleYes: "Contratação prometida sem processo seletivo", titleNo: "Sem promessa de contratação imediata",
      explainYes: "Aprovação sem etapas impede a conferência e cria urgência artificial.",
      explainNo: "Não foi informada promessa de aprovação sem processo seletivo.",
      yes: 24, no: 0
    },
    {
      id: "q-documento-cedo", category: "Processo seletivo",
      text: "Pediram documento, dados bancários, senha ou código antes de proposta formal?",
      hint: "Documento de admissão depois de aprovação e contrato é diferente.",
      titleYes: "Documento ou dado sensível pedido cedo demais", titleNo: "Sem pedido antecipado de documento ou dado sensível",
      explainYes: "Documento, dado bancário, senha ou código antes de proposta formal pode ser usado em fraudes em seu nome.",
      explainNo: "Não foi informado pedido antecipado de documento ou dado sensível.",
      yes: 30, no: 0
    },
    {
      id: "q-pagamento", category: "Pagamentos",
      text: "Pediram pagamento de taxa, kit, curso, exame, material ou qualquer valor para continuar?",
      hint: "Vale PIX, boleto, transferência ou compra obrigatória em qualquer etapa.",
      titleYes: "Pagamento solicitado ao candidato", titleNo: "Nenhum pagamento solicitado",
      explainYes: "Pedido de pagamento para participar do processo ou começar a trabalhar pede interrupção e confirmação direta com a empresa por um canal oficial encontrado por você.",
      explainNo: "Não foi informado pedido de pagamento ao candidato.",
      yes: 45, no: 0
    },
    {
      id: "q-recarga", category: "Pagamentos",
      text: "Pediram recarga de saldo ou depósito para liberar tarefas, comissões ou saques?",
      hint: "Inclui plataformas de avaliação, curtidas ou tarefas remuneradas.",
      titleYes: "Recarga ou depósito para liberar ganhos", titleNo: "Sem pedido de recarga ou depósito",
      explainYes: "Depositar para liberar tarefa ou saque é um padrão associado a prejuízos financeiros.",
      explainNo: "Não foi informado pedido de recarga ou depósito para liberar ganhos.",
      yes: 40, no: 0
    }
  ];

  var state = {
    baseScore: 0,
    floor: 0,
    signals: [],
    positives: [],
    answers: {},
    analyzed: false
  };

  function checklistContributions(answers) {
    var contributions = [];
    QUESTIONS.forEach(function (q) {
      var answer = answers[q.id];
      if (answer !== "yes" && answer !== "no") return;
      var points = answer === "yes" ? q.yes : q.no;
      if (points === 0) return;
      contributions.push({
        id: q.id,
        category: q.category,
        title: answer === "yes" ? q.titleYes : q.titleNo,
        explain: answer === "yes" ? q.explainYes : q.explainNo,
        points: points,
        weight: Math.abs(points),
        level: points >= 24 ? "bad" : points > 0 ? "mid" : "good",
        snippet: "Checklist · " + q.category + " · " + (points > 0 ? "+" : "−") + Math.abs(points) + " pontos"
      });
    });
    return contributions;
  }

  function guidanceFor(score, answers, signals) {
    var guidance = [];
    function add(title, text) {
      if (!guidance.some(function (item) { return item.title === title; })) {
        guidance.push({ title: title, text: text });
      }
    }
    if (answers["q-pagamento"] === "yes" || answers["q-recarga"] === "yes") {
      add("Não pague para continuar", "Interrompa qualquer taxa, compra obrigatória, recarga ou depósito e confirme a vaga diretamente com a empresa por um canal oficial encontrado por você.");
    }
    if (answers["q-documento-cedo"] === "yes") {
      add("Proteja documentos e dados", "Não envie foto de documento, dados bancários, senha ou código antes de entrevista, proposta formal e contrato verificável.");
    }
    if (answers["q-empresa-confirmada"] !== "yes" || answers["q-vaga-oficial"] !== "yes") {
      add("Confirme empresa e oportunidade", "Procure CNPJ, endereço e, quando houver, página de carreiras ou a mesma vaga fora da conversa. Nem toda empresa divulga oportunidades na própria página, e a ausência do anúncio não comprova fraude; ainda assim, esclareça a identidade da empresa e da vaga antes de avançar.");
    }
    if (answers["q-contato-identificavel"] !== "yes" || answers["q-so-mensagem"] === "yes") {
      add("Identifique quem recruta", "Peça nome, cargo e e-mail corporativo e confirme essas informações no site ou perfil oficial da empresa.");
    }
    if (answers["q-link-desconhecido"] === "yes") {
      add("Confira o destino do link", "Não preencha dados em endereço encurtado ou desconhecido. Acesse o site oficial digitando o endereço ou usando um canal já conhecido.");
    }
    if (answers["q-descricao-clara"] !== "yes" || answers["q-promessa"] === "yes") {
      add("Compare a proposta com o mercado", "Confira atividades, requisitos, regime e salário em anúncios reais da mesma função e região antes de responder.");
    }
    if (score >= 55) {
      add("Pause antes de responder", "O conjunto de sinais pede atenção elevada. Não avance com dados ou dinheiro até confirmar a empresa por fora. Se já enviou dinheiro ou documento, procure seu banco e registre um boletim de ocorrência.");
    } else if (score >= 25) {
      add("Esclareça os pontos em aberto", "O nível moderado indica conferências importantes antes da candidatura, não uma conclusão definitiva sobre a vaga.");
    } else {
      add("Mantenha a conferência normal", "O nível baixo não garante legitimidade. Continue confirmando empresa, vaga e contato pelos canais oficiais.");
    }
    add("Guarde as evidências", "Salve anúncio, mensagens, links e identificação de quem fez contato. Isso ajuda a comparar informações e, se necessário, denunciar.");
    return guidance;
  }

  function extractSnippet(original, map, match) {
    var startIdx = Math.max(0, match.index - 10);
    var endIdx = Math.min(map.length - 1, match.index + match[0].length + 9);
    var start = map[startIdx];
    var end = map[endIdx] + 1;
    var snippet = original.slice(start, end).replace(/\s+/g, " ").trim();
    if (snippet.length > 90) snippet = snippet.slice(0, 90) + "…";
    return snippet;
  }

  function highestSalary(normalized) {
    var max = 0;
    function consider(value) { if (!isNaN(value) && value > max) max = value; }
    var m;
    /* "6 mil reais", "R$ 5 mil": só conta o "mil" ligado a dinheiro */
    var reMil = /(\d+(?:[.,]\d+)?)\s*mil(?:\s*reais)?/g;
    while ((m = reMil.exec(normalized)) !== null) {
      var around = normalized.slice(Math.max(0, m.index - 14), m.index + m[0].length + 14);
      if (/(r\$|salario|ganhe|reais|mensal|por mes)/.test(around)) {
        consider(parseFloat(m[1].replace(",", ".")) * 1000);
      }
    }
    var re = /r\$\s?(\d{1,3}(?:\.\d{3})*(?:,\d{2})?|\d+(?:,\d{2})?)|(\d{1,3}(?:\.\d{3})*(?:,\d{2})?|\d+)\s*reais/g;
    while ((m = re.exec(normalized)) !== null) {
      consider(parseFloat((m[1] || m[2]).replace(/\./g, "").replace(",", ".")));
    }
    return max;
  }

  /* Aviso legítimo ("não cobramos taxa") e documento da admissão, depois
     de aprovação e contrato, não são, isoladamente, sinal de fraude. */
  var EXEMPTIBLE = { dinheiro: 1, kit: 1, banco: 1, documento: 1, app: 1, tarefas: 1, "link-dados": 1, "sem-entrevista": 1 };
  function isExempt(rule, normalized, match) {
    if (!EXEMPTIBLE[rule.id]) return false;
    var before = normalized.slice(Math.max(0, match.index - 80), match.index);
    /* A negação precisa estar ligada direto ao pedido: "não cobramos
       taxa" isenta, "não precisa de experiência, pague a taxa" não. */
    if (/(nao|nunca|jamais|nem)\s*$/.test(before)) return true;
    if (/(nao|nunca|jamais|nem)\s+(cobramos|pedimos|solicitamos|exigimos|cobra|pede|pague|envie|mande|compre|baixe|instale|deposite|faca|realize|efetue)(\s+[a-z]+){0,3}\s*$/.test(before)) return true;
    if (/(nao|nunca)\s+(e\s+)?(necessario|preciso|precisa)\s*$/.test(before)) return true;
    if (/(sem necessidade de|nao ha necessidade de)\s*$/.test(before)) return true;
    if (/(nao|nunca)\s+(ha|existe)\s+(cobranca|taxa|pagamento|custo)(\s+[a-z]+){0,2}\s*$/.test(before)) return true;
    if (rule.id === "documento" || rule.id === "banco") {
      var around = normalized.slice(Math.max(0, match.index - 100), match.index + match[0].length + 100);
      if (/(apos a aprovacao|apos aprovacao|contrato assinado|assinatura do contrato|folha de pagamento|processo seletivo concluido|na admissao|etapa de admissao|proposta formal|apos a contratacao)/.test(around)) return true;
    }
    /* "Contratação imediata após entrevista" é processo normal;
       o sinal é contratar sem etapa nenhuma. */
    if (rule.id === "sem-entrevista" && /^(contratacao imediata|inicio imediato)/.test(match[0])) {
      var near = normalized.slice(match.index, match.index + match[0].length + 60);
      if (/(apos|depois d[ae])[^.\n]{0,30}(entrevista|processo seletivo|analise de curriculo)/.test(near)) return true;
    }
    return false;
  }
  function findMatch(rule, normalized) {
    var re = new RegExp(rule.pattern.source, "g");
    var match;
    while ((match = re.exec(normalized)) !== null) {
      if (!isExempt(rule, normalized, match)) return match;
      if (match[0].length === 0) re.lastIndex++;
    }
    return null;
  }

  function analyze(text) {
    var norm = normalizeWithMap(text);
    var normalized = norm.text;
    var signals = [];
    var positives = [];
    var score = 0;

    RULES.forEach(function (rule) {
      if (!rule.pattern) return;
      var match = findMatch(rule, normalized);
      if (match) {
        signals.push({
          title: rule.title,
          explain: rule.explain,
          level: rule.level,
          weight: rule.weight,
          snippet: extractSnippet(text, norm.map, match)
        });
        score += rule.weight;
      }
    });

    /* Salário alto + pouca exigência. R$ 4.500 e R$ 9.000 são apenas
       referências contextuais aproximadas para destacar possível desproporção;
       não são limites universais nem prova de fraude. */
    var salary = highestSalary(normalized);
    var lowRequirement = /(sem experiencia|nao precisa (de )?experiencia|nao exige experiencia|experiencia nao (e )?necessaria|sem exigencia|qualquer pessoa|apenas celular|so precisa de um celular|primeiro emprego)/.test(normalized);
    if (salary >= 4500 && lowRequirement) {
      var rule = RULES[RULES.length - 1];
      signals.push({
        title: rule.title,
        explain: rule.explain,
        level: rule.level,
        weight: 25,
        snippet: "salário de R$ " + salary.toLocaleString("pt-BR") + " sem exigência de experiência"
      });
      score += 25;
    } else if (salary >= 9000 && /(iniciante|junior|auxiliar|assistente|estagio|aprendiz)/.test(normalized)) {
      var rule2 = RULES[RULES.length - 1];
      signals.push({
        title: rule2.title,
        explain: rule2.explain,
        level: rule2.level,
        weight: 20,
        snippet: "salário de R$ " + salary.toLocaleString("pt-BR") + " para função iniciante"
      });
      score += 20;
    }

    /* Excesso de caixa alta */
    var letters = text.replace(/[^A-Za-zÀ-ÿ]/g, "");
    var upper = text.replace(/[^A-ZÀ-Þ]/g, "");
    if (letters.length > 120 && upper.length / letters.length > 0.45) {
      signals.push({
        title: "Texto quase todo em caixa alta",
        explain: "Caixa alta em excesso pode acompanhar mensagem copiada e disparada em massa. É um ponto para conferir com mais cuidado, não uma prova isolada de fraude.",
        level: "mid",
        weight: 8,
        snippet: Math.round((upper.length / letters.length) * 100) + "% do texto em letras maiúsculas"
      });
      score += 8;
    }

    POSITIVES.forEach(function (pos) {
      if (pos.pattern.test(normalized)) {
        positives.push(pos);
        score -= pos.points;
      }
    });

    signals.sort(function (a, b) { return b.weight - a.weight; });
    /* Sinal grave não é anulado por ponto a favor: CNPJ e e-mail também
       aparecem em anúncio falso, então o índice tem um piso. */
    var maxWeight = signals.reduce(function (acc, item) {
      return Math.max(acc, item.level === "bad" ? item.weight : 0);
    }, 0);
    var floor = maxWeight >= 40 ? 60 : maxWeight >= 30 ? 35 : maxWeight >= 25 ? 28 : 0;
    return { score: score, signals: signals, positives: positives, floor: floor };
  }

  function currentScore() {
    var total = state.baseScore;
    var floor = state.floor || 0;
    checklistContributions(state.answers).forEach(function (item) { total += item.points; });
    if (state.answers["q-pagamento"] === "yes") floor = Math.max(floor, 60);
    if (state.answers["q-recarga"] === "yes") floor = Math.max(floor, 55);
    if (state.answers["q-documento-cedo"] === "yes") floor = Math.max(floor, 45);
    total = Math.max(0, Math.min(100, Math.round(total)));
    return Math.max(total, floor);
  }

  function verdictFor(score) {
    if (score >= 55) {
      return {
        level: "danger",
        stamp: "Risco elevado",
        text: "O conjunto de sinais pede <strong>atenção elevada</strong>. Pause antes de enviar documento, dado pessoal ou dinheiro e confirme a empresa por um canal oficial encontrado por você. Este resultado não declara, sozinho, que a vaga é golpe."
      };
    }
    if (score >= 25) {
      return {
        level: "warn",
        stamp: "Risco moderado",
        text: "Há pontos que merecem <strong>conferência antes de avançar</strong>. Confirme empresa, vaga e contato pelos canais oficiais e esclareça as informações que faltam. Uma característica isolada não confirma fraude."
      };
    }
    return {
      level: "ok",
      stamp: "Risco baixo",
      text: "Poucos sinais de alerta foram encontrados nas informações fornecidas. Isso <strong>não garante que a vaga é legítima</strong>: mantenha a conferência normal da empresa e nunca pague para trabalhar."
    };
  }

  function renderScore() {
    var score = currentScore();
    var verdict = verdictFor(score);
    scoreNum.textContent = score;
    scoreNum.style.color = verdict.level === "danger" ? "var(--danger)"
      : verdict.level === "warn" ? "var(--warn)" : "var(--ok)";
    stamp.textContent = verdict.stamp;
    stamp.className = "stamp " + verdict.level;
    meterFill.style.width = score + "%";
    meterFill.className = "meter-fill " + verdict.level;
    verdictText.innerHTML = verdict.text;
  }

  function escapeHTML(text) {
    return String(text).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  }

  function signalHTML(item, isPositive) {
    var badge = isPositive ? "✓" : (item.level === "bad" ? "!" : "?");
    var cls = isPositive ? "good" : item.level;
    var html = '<div class="signal ' + cls + '">'
      + '<div class="badge" aria-hidden="true">' + badge + "</div>"
      + "<div><h3>" + escapeHTML(item.title) + "</h3><p>" + escapeHTML(item.explain) + "</p>";
    if (item.snippet) {
      html += '<span class="found">“' + escapeHTML(item.snippet) + "”</span>";
    }
    html += "</div></div>";
    return html;
  }

  function renderReport() {
    var contributions = checklistContributions(state.answers);
    var alertItems = state.signals.concat(contributions.filter(function (item) { return item.points > 0; }));
    var positiveItems = state.positives.map(function (item) {
      return {
        title: item.title,
        explain: item.explain,
        points: -item.points,
        weight: item.points,
        snippet: "Texto · −" + item.points + " pontos"
      };
    }).concat(contributions.filter(function (item) { return item.points < 0; }));
    alertItems.sort(function (a, b) { return b.weight - a.weight; });
    positiveItems.sort(function (a, b) { return b.weight - a.weight; });

    if (alertItems.length === 0) {
      signalsIntro.textContent = "Nenhum sinal de alerta foi identificado nas respostas e no texto fornecidos. Informações não respondidas ou marcadas como “Não sei” não aumentaram o índice.";
      signalsList.innerHTML = '<p class="empty-note">Nenhum sinal de alerta identificado. Continue conferindo a empresa pelos canais oficiais.</p>';
    } else {
      signalsIntro.textContent = alertItems.length === 1
        ? "Um fator aumentou o nível de atenção. Veja o motivo e quanto ele pesou:"
        : alertItems.length + " fatores aumentaram o nível de atenção, do maior para o menor peso:";
      signalsList.innerHTML = alertItems.map(function (item) { return signalHTML(item, false); }).join("");
    }

    if (positiveItems.length === 0) {
      positivesBlock.style.display = "none";
      positivesList.innerHTML = "";
    } else {
      positivesBlock.style.display = "";
      positivesList.innerHTML = positiveItems.map(function (item) { return signalHTML(item, true); }).join("");
    }

    var score = currentScore();
    guidanceList.innerHTML = guidanceFor(score, state.answers, alertItems).map(function (item) {
      return "<li><strong>" + escapeHTML(item.title) + ".</strong> " + escapeHTML(item.text) + "</li>";
    }).join("");
    renderScore();
  }

  function renderQuestions() {
    checklistBox.innerHTML = CATEGORIES.map(function (category) {
      var questions = QUESTIONS.filter(function (q) { return q.category === category; });
      return '<fieldset class="check-group"><legend>' + escapeHTML(category) + "</legend>"
        + questions.map(function (q) {
          return '<div class="question">'
            + "<p>" + escapeHTML(q.text) + "<small>" + escapeHTML(q.hint) + "</small></p>"
            + '<div class="toggle" role="group" aria-label="' + escapeHTML(q.text) + '">'
            + '<button type="button" data-q="' + q.id + '" data-a="yes" aria-pressed="' + (state.answers[q.id] === "yes") + '">Sim</button>'
            + '<button type="button" data-q="' + q.id + '" data-a="no" aria-pressed="' + (state.answers[q.id] === "no") + '">Não</button>'
            + '<button type="button" data-q="' + q.id + '" data-a="unknown" aria-pressed="' + (state.answers[q.id] === "unknown") + '">Não sei</button>'
            + "</div></div>";
        }).join("")
        + "</fieldset>";
    }).join("");

    var buttons = checklistBox.querySelectorAll("button");
    buttons.forEach(function (btn) {
      btn.addEventListener("click", function () {
        var qid = btn.getAttribute("data-q");
        var answer = btn.getAttribute("data-a");
        if (state.answers[qid] === answer) delete state.answers[qid];
        else state.answers[qid] = answer;
        buttons.forEach(function (b) {
          if (b.getAttribute("data-q") === qid) {
            b.setAttribute("aria-pressed", state.answers[qid] === b.getAttribute("data-a") ? "true" : "false");
          }
        });
        if (state.analyzed) renderReport();
      });
    });
  }

  function runAnalysis() {
    var text = textarea.value.trim();
    var answered = QUESTIONS.some(function (q) { return state.answers[q.id]; });
    if (!answered && text.length < 15) {
      errorMsg.textContent = "Responda pelo menos um item do checklist ou cole o texto completo da vaga para analisar.";
      errorMsg.classList.add("show");
      result.classList.remove("show");
      state.analyzed = false;
      checklistBox.querySelector("button").focus();
      return;
    }
    if (text.length > 0 && text.length < 15) {
      errorMsg.textContent = "O texto está muito curto para uma leitura confiável. Complete o anúncio ou apague o texto para analisar somente pelo checklist.";
      errorMsg.classList.add("show");
      result.classList.remove("show");
      state.analyzed = false;
      textarea.focus();
      return;
    }
    errorMsg.classList.remove("show");
    var outcome = text ? analyze(text) : { score: 0, signals: [], positives: [], floor: 0 };
    state.baseScore = outcome.score;
    state.floor = outcome.floor;
    state.signals = outcome.signals;
    state.positives = outcome.positives;
    state.analyzed = true;
    renderReport();
    copyFeedback.textContent = "";
    result.classList.add("show");
    var reduceMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    result.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "start" });
  }

  analyzeBtn.addEventListener("click", runAnalysis);

  /* Texto alterado depois da análise: o resultado antigo sai de cena
     para não ser lido como se fosse do texto novo. */
  textarea.addEventListener("input", function () {
    if (!state.analyzed) return;
    state.analyzed = false;
    result.classList.remove("show");
    errorMsg.textContent = "O texto foi alterado. Toque em Analisar vaga para atualizar o resultado.";
    errorMsg.classList.add("show");
  });

  clearBtn.addEventListener("click", function () {
    textarea.value = "";
    errorMsg.classList.remove("show");
    result.classList.remove("show");
    copyFeedback.textContent = "";
    state.analyzed = false;
    state.baseScore = 0;
    state.floor = 0;
    state.signals = [];
    state.positives = [];
    state.answers = {};
    renderQuestions();
    checklistBox.querySelector("button").focus();
  });

  var EXAMPLE_FAKE = [
    "VAGA URGENTE!!! Trabalhe de casa pelo celular e ganhe R$ 4.800 por mês, sem experiência, apenas 2h por dia!",
    "Contratação imediata, sem entrevista. Últimas vagas, só hoje!",
    "Interessados chama no WhatsApp (11) 98765-4321. Para garantir sua vaga, pague a taxa de cadastro de R$ 89,90 via PIX e envie foto do RG e CPF e compre o kit de trabalho para começar.",
    "Não perca essa oportunidade, responda agora!"
  ].join("\n\n");

  var EXAMPLE_REAL = [
    "Analista de Suporte Júnior — São Bernardo do Campo (híbrido)",
    "Empresa de tecnologia com sede no ABC Paulista contrata analista de suporte júnior, regime CLT.",
    "Atividades: atendimento a usuários, registro de chamados, apoio em redes e manutenção de estações de trabalho.",
    "Requisitos: curso técnico em Redes de Computadores ou área correlata, conhecimento básico de Windows e redes, boa comunicação.",
    "Benefícios: vale-transporte, vale-refeição e plano de saúde.",
    "Candidaturas pelo e-mail rh@empresaexemplo.com.br ou pela página de carreiras no site oficial. CNPJ 12.345.678/0001-90."
  ].join("\n\n");

  document.getElementById("example-fake").addEventListener("click", function () {
    textarea.value = EXAMPLE_FAKE;
    state.answers = {
      "q-empresa-confirmada": "unknown",
      "q-vaga-oficial": "no",
      "q-contato-identificavel": "no",
      "q-so-mensagem": "yes",
      "q-link-desconhecido": "unknown",
      "q-descricao-clara": "no",
      "q-promessa": "yes",
      "q-entrevista": "no",
      "q-sem-processo": "yes",
      "q-documento-cedo": "yes",
      "q-pagamento": "yes",
      "q-recarga": "no"
    };
    renderQuestions();
    runAnalysis();
  });
  document.getElementById("example-real").addEventListener("click", function () {
    textarea.value = EXAMPLE_REAL;
    state.answers = {
      "q-empresa-confirmada": "yes",
      "q-vaga-oficial": "yes",
      "q-contato-identificavel": "yes",
      "q-so-mensagem": "no",
      "q-link-desconhecido": "no",
      "q-descricao-clara": "yes",
      "q-promessa": "no",
      "q-entrevista": "unknown",
      "q-sem-processo": "no",
      "q-documento-cedo": "no",
      "q-pagamento": "no",
      "q-recarga": "no"
    };
    renderQuestions();
    runAnalysis();
  });

  function buildSummary() {
    var score = currentScore();
    var verdict = verdictFor(score);
    var contributions = checklistContributions(state.answers);
    var alertItems = state.signals.concat(contributions.filter(function (item) { return item.points > 0; }));
    var positiveItems = state.positives.concat(contributions.filter(function (item) { return item.points < 0; }));
    var lines = [
      "Detector de vaga suspeita",
      "Nível de atenção: " + verdict.stamp.toLowerCase() + " (índice heurístico " + score + "/100; não é probabilidade estatística de fraude)",
      "",
      "Este resultado organiza sinais de alerta e não declara, sozinho, que a vaga é golpe. Ausência de informação e uma característica isolada não provam fraude.",
      ""
    ];
    if (alertItems.length) {
      lines.push("Fatores que aumentaram a atenção:");
      alertItems.forEach(function (item) { lines.push("- " + item.title + ": " + item.explain); });
    } else {
      lines.push("Nenhum sinal de alerta foi identificado nas informações fornecidas.");
    }
    if (positiveItems.length) {
      lines.push("");
      lines.push("Pontos que pesam a favor:");
      positiveItems.forEach(function (item) { lines.push("- " + item.title + ": " + item.explain); });
    }
    var unknown = QUESTIONS.filter(function (q) { return state.answers[q.id] === "unknown"; });
    if (unknown.length) {
      lines.push("");
      lines.push("Ainda vale conferir:");
      unknown.forEach(function (q) { lines.push("- " + q.category + ": " + q.text); });
    }
    lines.push("");
    lines.push("Orientações práticas:");
    guidanceFor(score, state.answers, alertItems).forEach(function (item) {
      lines.push("- " + item.title + ": " + item.text);
    });
    lines.push("");
    lines.push("Projeto independente vinculado ao ecossistema do TIABC Vagas.");
    return lines.join("\n");
  }

  function showFeedback(message) {
    copyFeedback.textContent = message;
    setTimeout(function () { copyFeedback.textContent = ""; }, 3500);
  }

  function copySummary() {
    var summary = buildSummary();
    function fallback() {
      var ta = document.createElement("textarea");
      ta.value = summary;
      ta.setAttribute("readonly", "");
      ta.style.position = "fixed";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      var ok = false;
      try { ok = document.execCommand("copy"); } catch (e) { ok = false; }
      document.body.removeChild(ta);
      showFeedback(ok ? "Resumo copiado." : "Não foi possível copiar automaticamente.");
    }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(summary).then(function () { showFeedback("Resumo copiado."); }, fallback);
    } else {
      fallback();
    }
  }

  copyBtn.addEventListener("click", function () {
    if (state.analyzed) copySummary();
  });

  shareBtn.addEventListener("click", function () {
    if (!state.analyzed) return;
    var summary = buildSummary();
    if (navigator.share) {
      navigator.share({ title: "Detector de vaga suspeita", text: summary }).then(function () {
        showFeedback("Resumo compartilhado.");
      }, function (error) {
        if (!error || error.name !== "AbortError") copySummary();
      });
    } else {
      copySummary();
    }
  });

  renderQuestions();

  /* Funções puras expostas para testes automatizados do projeto. */
  window.DetectorVagaSuspeita = {
    analyze: analyze,
    verdictFor: verdictFor,
    checklistContributions: checklistContributions,
    guidanceFor: guidanceFor,
    questions: QUESTIONS
  };
})();
