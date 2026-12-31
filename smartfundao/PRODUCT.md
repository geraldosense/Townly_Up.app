# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users
- **Cidadãos do concelho do Fundão** (qualquer conta Google): no telemóvel, na rua, veem um problema no espaço público (buraco, lixo, iluminação, sinalização…), comunicam-no em poucos toques e acompanham-no até à resolução. Quem passa pelo mesmo problema confirma-o com «Eu também vi».
- **Câmara Municipal, Juntas de Freguesia e serviços técnicos**: no computador, recebem, encaminham e resolvem as ocorrências num painel; entram com email e palavra-passe.

## Product Purpose
Townly Up é uma plataforma web (PWA instalável) de monitorização do espaço público do concelho do Fundão. Liga quem vê o problema a quem o resolve. Sucesso: ocorrências comunicadas depressa, confirmadas por outros cidadãos, priorizadas e resolvidas, com o cidadão avisado.

## Positioning
Feita a partir do concelho do Fundão (freguesias reais, mapa do concelho), com confirmação comunitária («Eu também vi») que sobe a prioridade, e acompanhamento até «Resolvida». Projeto académico (PAP 2026/27); não é um serviço oficial de nenhuma Câmara.

## Operating Context
Cidadãos: telemóvel, ao ar livre, uma mão, pressa. Entidades: computador de secretária, painel com listas e mapa. App em Flask + Jinja + CSS próprio + Bootstrap + Leaflet, alojada na Vercel (townlyup-app.vercel.app).

## Capabilities and Constraints
- Cidadãos criam conta e entram só com «Continuar com o Google» (Firebase); qualquer conta Google. Entidades usam email e palavra-passe.
- Entrada como convidado: ver o mapa sem conta.
- Fotografias guardadas na base de dados; localização automática; tradução automática (Google Tradutor).
- Língua principal: português de Portugal.

## Brand Commitments
- Nome: **Townly Up** (Townly a azul-marinho, Up a verde). Marca: olho com pin de localização (`static/img/logo.svg`).
- Slogan: «Não basta ver. É preciso comunicar.»
- Referência visual do aluno para Entrar (dez. 2026): ilustração no topo, folha branca arredondada por baixo, campos suaves com ícone, botão principal grande azul-marinho, «ou continue com» Google, ligação «Criar conta» no rodapé.

## Evidence on Hand
Fotografia real do aluno (lixo fora do contentor, Fundão). Contagens ao vivo de ocorrências/freguesias vêm da base de dados; não inventar números, testemunhos ou parcerias.

## Product Principles
1. Comunicar tem de ser mais rápido do que ignorar.
2. Um toque para confirmar o que outro já comunicou.
3. Transparência até ao fim: o cidadão vê o estado e é avisado.
4. Português claro, sem jargão técnico.

## Accessibility & Inclusion
Contraste AA, alvos de toque ≥ 44 px, uso com uma mão no telemóvel, tema escuro já existente.
