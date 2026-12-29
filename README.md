# Detector de vaga suspeita

Ferramenta interativa para conferir uma oportunidade de trabalho antes de enviar documento, dado pessoal ou dinheiro.

O **Detector de vaga suspeita** é um projeto independente vinculado ao ecossistema do [TIABC Vagas](https://tiabcvagas.com.br), com identidade própria. Ele foi pensado principalmente para estudantes, iniciantes e pessoas em busca da primeira oportunidade, que muitas vezes recebem anúncios por mensagem, rede social ou grupo e ainda não têm referência para avaliar o que faz parte de um processo seletivo legítimo.

A pessoa responde a um checklist e pode colar o texto do anúncio ou da mensagem recebida. A ferramenta organiza sinais de alerta, pontos que pesam a favor, informações ainda não confirmadas e orientações práticas, apresentando um nível de atenção **baixo, moderado ou elevado**.

> O resultado não declara que uma vaga é golpe. Ausência de informação e uma característica isolada, sozinhas, não provam fraude.

<div align="center">

<img src="assets/previa.svg" alt="Faixa de apresentação do Detector de vaga suspeita" width="760" />

</div>

## Demonstração

**[▶ Acessar o Detector de vaga suspeita](https://isabellyyvitoria.github.io/detector/)**

---

## 01. Visão geral

| Informações | Detalhes |
| --- | --- |
| Projeto | Detector de vaga suspeita |
| Categoria | Ferramenta interativa de conferência |
| Segmento | Segurança da informação e empregabilidade |
| Finalidade | Ajudar a reconhecer e conferir sinais de alerta em vagas |
| Formato | Aplicação web responsiva |
| Desenvolvedora | Isabelly Santos |
| Status | Publicado |

## 02. Problema identificado

Anúncios falsos costumam imitar uma vaga comum, mas podem reunir marcas como pedido de pagamento, promessa de ganho alto para pouca exigência, pressão para decidir rápido, contato sem identificação verificável e solicitação de documento antes de qualquer proposta formal.

Ao mesmo tempo, uma empresa pequena pode ter um anúncio simples, não aparecer imediatamente em uma busca ou usar canais informais sem que isso, isoladamente, confirme fraude. Também é possível que um anúncio bem escrito copie dados de uma empresa real.

Por isso, a ferramenta não trabalha com uma resposta automática definitiva. Ela ajuda a pessoa a separar o que foi observado, o que pesa a favor, o que ainda falta confirmar e quais cuidados tomar antes de continuar.

## 03. Objetivo do projeto

Desenvolver uma conferência guiada, simples de usar pelo celular, que:

* organize a avaliação em empresa, contato, descrição da vaga, processo seletivo e pagamentos;
* identifique sinais de alerta no checklist e no texto do anúncio;
* explique por que cada fator aumentou ou reduziu o nível de atenção;
* trate “Não sei” como informação pendente, sem aumentar o risco;
* apresente orientações práticas para confirmar a empresa e proteger dados pessoais;
* gere um resumo compartilhável para ajudar outras pessoas que receberam a mesma oportunidade;
* oriente interromper e confirmar qualquer pedido de pagamento antes de avançar.

## 04. Como funciona

### 1. Checklist interativo

O checklist é dividido em cinco áreas:

| Área | O que é conferido |
| --- | --- |
| Empresa | Existência confirmada por CNPJ, endereço ou página oficial e presença da vaga em canal oficial |
| Contato | Identificação de quem recruta, canal utilizado e links enviados |
| Descrição da vaga | Atividades, requisitos, regime, local ou formato de trabalho e promessas de ganho |
| Processo seletivo | Entrevista, etapas de seleção e momento em que documentos ou dados são pedidos |
| Pagamentos | Taxa, kit, curso, exame, material, recarga de saldo ou depósito para liberar ganhos |

Cada item pode ser respondido com **Sim**, **Não** ou **Não sei**. Respostas desconhecidas não somam pontos: elas aparecem como conferências ainda pendentes.

### 2. Leitura opcional do texto

A pessoa também pode colar o anúncio, a conversa ou o e-mail recebido. A leitura procura padrões associados a fraudes de vaga, como:

* pedido de dinheiro, compra obrigatória ou recarga de saldo;
* solicitação de senha, código, dados bancários ou foto de documento no início;
* promessa de ganho fácil ou salário desproporcional para a exigência;
* contratação sem entrevista ou análise de currículo;
* urgência artificial e pressão para responder imediatamente;
* contato restrito a aplicativo de mensagem;
* link encurtado ou domínio desconhecido;
* pedido para instalar aplicativo desconhecido;
* e-mail de contato genérico;
* excesso de caixa alta.

Cada sinal encontrado mostra o trecho correspondente e uma explicação em linguagem simples.

A leitura também reconhece pontos que pesam a favor, como CNPJ informado, e-mail com domínio próprio, regime de contratação claro, requisitos e atividades descritos e local de trabalho identificado. Esses pontos reduzem o índice, mas não anulam um sinal grave, porque dados reais também podem ser copiados em um anúncio falso.

### 3. Nível de atenção

Os fatores do checklist e do texto compõem um índice heurístico de atenção de 0 a 100. Ele serve para organizar o cuidado recomendado a partir dos sinais informados e encontrados; não é uma probabilidade estatística de fraude nem uma medida de certeza sobre a vaga:

| Índice | Leitura |
| --- | --- |
| 0 a 24 | Risco baixo |
| 25 a 54 | Risco moderado |
| 55 a 100 | Risco elevado |

O resultado mostra quanto cada fator pesou. Pedido de pagamento, recarga para liberar ganhos e solicitação antecipada de documento ou dado sensível possuem peso elevado, mas a apresentação continua sendo um nível de atenção, não uma declaração definitiva sobre a vaga.

Na leitura do texto, a combinação de salário a partir de R$ 4.500 com pouca exigência também recebe atenção. Para funções descritas como iniciantes, a regra usa ainda R$ 9.000 como segundo ponto de atenção. Os dois valores são somente referências contextuais aproximadas e heurísticas adotadas para destacar uma possível desproporção; eles não são limites universais de salário nem prova de fraude. A avaliação deve considerar função, experiência exigida, jornada, região, regime de contratação e anúncios reais comparáveis.

### 4. Explicações e orientações práticas

Depois da análise, a ferramenta apresenta:

* fatores que aumentaram o nível de atenção;
* pontos que pesam a favor;
* informações marcadas como “Não sei” e que ainda vale conferir;
* orientações para confirmar empresa, vaga e contato pelos canais oficiais;
* cuidados com links, documentos, dados bancários, senhas e códigos;
* recomendação de interromper pagamentos e guardar evidências.

### 5. Resumo compartilhável

O resultado pode ser compartilhado pelo recurso nativo do aparelho ou copiado como texto. O resumo reúne nível de atenção, fatores encontrados, pontos a favor, conferências pendentes e orientações práticas, sempre com o aviso de que ausência de informação e característica isolada não provam fraude.

## 05. Conceitos abordados

| Conceito | Como aparece no projeto |
| --- | --- |
| Engenharia social | Pressão, urgência e promessa boa demais usadas para apressar a decisão |
| Verificação de fonte | Conferência da empresa e da vaga fora da conversa, pelos canais oficiais |
| Identidade de contato | Nome, cargo, domínio de e-mail e perfil verificável de quem recruta |
| Proteção de dados pessoais | Documento, dado bancário, senha e código somente em etapa formal e verificável |
| Links e destino real | Cuidado com endereço encurtado, domínio desconhecido e formulário fora do site oficial |
| Leitura crítica de anúncio | Comparação entre salário, exigência, atividades e condições oferecidas |
| Avaliação de risco | Combinação ponderada de sinais, pontos a favor e informações pendentes |

## 06. Desenvolvimento e implementação

O projeto foi desenvolvido como aplicação web, com estrutura, apresentação e comportamento separados:

* `index.html` — estrutura e conteúdo da página;
* `style.css` — identidade visual, responsividade e estados de interação;
* `script.js` — checklist, regras de leitura do texto, cálculo do índice, orientações e compartilhamento.

A implementação inclui tratamento de exceções para reduzir falsos positivos. Por exemplo, um aviso legítimo de que a empresa não cobra taxa não deve ser tratado como pedido de pagamento; documento solicitado na admissão, depois de aprovação e contrato, é diferente de documento pedido no primeiro contato; e contratação imediata após entrevista e processo seletivo não equivale à promessa de aprovação sem nenhuma etapa.

A interface foi pensada primeiro para o celular, com botões de toque confortável, categorias bem separadas, foco visível para navegação por teclado e adaptação para tema claro ou escuro conforme a preferência do aparelho.

## 07. Tecnologias utilizadas

| Tecnologia | Aplicação |
| --- | --- |
| HTML5 | Estrutura e organização da aplicação |
| CSS3 | Identidade visual, layout e responsividade |
| JavaScript | Checklist, leitura de texto, cálculo de risco e interações |
| Git | Controle de versão |
| GitHub | Organização do código |

## 08. Testes e validações

Foram preparados testes automatizados para conferir:

* classificação nos limites de risco baixo, moderado e elevado;
* neutralidade das respostas “Não sei”;
* peso de pagamento, recarga e documento pedido cedo demais;
* vaga comum sem sinais graves;
* anúncio com múltiplos sinais de alerta;
* exceções de empresa que declara não cobrar taxa;
* documento solicitado somente na admissão;
* contratação imediata após entrevista;
* orientações geradas para os principais cenários;
* presença das cinco categorias do checklist;
* estrutura separada em HTML, CSS e JavaScript;
* ausência de rolagem horizontal nas larguras móveis previstas no layout.

Os testes ficam em `tests/detector.test.mjs` e podem ser executados com Node.js.

## 09. Aprendizados e conhecimentos aplicados

### Segurança da informação

* Reconhecimento de padrões de fraude e engenharia social.
* Verificação de identidade de empresa, contato e canal oficial.
* Proteção de documento e dado pessoal durante um processo seletivo.
* Avaliação de risco sem transformar ausência de informação em prova.

### Programação

* Leitura e comparação de texto com regras e expressões regulares.
* Ponderação de sinais e composição de um índice de risco.
* Tratamento de exceções e casos-limite.
* Manipulação de interações e compartilhamento com JavaScript.
* Organização de interface responsiva com HTML e CSS separados.

### Comunicação

* Explicação de alertas em linguagem simples, sem assustar nem minimizar.
* Transformação de uma conferência que depende de experiência em passos guiados.
* Apresentação de incerteza de forma honesta, sem conclusão precipitada.

## 10. Limitações do projeto

O Detector organiza as informações fornecidas pela pessoa e os sinais presentes no texto. Ele não confirma, sozinho, se uma vaga é legítima ou fraudulenta. O índice de 0 a 100 é heurístico e não representa probabilidade estatística de fraude. Os valores de R$ 4.500 e R$ 9.000 usados na regra de salário e exigência também são heurísticos e contextuais aproximados, sem valor universal para todas as funções, jornadas, regimes de contratação e regiões.

Um anúncio bem escrito pode esconder uma fraude sem deixar sinais evidentes, e um anúncio simples pode acumular pontos de atenção sem ser fraudulento. Nem toda empresa divulga oportunidades na própria página, e não encontrar a vaga em um canal oficial não comprova fraude; ainda assim, confirmar empresa, vaga e contato por fontes independentes continua importante antes de enviar dados ou dinheiro.

A ferramenta também não substitui denúncia ou atendimento bancário. Quem já enviou dinheiro ou documento deve procurar o banco e registrar um boletim de ocorrência.

## 11. Minha participação

Sou a fundadora do TIABC Vagas, projeto que reúne vagas de TI do ABC Paulista. Acompanhando quem procura a primeira oportunidade, percebi como uma conferência simples pode ajudar antes que a pessoa envie dados ou dinheiro para um contato não verificado.

Neste projeto, defini as categorias do checklist, os sinais observados, o peso de cada fator, as exceções para não prejudicar anúncios legítimos, os textos de explicação e as orientações práticas. Também cuidei da identidade própria da ferramenta, da interface responsiva e dos cenários de teste.

## 12. Sobre a desenvolvedora

**Isabelly Santos**

Técnica em Redes de Computadores e fundadora do TIABC Vagas, com interesse em infraestrutura, desenvolvimento de sistemas, Cloud Computing e Segurança da Informação.

## 13. Acesso ao projeto

Repositório no GitHub: https://github.com/isabellyyvitoria/detector

---

Projeto independente desenvolvido por Isabelly Santos, vinculado ao ecossistema do TIABC Vagas.

<div align="center">

<a href="https://www.linkedin.com/in/isabellysvantos/" title="LinkedIn"><img src="https://cdn.jsdelivr.net/gh/devicons/devicon/icons/linkedin/linkedin-original.svg" alt="LinkedIn" width="22" height="22"/></a>&nbsp;&nbsp;<a href="https://github.com/isabellyyvitoria" title="GitHub"><img src="https://cdn.simpleicons.org/github/8b949e" alt="GitHub" width="22" height="22"/></a>

</div>
