# Detector de Vagas Suspeitas

Ferramenta interativa de análise de oportunidades profissionais, desenvolvida para ajudar candidatos a reconhecer sinais de alerta antes de compartilhar documentos, dados pessoais ou realizar pagamentos.

O Detector de Vagas Suspeitas é um projeto independente vinculado ao ecossistema do TIABC Vagas, com identidade própria e foco em prevenção de fraudes durante processos seletivos.

## Demonstração

**[▶ Acessar o Detector de Vagas Suspeitas](https://isabellyyvitoria.github.io/detector/)**

## 01. Sobre o projeto

A procura pelo primeiro emprego pode envolver anúncios recebidos por redes sociais, aplicativos de mensagem e outros canais. Nem sempre é fácil identificar quando uma oportunidade apresenta características que merecem atenção.

O projeto surgiu com a proposta de transformar essa conferência em um processo guiado, acessível e compreensível, especialmente para estudantes, iniciantes e pessoas em busca da primeira oportunidade profissional.

A ferramenta analisa informações fornecidas pelo usuário e apresenta fatores que merecem atenção, pontos positivos e informações que ainda precisam ser verificadas.

## 02. Funcionalidades

* **Checklist interativo:** avaliação dividida em cinco áreas: empresa, contato, descrição da vaga, processo seletivo e pagamentos.
* **Análise de texto:** leitura de anúncios, mensagens e e-mails para identificar padrões associados a possíveis fraudes.
* **Índice de atenção:** classificação de 0 a 100, com níveis baixo, moderado e elevado.
* **Identificação de sinais:** apresentação dos fatores encontrados e dos respectivos motivos.
* **Pontos positivos:** reconhecimento de informações que contribuem para uma avaliação mais favorável.
* **Informações pendentes:** identificação de questões que ainda precisam ser verificadas.
* **Orientações práticas:** recomendações de segurança conforme o resultado da análise.
* **Compartilhamento:** geração de um resumo que pode ser copiado ou compartilhado.
* **Exemplos interativos:** demonstrações com um anúncio suspeito e uma vaga comum.

## 03. Como funciona

A ferramenta combina duas formas de avaliação:

### 1. Checklist

O usuário responde às perguntas com três opções:

* Sim
* Não
* Não sei

As perguntas estão organizadas em cinco categorias:

| Categoria | Aspectos analisados |
| --- | --- |
| Empresa | Identificação e confirmação da empresa |
| Contato | Identidade de quem realiza o recrutamento |
| Descrição | Clareza das atividades e condições da vaga |
| Processo seletivo | Entrevistas, etapas e solicitações de informações |
| Pagamentos | Taxas, compras obrigatórias e transferências |

Respostas desconhecidas não aumentam o índice de risco. Elas são apresentadas como informações que ainda precisam ser conferidas.

### 2. Análise do anúncio

O usuário também pode inserir o texto de uma vaga, conversa ou e-mail.

A ferramenta procura padrões relacionados a situações como:

* Solicitação de pagamentos para participar do processo seletivo.
* Compra obrigatória de materiais ou equipamentos.
* Pedidos antecipados de documentos e dados bancários.
* Solicitação de senhas e códigos de verificação.
* Promessas de ganhos desproporcionais às exigências.
* Pressão para tomar decisões rapidamente.
* Links e domínios que merecem verificação.

Cada sinal identificado é acompanhado de uma explicação e, quando aplicável, do trecho correspondente do anúncio.

## 04. Classificação do resultado

A avaliação combina os fatores identificados no checklist e na análise do texto.

| Índice | Nível de atenção |
| --- | --- |
| 0 a 24 | Baixo |
| 25 a 54 | Moderado |
| 55 a 100 | Elevado |

O índice é heurístico: representa uma avaliação baseada em regras e pesos definidos no projeto e não é uma probabilidade estatística de fraude.

Na análise de remuneração, os valores de R$ 4.500 e R$ 9.000 são referências contextuais aproximadas e heurísticas para destacar uma possível desproporção entre salário e exigências. Eles não são limites universais de salário: função, experiência, jornada, região e regime de contratação precisam ser considerados em conjunto.

O resultado também considera informações positivas e questões ainda não confirmadas, evitando transformar a ausência de informações em prova de irregularidade.

## 05. Conceitos aplicados

### Segurança da Informação

* Prevenção de riscos digitais.
* Proteção de dados pessoais.
* Reconhecimento de padrões associados à engenharia social.
* Verificação de identidade e confiabilidade de fontes.

### Desenvolvimento

* Manipulação e normalização de textos.
* Expressões regulares para identificação de padrões.
* Aplicação de regras e pesos para composição de um índice.
* Tratamento de exceções e situações específicas.
* Manipulação do DOM e gerenciamento de interações.
* Compartilhamento e cópia de informações com JavaScript.

## 06. Tecnologias utilizadas

| Tecnologia | Aplicação |
| --- | --- |
| HTML5 | Estrutura da aplicação |
| CSS3 | Estilização, identidade visual e responsividade |
| JavaScript | Regras de análise, checklist e interações |
| Git | Controle de versão |
| GitHub | Hospedagem e organização do código |

## 07. Estrutura do projeto

| Arquivo | Responsabilidade |
| --- | --- |
| `index.html` | Estrutura e conteúdo da interface |
| `style.css` | Estilização e adaptação visual |
| `script.js` | Lógica de análise, classificação e interações |
| `README.md` | Documentação do projeto |

## Testes automatizados

Os testes automatizados foram executados com sucesso: **19 verificações aprovadas**, sem falhas.

As verificações cobrem os limites dos níveis de atenção, as cinco categorias do checklist, a neutralidade da resposta “Não sei”, sinais de pagamento e documentos, exceções para reduzir falsos positivos, exemplos de vaga comum e de anúncio com múltiplos sinais, compartilhamento e cópia do resumo, análise somente pelo checklist, separação dos arquivos, layout móvel e as explicações sobre o índice heurístico e as referências salariais.

## 08. Responsabilidade e limitações

O Detector não confirma se uma oportunidade é legítima ou fraudulenta.

A classificação representa um nível de atenção baseado nas informações fornecidas e nos padrões identificados. Um resultado baixo não garante segurança, assim como um resultado elevado não comprova que a vaga seja fraudulenta.

Os fatores precisam ser analisados considerando o contexto da oportunidade, as características da empresa e as informações disponíveis.

A ferramenta não substitui a verificação independente da empresa, da vaga e dos canais de recrutamento.

A recomendação é sempre conferir as informações antes de compartilhar documentos, fornecer dados pessoais ou realizar qualquer pagamento.

## 09. Minha participação

O projeto foi desenvolvido a partir da proposta de aproximar conceitos de Segurança da Informação de uma situação presente na busca por emprego.

Como fundadora do TIABC Vagas, identifiquei a importância de oferecer uma orientação adicional para pessoas que estão começando sua trajetória profissional.

Minha participação envolveu a definição da proposta, organização das categorias do checklist, elaboração das regras de análise, ponderação dos sinais identificados, tratamento de exceções e desenvolvimento da experiência de utilização.

O resultado é uma ferramenta independente que conecta prevenção de riscos digitais e empregabilidade.

## 10. Sobre a desenvolvedora

**Isabelly Santos**

Técnica em Redes de Computadores e fundadora do TIABC Vagas, com interesse em Segurança da Informação, desenvolvimento de sistemas, infraestrutura e Cloud Computing.

## 11. Acesso ao projeto

* **Demonstração:** https://isabellyyvitoria.github.io/detector/
* **Repositório no GitHub:** https://github.com/isabellyyvitoria/detector

---

Projeto independente desenvolvido por Isabelly Santos, vinculado ao ecossistema do TIABC Vagas.

[LinkedIn](https://www.linkedin.com/in/isabellysvantos/) · [GitHub](https://github.com/isabellyyvitoria)
