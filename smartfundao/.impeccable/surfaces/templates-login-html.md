---
version: 1
slug: "templates-login-html"
primary_target: "templates/login.html"
related_targets: ["templates/register.html","templates/_auth_layout.html"]
---

# Surface: Entrar / Criar conta (+ estilo geral da app)

Scope: templates/_auth_layout.html, login.html, register.html; global tokens for inputs, buttons, cards, sheets (static/css/sheet.css).
Mode: Operate. Audience: cidadãos no telemóvel (Google), entidades no computador (email + palavra-passe).
Job: entrar ou criar conta em segundos; perceber logo qual o caminho (Cidadão = Google; Câmara = email).
Constraints: Townly Up (navy + green Up, olho com pin); português de Portugal; tema escuro; sem números inventados.

## Direction contract

THESIS: Entrar é uma cena do concelho, não um formulário: a ilustração da Serra da Gardunha com cerejeiras e um munícipe a apontar um problema ocupa o topo, e uma folha branca sobe por cima com um só caminho claro. Recusa o ecrã dividido foto+formulário genérico.

OWN-WORLD: céu azul-claro frio, serras em três azuis-marinho, cerejeira com cerejas vermelhas, sinal de rua com o olho do Townly Up; folha branca de cantos 28px com pega; campos cheios #f1f4f9 de cantos 14px com ícone à esquerda; botão principal azul-marinho em degradé de 52px; botão Google branco com contorno; fundo da app frio #f4f6fa.

STORY: o cidadão vê o seu concelho, carrega em «Continuar com o Google» e entra; a Câmara muda o segmento e entra com email; quem não tem conta segue «Criar conta» no rodapé.

FIRST VIEWPORT: telemóvel: ilustração 40% superior, folha com título «Bem-vindo de volta», segmento Cidadão/Câmara, botão principal e ligação do rodapé visíveis sem scroll. Computador: ilustração em largura total no topo, folha centrada de 460px a sobrepor-se.

FORM: seed: none (pinned) «ilustração no topo, folha branca arredondada por baixo, campos suaves com ícone, botão principal grande azul-marinho, ou continue com Google, ligação Criar conta no rodapé» (referência do aluno, dez. 2026).

FINISH: "unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance"
