# Changelog

Todas as mudanças relevantes deste projeto são documentadas neste arquivo.

O formato segue o [Keep a Changelog](https://keepachangelog.com/pt-BR/1.1.0/)
e o projeto adota o [Versionamento Semântico](https://semver.org/lang/pt-BR/).

## [Unreleased]

## [1.0.0] - 2026-11-28

Primeira release oficial, que encerra o ciclo de pré-releases: Sandbox do aluno, seed de demonstração,
limpeza do modelo de dados e correções de sessão e do detalhe da atividade. Notas completas em
[docs/release-notes/v1.0.0.md](docs/release-notes/v1.0.0.md).

### Adicionado

#### Sandbox (aluno)

- "Meus Projetos" (`/aluno/projetos`): galeria de projetos livres do aluno, com cards (nome, tipo e data da última edição), Abrir, Renomear no próprio card (Enter ou sair do campo confirmam, Esc cancela) e Excluir com confirmação; estado vazio com "Novo Projeto" e contador "X/10 projetos" (#103).
- Novo Projeto em dois tipos: Blocos livres e Jogo do Robô (com os cenários prontos), aberto direto no editor (#103).
- Editor do Sandbox (`/aluno/projetos/{id}/editor`) com a interface das atividades, sem "Entregar" e sem limite de blocos; nome editável no cabeçalho, botão Salvar e auto-save com o indicador "Salvando..." / "Salvo" (#103).
- "Continuar no Meus Projetos" na atividade corrigida (blocos livres e Jogo do Robô): cria a cópia "[Atividade] — cópia" com o projeto entregue (e o cenário, no robô) e abre o editor; a entrega original continua bloqueada (#103, #104).
- API `/api/aluno/projetos` (listar, detalhar, criar, editar e excluir) e `POST /api/aluno/atividades/{id}/sandbox`, sem nota, sem entrega e sem validação no servidor (#103).
- Limites: 10 projetos por aluno (409 `SANDBOX_LIMITE_PROJETOS`) e 1 MB por projeto (400 `SANDBOX_PROJETO_GRANDE`). O corpo de erro do serviço pedagógico ganhou o campo opcional `codigo` (#103).

#### Professor

- O detalhe da atividade (`GET /api/professor/atividades/{id}`) traz `turmaNome`, `totalAlunos`, `totalEntregas` e `mediaTurma` (média das notas corrigidas na escala da pontuação máxima) (#105).
- Filtro por situação (Todos, Pendentes, Corrigidas) na tabela de submissões da atividade, aplicado no servidor com a paginação (#105).

#### Lições

- A página de imagem aceita data URI de imagem raster (png, jpeg, webp ou gif) em base64, até 20.000 caracteres, com prévia no editor; SVG não é aceito e o endereço `https` continua limitado a 500 caracteres (#104).

#### Infra e deploy

- Seed de demonstração (`SABIA_SEED_DEMO`, padrão `false` na aplicação e `true` no `docker-compose.yml` e no `docker-compose.prod.yml`): `seed-demo.sql` no auth-service (1 instituição, 2 professores e 6 alunos) e no serviço pedagógico (2 turmas, 4 atividades com entregas e correções, lição com os 4 tipos de página, progresso, projetos do Sandbox e cenários), carregado na subida em qualquer perfil, inclusive prod (#104).
- O seed só insere (`INSERT ... ON CONFLICT DO NOTHING`), em ids a partir de 9.000.000, numa transação única; se falhar, faz rollback, registra `ERROR SEED_DEMO_FALHOU` e o serviço sobe normalmente (#104).
- `database/seed-demo/` com o README da faixa de ids e o `remover-demo.sql`, não executado automaticamente (#104).
- Scripts de migração da limpeza do modelo em `database/migrations/2026-11-limpeza-nivel1/`: `01-pre-deploy.sql`, `02-pos-deploy-imediato.sql` e `03-limpeza-colunas.sql`, idempotentes e executados à mão (#104).

### Alterado

#### Aluno, professor e administrador

- O proxy do front barra `/professor`, `/aluno` e `/admin` conforme o perfil, a troca de senha pendente e a validade do token, antes de renderizar; cookie inválido ou expirado é apagado e `/login` leva a `/` (#105).
- Os três módulos usam o `AuthGuard` com o perfil permitido, no lugar do `TrocaSenhaGuard`; sem sessão válida, a sessão é encerrada e o usuário volta para `/` (#105).
- O cookie de sessão acompanha a expiração do JWT (sem `exp`, 1 dia) e é removido com os mesmos atributos com que foi criado (#105).
- O logout apaga token e cookie, descarta o cache do React Query e recarrega em `/` com `replace` (#105).
- A tela "Recuperar senha" usa o visual da página inicial e ganhou o botão "Voltar para o login" (#105).
- A barra lateral do professor e do administrador fica fixa na tela, com rolagem própria (#105).
- O botão da atividade corrigida passa a se chamar "Continuar no Meus Projetos" (#104).

#### Modelo de dados

- Removidos os campos sem uso: `Aluno.pontuacaoGeral`, `Professor.especialidade`, `Turma.instituicaoId`, `Licao.conteudo` e os campos de vídeo antigos, `Licao.codigo` e `Licao.ordem`, `ProgressoLicao.videoVisto`, `AtividadeAvaliativa.eGeradaIa` e `Correcao.relatorioIaJson` (#104).
- Removidos o status de submissão `EM_CORRECAO` (e o campo `emCorrecao` do relatório de entregas) e o status de atividade do aluno `EM_ANDAMENTO` (#104).
- Renomeados `dataEnvio` para `enviadaEm` na submissão e `avaliadaEm` para `corrigidaEm` na correção, mantendo as colunas no banco (#104).
- O modo da atividade, da lição e do Sandbox passa a ser `ModoPratica` (`BLOCOS`, `JOGO_ROBO`); os projetos do Sandbox deixam de usar `BLOCOS_LIVRES` e `ROBO` (#104).
- Renomeações internas no serviço pedagógico (`EstadoPublicacaoLicao`, `EventoConsumido`, `CenarioSalvo`, `ProjetoBlocos`), mantendo as tabelas e a sequence `projeto_scratch_seq` (#104).

#### Autenticação e convites

- A claim do JWT `mustChangePassword` passa a se chamar `trocaSenhaObrigatoria`; o gateway, o auth-service, o serviço pedagógico e o front ainda aceitam o nome antigo (#104).

#### Infra e deploy

- O reactor Maven da raiz volta a compilar o auth-service e o serviço pedagógico, e a documentação deixa de citar o monólito `api/` (#104).

### Corrigido

#### Professor

- Os cards do detalhe da atividade (total de alunos, taxa de entrega e média da turma) não aparecem mais vazios, e o selo fixo "+0.5" da média foi removido (#105).
- O filtro de pendentes da tabela de submissões deixa de filtrar só a página carregada (#105).

#### Infra e deploy

- O seed de demonstração com um script sem comandos não derruba mais a subida do auth-service e do serviço pedagógico (#104).

### Segurança

#### Sandbox (aluno)

- Os projetos do Sandbox são privados do aluno: projeto de outro aluno responde 404, e professor e administrador não têm acesso à API (#103).

#### Infra e deploy

- O seed de demonstração não versiona senhas: só o hash BCrypt das contas fictícias está no repositório (#104).

## [0.4.0] - 2026-11-25

Lições criadas pelo professor, com páginas de conteúdo, questionário, vínculo com turma e relatório de
progresso, e mensageria ligada em produção, publicada como **pré-release**. Notas completas em
[docs/release-notes/v0.4.0.md](docs/release-notes/v0.4.0.md).

### Adicionado

#### Professor

- Página "Lições" (`/professor/licoes`), com link na barra lateral: criar, editar, publicar, despublicar e arquivar lições; até 200 lições por professor (#98).
- Editor da lição em seções: informações (título, tema e descrição), páginas, prática (Jogo do Robô com cenário ou blocos livres) e turmas e publicação, com a lista do que falta para publicar (#98).
- Páginas de conteúdo na lição, até 30, em quatro tipos: texto formatado (com título e subtítulo), imagem por endereço com texto alternativo e legenda, vídeo do YouTube com a duração lida do player e questionário de múltipla escolha (1 a 10 perguntas, 2 a 5 alternativas, percentual mínimo de acertos de 0 a 100, padrão 70) (#98).
- Vínculo da lição com uma ou mais turmas do professor; só os alunos dessas turmas veem a lição publicada (#98).
- "Ver lição" (`/professor/licoes/<id>`): relatório de progresso dos alunos das turmas vinculadas, por turma e página a página, com a situação da lição, o percentual nos questionários e a prática (#98).

#### Aluno

- Lição em páginas, com navegação entre elas: texto, imagem, vídeo do YouTube e questionário (#98).
- Questionário com tentativas ilimitadas: o aluno vê se cada resposta está certa ou errada, sem o gabarito, e vale o melhor percentual (#98).
- Filtro por turma na lista de lições, quando o aluno está em duas ou mais turmas (#98).

#### Lições

- API do professor em `/api/professor/licoes`: listar (com filtro por turma), criar, detalhar, salvar, vincular turmas (`PUT /{id}/turmas`), publicar, despublicar, arquivar (`DELETE`) e progresso (`GET /{id}/progresso`) (#98).
- API do aluno para as páginas: `POST /api/aluno/licoes/{id}/paginas/{paginaId}/vista`, `.../video/pulso` e `.../questionario` (#98).
- Tabelas `pagina_licao`, `licao_turma` e `progresso_pagina` no serviço pedagógico (#98).

#### Infra e deploy

- Serviço `rabbitmq` (imagem oficial `rabbitmq:3.13-management`) no compose de produção, com volume persistente, sem portas publicadas e limite de memória `MEM_RABBITMQ` (#100).
- O `deploy.sh` confere, por até 2 minutos, a conexão dos três serviços com o RabbitMQ, os consumidores das filas principais e os bindings antes de registrar a tag (#100).
- Job `testes-deploy` no workflow de publicação de imagens, que valida o compose de produção e a verificação da mensageria (`deploy/test-mensageria.sh`) (#100).

### Alterado

#### Aluno

- "Aprender" passa a ser a primeira aba e a página inicial do aluno depois do login (#98).
- A lista de lições mostra só as lições publicadas nas turmas do aluno (#98).
- A prática da lição só abre depois que todas as páginas estão concluídas; antes, a página mostra o que falta (#98).
- O vídeo conta como assistido quando 70% da duração é creditada pelo tempo de reprodução medido no servidor, no lugar do "Já assisti" (#98).

#### Professor

- Excluir uma turma remove só o vínculo dela com as lições, que continuam do professor (#98).

#### Lições

- As lições deixam de ser carregadas do `seed/licoes.json`: o arquivo e a carga na subida foram removidos (#98).
- `POST /api/aluno/licoes/{id}/video-visto` foi removido, substituído pelo pulso do vídeo por página (#98).
- `POST /api/aluno/licoes/{id}/concluir-atividade` responde 422 enquanto o aluno não concluiu todas as páginas da lição; depois da conclusão, a prática pode ser refeita livremente (#98).

#### Infra e deploy

- RabbitMQ ligado em produção (`RABBITMQ_ENABLED=true`) no auth-service, no serviço pedagógico e no ia-service, que esperam o broker ficar saudável para subir (#100).
- `RABBITMQ_PASS` passa a ser obrigatória no `.env.prod`; `RABBITMQ_USER` usa `sabia` por padrão (#100).
- Documentação da mensageria, do CI/CD e do runbook de produção atualizada para o broker em produção (#100).
- O `backup.sh` mantém só os 2 dumps mais recentes (`DUMP_RETENCAO`, por data de modificação) antes de gerar o novo, então ficam 3 no diretório de backup; vale para o deploy, o cron e o `restore.sh`.
- Depois que a stack fica saudável, o `deploy.sh` libera espaço em disco: remove imagens dangling, o cache de build e as imagens sem uso por nenhum container criadas há mais de 24 horas, mostrando `df -h /` e `docker system df` antes e depois. Volumes e containers não são tocados, e uma falha na limpeza só gera aviso.

### Segurança

#### Lições

- O conteúdo das páginas é sanitizado com uma lista restrita de tags (sem imagens embutidas, estilos ou iframes); links só `http(s)` ou `mailto`, em nova aba com `noopener noreferrer` (#98).
- O gabarito dos questionários só é devolvido pela API do professor (#98).
- Lição de outro professor responde 403; para o aluno, lição em rascunho, arquivada ou de turma alheia responde 404, igual à inexistente (#98).

## [0.3.0] - 2026-11-18

Jogo do Robô completo, devolutiva da correção para o aluno e edição de perfil, publicada como
**pré-release**. Notas completas em [docs/release-notes/v0.3.0.md](docs/release-notes/v0.3.0.md).

### Adicionado

#### Aluno

- Bloco "Resultado" na atividade corrigida, com a nota sobre a pontuação da atividade ("8,5 / 10"), o comentário do professor e a data da correção; a nota também aparece no card da lista (#84).
- "Visualizar projeto": o projeto entregue abre somente leitura, pela nova rota `GET /api/aluno/atividades/{id}/projeto` (#84).
- Tela "Meu perfil" (`/perfil`) para trocar o nome e o avatar; o avatar escolhido aparece no cabeçalho (#86).

#### Professor

- Tela "Meu perfil" (`/perfil`) para trocar o próprio nome, com link na barra lateral (#86).

#### Jogo do Robô

- Biblioteca de cenários do professor (`/professor/cenarios`) com editor de grade: tamanho de 3 a 10, início, destino, obstáculos, blocos permitidos e limite de blocos; até 50 cenários por professor (#88).
- API `/api/professor/cenarios` (listar, detalhar, criar, editar e excluir), com o dono vindo do token e 404 para cenário de outro professor (#88).
- Seletor de cenário da atividade com os grupos "Prontos" e "Meus cenários" (#88).
- Simulador do robô em Java no serviço pedagógico, com o contrato e 42 casos em `fixtures/robo/`, lidos pelos testes do front e do back (#90).
- Validação da prática no servidor: a entrega da atividade grava o resultado em `validacao_json`, e a conclusão da prática da lição depende dele (#90).
- Resultado da validação do servidor na tela de correção, com a origem indicada (#90).

#### IA

- Rota `POST /atividade/gerar-robo` no ia-service e assistente de IA no modo Jogo do Robô: título e descrição para o cenário escolhido e, opcionalmente, um cenário sugerido que abre no editor (#92).
- Análise do programa do robô (`analiseRobo`: métricas e pseudocódigo) no detalhe da submissão para o professor, calculada sob demanda (#94).
- `contextoRobo` opcional em `POST /submissao/revisar` e relatório de IA na correção do robô, sem nota sugerida pela IA (#94).

#### Autenticação e convites

- `GET` e `PATCH /api/auth/perfil` para consultar e editar o próprio nome e avatar; a resposta traz um token novo com o nome atualizado (#86).
- Rota interna `PUT /api/interno/alunos/{id}/nome` no serviço pedagógico, chamada pelo auth-service para propagar o nome do aluno mesmo sem o RabbitMQ (#86).

### Alterado

#### Aluno

- A pontuação da atividade aparece como "Vale N pontos" no lugar de "XP"; o painel de desempenho mostra as atividades corrigidas; os selos passam a ser "Em avaliação" e "Corrigida" (#84).
- A página da lição usa a resposta do servidor ao concluir a prática e mostra "Quase lá!" com o motivo quando ela não foi aceita (#90).

#### Professor

- A pontuação máxima da atividade fica entre 1 e 100 também no servidor, e o campo é bloqueado na edição quando a atividade já tem notas (#83).

#### Jogo do Robô

- O servidor recusa cenários sem caminho do início ao destino e com obstáculos repetidos, nas atividades e nos cenários salvos (#88).
- O cenário personalizado de uma atividade pode ser trocado por um pronto ou salvo (#88).
- O simulador do navegador ganhou limites de operações (10000), de profundidade (10) e de blocos (200), que terminam em "Limite de execução" (#90).
- `POST /api/aluno/licoes/{id}/concluir-atividade` valida o projeto e devolve o resultado da validação; conclui só quando o servidor confirma e nunca desfaz uma conclusão (#90).
- O projeto enviado na entrega e na lição é limitado a 64 KB (400); atividade do robô sem cenário responde 422 (#90).
- Entregas do Jogo do Robô não publicam mais o evento `submissao.enviada` (#94).

#### IA

- Mensagem amigável quando a cota gratuita da IA acaba (503 `COTA_IA_ESGOTADA`), no assistente e no relatório de IA (#92).

#### Infra e deploy

- Os workflows de CI do front e do serviço pedagógico também rodam quando `fixtures/**` muda (#90).

### Corrigido

#### Professor

- A nota da correção é limitada à pontuação máxima da atividade, com até 2 casas decimais; fora disso, 400 com `campos.nota` (#83).
- A pontuação máxima não pode mais ser alterada depois que a atividade tem notas (409) (#83).

#### Jogo do Robô

- `repetir` aninhados vazios não travam mais a aba do aluno nem a tela de correção (#90).
- Direções com nomes como `toString` deixam de mover o robô para uma posição inválida (#90).

## [0.2.1] - 2026-11-13

Correções de segurança e qualidade sobre a v0.2.0, publicada como **pré-release**. Notas completas em
[docs/release-notes/v0.2.1.md](docs/release-notes/v0.2.1.md).

### Alterado

#### Infra e deploy

- `EMAIL_PROVIDER` e `EMAIL_FROM` passam a ser obrigatórios no compose de produção (sem valor padrão), e o `deploy.sh` aceita só `EMAIL_PROVIDER=smtp` com `SMTP_HOST`, `SMTP_USERNAME`, `SMTP_PASSWORD` e `EMAIL_FROM` preenchidos, checando antes do backup e do pull.
- Compose de produção repassa as novas variáveis de limite de tentativas com os valores padrão.
- `pnpm test` (Vitest) roda no CI do front, entre o lint e o build; o api-gateway ganhou testes com `node:test` (`npm test`).

### Corrigido

#### Infra e deploy

- `/api/health` responde só `{"status":"ok"}`, sem as URLs internas dos serviços.

#### Autenticação e convites

- O serviço pedagógico e o auth-service respondem 400 (JSON malformado, valor inválido no corpo, parâmetro com tipo inválido ou ausente), 404 (rota inexistente), 405 (método não suportado) e 415 (tipo de conteúdo não suportado) em vez de 500, no formato `{status, erro, timestamp}`.

### Segurança

#### Autenticação e convites

- Limite de tentativas por IP no gateway: 120 por minuto para login, primeiro acesso, validação de convite, redefinição e troca de senha, e 10 por minuto para "esqueci a senha"; acima disso, 429 com `Retry-After`.
- Limite de tentativas por conta no auth-service: 10 senhas erradas em 15 minutos bloqueiam o login daquela conta por 15 minutos (429), também para logins inexistentes; o login certo zera e o professor desbloqueia ao redefinir a senha do aluno.
- O gateway confia só no último salto do `X-Forwarded-For` (`trustProxy: 1`).
- O auth-service não cria mais o usuário inicial com senha padrão: no perfil prod, `SABIA_*_SENHA` ausente ou com menos de 12 caracteres impede a subida quando o usuário ainda não existe.
- No perfil prod, o auth-service exige `EMAIL_PROVIDER=smtp` e as credenciais SMTP, para que links de redefinição e senhas temporárias não sejam gravados no log.

## [0.2.0] - 2026-11-13

Segunda versão, publicada como **pré-release**. Notas completas em
[docs/release-notes/v0.2.0.md](docs/release-notes/v0.2.0.md).

### Adicionado

#### Aluno

- Página de troca de senha (`/trocar-senha`): obrigatória quando há troca pendente e voluntária pelo item "Alterar senha" do menu (#74).
- Aviso na tela de entrada orientando o aluno que esqueceu a senha a falar com o professor (#74).

#### Professor

- Página da turma (`/professor/turmas/<id>`) com a tabela de alunos: avatar, nome, matrícula, data de entrada, aviso de troca de senha pendente, busca, matrícula e remoção (#74).
- Redefinição da senha do aluno pelo professor, com senha gerada automaticamente ou digitada e opção de exigir a troca no próximo acesso; a senha aparece uma única vez (#74).
- Item "Alterar senha" no menu lateral (#74).
- Relatório da revisão por IA salvo na submissão, com os botões "Gerar novamente" e "Descartar relatório" na página de correção.

#### Lições

- Módulo "Aprender" do aluno (`/aluno/aprender`): lista de lições com a situação de cada uma e página da lição com conteúdo em texto e vídeo opcional do YouTube (#80).
- Prática da lição no editor de blocos (Jogo do Robô ou blocos livres), com salvamento automático do workspace e conclusão quando o robô chega ao destino ou o programa é executado (#80).
- Progresso por aluno (vídeo assistido, atividade concluída, lição concluída) e atalho para a próxima lição (#80).
- API do aluno em `/api/aluno/licoes`: listar, detalhar, marcar vídeo como visto, salvar o workspace e concluir a atividade (#80).
- Carga das lições a partir de `seed/licoes.json` na subida do serviço pedagógico, em todos os perfis, por código e sem duplicar; lição retirada do arquivo fica inativa e o progresso é mantido (#80).

#### IA

- Revisão por IA gerada automaticamente quando o aluno envia a submissão, por evento no RabbitMQ (só com a mensageria ligada; em produção ela está desligada).
- Endpoints `GET`, `PUT` e `DELETE /api/professor/submissoes/{id}/relatorio-ia` para ler, salvar e remover o relatório de IA da submissão.

#### Autenticação e convites

- Endpoints do auth-service para o professor listar os alunos da turma e redefinir a senha de um aluno, com a posse da turma conferida pelo serviço pedagógico (#74).
- Claim `mustChangePassword` no JWT (#74).

#### Infra e deploy

- Mensageria com RabbitMQ entre auth-service, serviço pedagógico e ia-service: retry com backoff, DLQ, idempotência no consumo, logs estruturados e status do broker no health de cada serviço. Veja [docs/mensageria.md](docs/mensageria.md).
- `scripts/reprocessar-dlq.py` para reenviar mensagens de uma DLQ.
- Testes de publicação e consumo de eventos no auth-service, no serviço pedagógico e no ia-service.

### Alterado

#### Aluno

- O card da atividade na lista do aluno exibe a descrição com a formatação do editor, em vez do texto bruto.

#### Professor

- O card da turma tem um único botão "Acessar turma"; editar e excluir ficam na página da turma (#74).
- O diálogo de gerenciar alunos só busca e matricula; a lista de alunos vem do auth-service (#74).
- A descrição sugerida pela IA é exibida com formatação e sanitizada.

#### Autenticação e convites

- `POST /api/auth/trocar-senha` devolve um token novo, já sem a troca pendente, em vez de só uma mensagem (#74).

#### Infra e deploy

- A fila de correções que o serviço pedagógico declarava sem uso foi substituída pela topologia de eventos `sabia.eventos`.
- Compose de desenvolvimento: credenciais e portas do RabbitMQ configuráveis por variável, e auth-service e ia-service esperam o broker.
- Compose de produção: `RABBITMQ_ENABLED=false` também no auth-service e no ia-service.

### Corrigido

#### Autenticação e convites

- O auth-service responde 400 a um corpo JSON malformado, em vez de 500.

### Segurança

#### Autenticação e convites

- Com troca de senha pendente, o gateway, o auth-service e o serviço pedagógico recusam as requisições com 403 `SENHA_TEMPORARIA`, exceto a própria troca (#74).
- As senhas não aparecem mais no log de DEBUG do perfil dev (#74).
- A resposta da redefinição de senha do aluno é enviada com `Cache-Control: no-store` (#74).
- O corpo de uma requisição ilegível não é registrado no log do auth-service.

#### Infra e deploy

- Descrições de atividade sanitizadas com uma lista restrita de tags; links abrem em nova aba com `noopener noreferrer`.
- O vídeo das lições é incorporado pelo domínio `youtube-nocookie.com`.

## [0.1.0] - 2026-11-03

Primeira versão, publicada como **pré-release**. Notas completas em
[docs/release-notes/v0.1.0.md](docs/release-notes/v0.1.0.md).

### Adicionado

#### Aluno

- Entrada pelo link de convite da turma (`/convite/<código>`) ou digitando o código na página inicial (HU003.3, HU003.4).
- Primeiro acesso pelo convite, com cadastro de dados, avatar e senha numa única operação (HU003.2).
- Login do aluno pela matrícula na mesma tela de entrada de professores e administradores.
- Listagem de atividades avaliativas com status (pendente, em andamento, entregue, corrigida) e realização no editor de blocos (#15).
- Editor de blocos estilo Scratch, com painel de entrada e saída e execução do programa em sandbox no navegador.
- Modo de atividade Jogo do Robô: o aluno programa um robô num tabuleiro com blocos de mover e repetir, simula o percurso e envia.

#### Professor

- Cadastro, edição e exclusão de turmas, com código e link de convite para os alunos (#45).
- Matrícula e desmatrícula de alunos na turma, com busca por aluno.
- Criação, edição, exclusão, publicação e despublicação de atividades avaliativas, com descrição em texto formatado e gabarito montado no editor de blocos (#5).
- Escolha do modo da atividade (blocos livres ou Jogo do Robô), com cenários prontos e limite opcional de blocos.
- Página de correção de submissões com nota e feedback (#54); no Jogo do Robô, a correção reexecuta o percurso do aluno e sugere a nota.
- Página de relatórios com médias por atividade, distribuição de notas, progressão dos alunos e status das entregas por turma.

#### IA

- Geração de atividade com IA a partir de um pedido do professor, com inserção dos blocos do gabarito no editor (#11).
- Serviço de IA (ia-service, FastAPI + Gemini) com revisão de submissão que devolve resumo, nota sugerida, acertos e erros; a nota final continua sendo do professor (#57).

#### Autenticação e convites

- Serviço de autenticação próprio (auth-service), único emissor dos tokens JWT (#16).
- Recuperação e redefinição de senha por e-mail, com envio real via SMTP (#17).
- Painel do administrador para cadastrar, desativar e reativar professores (#52, #19).
- Validação pública do código de convite da turma (HU003.1).
- API de troca obrigatória de senha e de perfil do aluno (#18).

#### Infra e deploy

- API Gateway (Fastify) como ponto único de entrada, com verificação do JWT e controle de acesso por perfil.
- Serviço pedagógico (pedagogico-service) para turmas, atividades, submissões, correções e relatórios (#29).
- Imagens de produção de todos os serviços, incluindo o front em modo standalone.
- Publicação das imagens no GitHub Container Registry pelo GitHub Actions, com os testes dos serviços Java antes da publicação.
- Compose de produção com Caddy como proxy reverso e HTTPS com certificado de IP do Let's Encrypt.
- Scripts de operação em `deploy/`: deploy por tag com rollback, backup, restauração (com modo de teste), smoke test e `dc.sh`.
- Runbook de produção e documentação do pipeline de imagens.
- Health check público no serviço pedagógico.

### Alterado

#### Aluno

- Fluxo de login e visual do módulo do aluno reformulados.
- Editor de blocos com tema visual "scratch".

#### Infra e deploy

- Removida a API monolítica antiga e o seu CI, substituídos pelos serviços separados (#49).
- Banco de dados unificado, com um schema por serviço.
- RabbitMQ passou a ser opcional no serviço pedagógico e fica desligado em produção.
- URLs da API centralizadas no front, que passa a usar caminhos relativos atrás do proxy.

### Corrigido

#### IA

- Inserção dos blocos gerados pela IA no editor (#14).
- Cota esgotada do Gemini passou a ser tratada no ia-service, com o código `COTA_IA_ESGOTADA`.

#### Infra e deploy

- Sequences do banco sincronizadas com os ids fixos dos dados de desenvolvimento.
- Erros do container do front em desenvolvimento.
- HTTPS por IP: o Caddy agora entrega o certificado mesmo quando o navegador não envia SNI.
- O smoke test só aceita o código HTTP esperado em cada verificação.
- O deploy valida `EMAIL_PROVIDER` antes de subir e mostra o comando exato quando falta permissão na pasta de backup.
- Branches de disparo do workflow de publicação de imagens.

### Segurança

#### Autenticação e convites

- `JWT_SECRET` obrigatório em produção, com tamanho mínimo e recusa de valores padrão, no auth-service, no serviço pedagógico e no gateway.
- Perfil de produção sem carga de dados de desenvolvimento; usuários iniciais criados a partir de variáveis de ambiente.
- O serviço pedagógico revalida o JWT por conta própria, e o gateway bloqueia as rotas internas (`/api/interno`).

#### IA

- A chave do Gemini não aparece mais em logs nem em mensagens de erro.

#### Infra e deploy

- Descrições das atividades sanitizadas com DOMPurify antes de serem exibidas.
- Cookie de sessão com `secure` em HTTPS.
- Em produção, apenas o Caddy publica portas; banco, serviços e documentação da API ficam inacessíveis de fora.

[Unreleased]: https://github.com/EduKaique/sabia-tcc/compare/v1.0.0...HEAD
[1.0.0]: https://github.com/EduKaique/sabia-tcc/compare/v0.4.0...v1.0.0
[0.4.0]: https://github.com/EduKaique/sabia-tcc/compare/v0.3.0...v0.4.0
[0.3.0]: https://github.com/EduKaique/sabia-tcc/compare/v0.2.1...v0.3.0
[0.2.1]: https://github.com/EduKaique/sabia-tcc/compare/v0.2.0...v0.2.1
[0.2.0]: https://github.com/EduKaique/sabia-tcc/compare/v0.1.0...v0.2.0
[0.1.0]: https://github.com/EduKaique/sabia-tcc/releases/tag/v0.1.0
