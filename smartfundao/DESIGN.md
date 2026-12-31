# Design · Townly Up

Linguagem visual registada a partir do ecrã de entrar redesenhado (dez. 2026) e da camada `static/css/sheet.css`, que a aplica a toda a app.

## Mundo
O topo das páginas de acesso é a fotografia da torre de Castelo Novo ao pôr do sol (`static/img/hero-fundao-1.jpg`, a mesma do Início), em largura total, com a torre centrada e um véu escuro suave em cima (legibilidade do selo da marca) e em baixo (encontro com a folha). Existe também uma ilustração plana original do concelho (`static/img/auth/cena-fundao.svg`) para usos futuros.

## Tokens (claro)
| Papel | Valor |
|---|---|
| Fundo da app `--tu-paper` | `#f4f6fa` |
| Folhas e cartões `--tu-sheet` | `#ffffff` |
| Texto `--tu-ink` | `#172033` |
| Texto secundário `--tu-muted` | `#566074` |
| Texto ténue `--tu-faint` | `#677084` |
| Linhas `--tu-rule` / forte | `#e3e7ee` / `#cdd4e0` |
| Campos `--tu-field` | `#f1f4f9` (hover `#eaeef5`) |
| Botão principal | degradé 120° `#0b2a5b → #1d4690` |
| Marca | azul-marinho `#0b2a5b`, verde `#0e7a35` (Up) |
| Raios | campo 14px · cartão 18px · folha 28px · botão 12px |
| Sombras | `--tu-shadow-1` cartões · `--tu-shadow-2` folhas, menus, modais |
| Movimento | `cubic-bezier(.16, 1, .3, 1)`; a folha sobe 40px em 0,7s; respeita reduzir movimento |

O tema escuro mantém-se (style.css) e a camada nova acrescenta campos `#111b2d` e botão `#2b5bb3 → #3d74d6`.

## Componentes
- **Folha** (`.tu-auth2-sheet`): branca, cantos de 28px, pega de 44×5px; no telemóvel encosta às margens, no computador é um cartão centrado de 480px que se sobrepõe à ilustração.
- **Segmento** (`.tu-auth2-seg`): calha `--tu-field`, opção ativa branca com sombra curta.
- **Campo** (`.tu-float.has-ico`): cheio, sem contorno; ícone de traço 1,8 à esquerda; no foco fica branco com contorno `#1d4690` e anel de 4px.
- **Botão principal** (`.btn-primary`, `.tu-auth2-cta`): 54px, degradé azul-marinho, sombra por baixo, encolhe 2% ao tocar.
- **Google / Apple** (`.tu-auth2-social`): dois cartões brancos lado a lado, 54px, contorno `#cdd4e0`, logótipo oficial + nome; no tema escuro passam a `#131314`. Se só houver o Google (`CITIZEN_GOOGLE_ONLY=1`), o Google ocupa a largura toda no tema escuro oficial.
- **Lembrar-me** (`.tu-check`): caixa própria de 20px, cantos 6px, marcada a azul-marinho; ao lado, «Esqueceu-se da palavra-passe?» a negrito.
- **Botão secundário** (`.tu-auth2-ghost`): cheio `--tu-field`, sem contorno.
- **Cartões, menus, modais**: raio 18/16/24px, sombras suaves com deslocamento.

## Tipografia
Source Sans 3 (já usada pela app). Títulos 1,75rem/700, tracking −0,025em; texto 0,95rem.
