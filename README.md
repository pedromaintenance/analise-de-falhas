# Pedro Maintenance — Fault Intelligence v0.4.6 (identity hotfix)

Ferramenta independente de triagem de alarmes e construção de glossário de códigos. Não é um sistema de diagnóstico homologado, nem substitui literatura OEM, avaliação de segurança ou o sistema oficial de manutenção.

## Executar

Para a versão compilada: `npm install`, `npm run dev` (desenvolvimento), `npm run build` e `npm run preview` (produção local). O Pages publica `dist/`. O HTML original ainda contém os adaptadores de contingência. A demonstração inicial contém apenas dados sintéticos. A importação nativa reconhece CSV, XLSX, JSON e XML do VisionLink. Os arquivos são lidos localmente; não há upload nem persistência automática. A versão pública não contém registros operacionais.

Selecione o fuso correto para datas sem offset (XLSX). JSON, XML e CSV com offset usam o próprio offset. Escolha todo o período para explorar a base completa; o filtro inicial é de sete dias.

## Contrato da exportação

Cada linha representa um agrupamento de alarmes (FaultCodeCluster), com três contadores independentes: alto, médio e baixo. Não equivale a uma ocorrência individual. Os gráficos de distribuição por severidade usam a soma dos contadores; a tendência diária, o Pareto e os rankings contam agrupamentos. A data fornecida é `startTime`, não a data de cada ocorrência ou prova de atividade presente.

| Família VisionLink | Identificação |
| --- | --- |
| Diagnostic | CID + FMI |
| Event | EID |
| J1939DTC | SPN + FMI |
| TPIEvents | EID; EC original extraído da descrição quando disponível |
| TPIDiagnostics | CID + FMI; EC original extraído da descrição quando disponível |

A chave da fila é série completa do equipamento + fonte + família + código completo. A chave do glossário é fabricante + modelo + fonte + família + CID/FMI/EID/SPN + descrição. A descrição original é preservada, salvo normalização do apóstrofo de proteção do marcador CSV e supressão de identificadores. Um mesmo código pode ser associado a vários modelos e fontes. A aplicabilidade é observada na amostra e não universal.

A severidade máxima do agrupamento alimenta o farol; os contadores permanecem separados. A recorrência é medida por agrupamentos na janela de recência (padrão 7 dias), não por timestamps individuais. Alta histórica só é avaliada se estiver no recorte. Nenhum farol certifica condição operacional. O indicador de indução pelo operador é classificação informada pela fonte, não atribuição de culpa.

## Glossário e integração de conhecimento

A aba Glossário é gerada automaticamente ao importar qualquer um dos formatos nativos. Filtros: modelo, tipo de máquina, família, sistema proposto e pesquisa textual. A exportação do glossário contém apenas metadados técnicos e descrições, sem ativos, séries, localizações, horários ou contadores. Os arquivos de glossário extraídos de dados reais ficam fora do repositório.

Classificação de máquinas por modelo e de sistemas por termos técnicos em PT/EN. Casos ambíguos permanecem como A revisar. FMI e descrições são utilizados para sugerir uma categoria de condição detectada. Não inferir modo de falha físico, causa raiz, teste específico ou peça a trocar sem validação OEM. A taxonomia é interpretativa e não homologada. As referências de arquitetura consultadas são [FMEA Database Mining](https://github.com/pedromaintenance/fmea-database-mining) e [Maintenance Superinteligence](https://github.com/pedromaintenance/maintenancesuperinteligence); mantêm separadas as entidades função, sintoma, evidência, hipótese, modo de falha e mecanismo.

## Privacidade

Na importação local, a série completa é a chave técnica do equipamento. A TAG de cada registro é preservada e, nas visões agregadas, é exibida a TAG do registro mais recente da base. Localização não integra o modelo. TAG e série são visíveis nos painéis e exportações operacionais, portanto estes arquivos não devem ser publicados sem autorização. A aplicação descarta o endereço e suprime correspondências literais conhecidas de identificadores e localização da descrição técnica; não substitui revisão humana de texto livre. A demonstração pública é inteiramente fictícia.

Sprites opcionais do [P.O.R.C.A.R.I.A.](https://github.com/pedromaintenance/porcaria-voce-quebra-eu-conserto) consultados diretamente do repositório público, desativados por padrão; nenhum dado de importação acompanha a requisição.

## Limites e validação

Arquivos CSV/TSV, JSON, XML sem DTD, XLSX com leitura local ZIP/XML (navegadores com DecompressionStream deflate-raw; sem execução de fórmulas/macros). Limite inicial de 75 MB. Não suporta XLS legado, ZIP64 ou calendário Excel 1904. A exportação nativa é reconhecida por nomes de campos/cabeçalhos; formatos genéricos não são aceitos nesta revisão. A sintaxe JavaScript e testes unitários de normalização, distinção de ativos por série completa, preservação dos três contadores e reconhecimento de cabeçalho foram verificados. A equivalência dos quatro arquivos fornecidos foi conferida fora da aplicação; falta homologação ponta a ponta do navegador com cada arquivo real. Sem integração SAP, sem atualização automática e sem autoridade operacional.

## v0.3 — Investigação e análise comparativa

- Dossiê por ativo, com TAG e série originais, tipo de máquina, farol, sistemas, códigos e exportação local. Os cards de frota abrem o dossiê.
- Filtros adicionais: categoria de máquina, condição detectada e indicação de indução pelo operador (não atribui culpa).
- Filtro de severidade nativa por presença do nível, sem descartar os demais contadores no agrupamento selecionado.
- Rankings e Pareto alternam entre quantidade de agrupamentos e soma dos contadores; o Pareto distingue famílias de código e utiliza o denominador correspondente à métrica. Tendência e mapa de calor continuam contando agrupamentos.
- Comparação com janela anterior de mesma duração, respeitando filtros; variação não é taxa de falha e não é exibida quando a janela anterior começa antes do primeiro registro disponível ou tem denominador zero.
- Correlação temporal exploratória por pares de códigos distintos no mesmo ativo, com janelas de 1/5/15/60 minutos, número de ativos, pares de agrupamentos e intervalos. Limite de 150 mil comparações; resultado parcial sinalizado e sem exportação. Não implica simultaneidade real ou causa comum.
- Melhorias de seleção de delimitador CSV, validação de contadores inteiros seguros. A marca vetorial oficial é incorporada localmente.

Testes de funções puras: soma por métrica, isolamento por ativo, contagem de pares, janela comparativa e limite de processamento. Sintaxe de todos os scripts verificada. A homologação dos quatro formatos no navegador permanece pendente. O HTML continua autossuficiente; adoção de bibliotecas externas vendorizadas e modularização serão etapas independentes, com testes de segurança e atualização do workflow.

## v0.3.1 — Interface mobile

- Até 760 px: navegação inferior fixa com Painel, Frota, Fila, Dossiê e menu Mais (Registros, Glossário, Correlações, Método); cabeçalho oficial compacto, áreas de toque, suporte a safe areas e filtros/importação recolhíveis.
- Indicadores em duas colunas, gráficos com rótulos acima das barras, cartões de frota responsivos, tabelas em cartões rotulados com alternância para tabela horizontal.
- Fila, registros e glossário paginados: 20 por página no celular, 100 no desktop; controles adicionais após as listas no celular. A exportação integral dos recortes permanece disponível.
- Dados, cálculos e processamento local mantidos. Sintaxe JavaScript e unicidade dos IDs estáticos verificadas; testes visuais e de navegação em dispositivos reais pendentes.

## v0.3.2 — Desktop Workstation

- A partir de 761 px: cabeçalho compacto, menu lateral recolhível, navegação agrupada em monitoramento, investigação e conhecimento, títulos e contexto por seção.
- Períodos rápidos (7/30 dias e todo o histórico), controles de dados/filtros recolhíveis e chips removíveis de filtros ativos, preservando o intervalo ao limpar seleções.
- Visão geral com indicadores compactos, distribuição de gráficos em 12 colunas, gráfico de evolução prioritário, expansão por painel e melhor aproveitamento de monitores largos.
- Frota com quatro totais por prioridade de triagem; tabelas com cabeçalho fixo, linhas alternadas, rolagem própria e paginação existente.
- O layout de até 760 px mantém navegação inferior, cartões e filtros recolhíveis. Não há alteração nas regras analíticas, persistência ou envio de dados. Verificados sintaxe dos scripts, seções e IDs estáticos; renderização e interação ponta a ponta em navegadores ainda não homologadas.

## v0.4.0 — Fundação modular e ingestão

- Vite: build com base relativa para GitHub Pages; o código legado permanece em scripts clássicos nesta transição.
- Papa Parse: leitura CSV/TSV com delimitador detectado ou declarado, sem conversão automática de códigos para números.
- SheetJS CE 0.20.3: leitura XLSX com valores brutos, sem avaliação de fórmulas, preservando o calendário Excel 1900; limite de 250 mil linhas/256 colunas por planilha. Pacote distribuído pelo CDN oficial **na instalação**, não no navegador.
- Ajv: validação estrutural de cada linha antes da normalização; validações semânticas existentes (datas, contadores, campos obrigatórios) continuam aplicadas. XML/JSON usam os parsers nativos.
- Vitest: testes de parsing e validação com dados fictícios.
- Playwright: smoke tests desktop e mobile das quatro exportações sintéticas, preservação de TAG e série completas, ausência de localização no DOM, ausência de requisições externas durante importação e navegação.
- GitHub Actions: validação em pull requests e build/testes obrigatórios antes de publicar `dist/` no Pages. Não inclui arquivos operacionais.
- Dependências diretas fixadas por versão; lockfile transitivo ainda precisa ser gerado e versionado em ambiente com npm. Não há alegação de auditoria de segurança concluída.

Comandos: `npm install`, `npm test`, `npm run build`, `npx playwright install chromium`, `npm run test:e2e`. O painel Qualidade e metodologia indica quando os adaptadores empacotados estão ativos. Sem o bundle, mantém-se o caminho legado de contingência.

Próximas etapas: MiniSearch, Cytoscape.js, persistência Dexie opcional e separação progressiva do motor legado. A homologação com exportações reais deve ser local e nunca por fixtures operacionais no repositório público.

## v0.4.1 — Visual Intelligence

- Apache ECharts 6.1.0, empacotado localmente: evolução diária empilhada por severidade máxima do agrupamento (zoom para séries longas), severidade em rosca, Pareto com barras e percentual acumulado sobre o recorte completo, rankings horizontais, mapa de calor por ativo/dia e gráficos de dossiê. Clique em séries para filtrar o recorte; a data continua sendo início UTC do agrupamento.
- Tabulator 6.3.1, empacotado localmente: fila, registros, glossário, dossiê e correlações no desktop, com ordenação, filtros por coluna, paginação local de 25/50/100 e ajuste de largura. Filtros internos da tabela não alteram os indicadores gerais nem os CSVs existentes; a interface informa essa distinção. No mobile mantêm-se os cartões e tabelas nativas.
- Os gráficos recebem somente projeções de registros normalizados; as tabelas recebem campos permitidos e exibem texto simples. TAG e série são exibidas localmente; localização não é transmitida a esses adaptadores. Sem CDN em tempo de execução.
- Corrigida disponibilidade de todos os níveis de severidade presentes no agrupamento e religados os controles globais ao pipeline de renderização mais recente.
- Testes de contratos dos gráficos, inicialização dos adaptadores, filtro de severidade mista e consulta Tabulator acrescentados ao CI. A sintaxe clássica foi verificada; instalação, build e testes executados em browser ainda precisam de confirmação no Actions. O lockfile ainda não foi gerado.

## v0.4.2 — Analytical Engine

- DuckDB-Wasm 1.29.0 e Apache Arrow 17.0.0 (dependência de suporte), com worker MVP e arquivo WebAssembly empacotados pelo Vite. Carregamento sob demanda, sem CDN em execução. Documentação: https://duckdb.org/docs/current/clients/wasm/instantiation e https://duckdb.org/docs/current/clients/wasm/data_ingestion.
- Laboratório SQL em desktop e mobile: sete consultas fixas de agrupamento (ativo/modelo, categoria/modelo, família/código/ECM, sistema/modelo, ECM/sistema, dia UTC, severidade máxima). Consulta somente o recorte filtrado; até 250 mil linhas e 500 grupos por resultado.
- Contrato de projeção com campos permitidos: série como chave, TAG, classificação de máquina/modelo, família/código/fonte/sistema, dia UTC, severidade e contadores. Não inclui endereço, descrição livre ou arquivo original.
- Banco temporário em memória; sem SQL arbitrário ou persistência; extensões automáticas e acesso externo desabilitados via configuração SQL. Ao concluir, a conexão e o worker são encerrados.
- Paridade JavaScript × DuckDB de sete totais: agrupamentos, ativos distintos, contagem informada, alto, médio, baixo e linhas com três contadores nativos. Totais nativos ausentes não são inventados. Divergências e resultados desatualizados bloqueiam exportação. O motor JavaScript continua sendo a referência dos dashboards nesta fase.
- Testes unitários do contrato, projeção e paridade; smoke tests Playwright de inicialização real, consulta, privacidade e invalidação de resultado. As funções puras foram exercitadas separadamente; a execução do WASM, instalação de dependências, build e CI ainda requerem confirmação. Não se alega ganho de desempenho medido.

## v0.4.2.1 — Identificação operacional do cliente

A anonimização se aplica apenas aos dados destinados ao desenvolvimento, demonstração e publicação pública; a base de demonstração permanece sintética. Na sessão do cliente, TAG e série completas permanecem em memória e nos recortes exportados. A série é a chave estável, não a TAG: ativos diferentes podem compartilhar TAG, e mudanças de TAG não fragmentam o histórico da série. Visões agregadas apresentam a TAG mais recente disponível na base importada; registros e CSV de registros mantêm a TAG de origem. Sem localização, persistência automática ou envio de telemetria. Sprites externos são restritos à demonstração. Glossário mantém metadados técnicos, sem colunas identificadoras de ativos. Teste de identidade com TAG duplicada e mudança de TAG executado em função pura; smoke tests de navegador atualizados, ainda pendentes de execução confirmada.

## v0.4.3 — Knowledge & Correlation Engine

- MiniSearch 7.1.2: índice de metadados técnicos do glossário em memória, reconstruído na troca de base. Pesquisa inteligente com normalização de acentos, relevância por campo, todos os termos e aproximação textual. Consultas com números desabilitam aproximação; CID/FMI/EID/SPN/EC explícitos são conferidos nos respectivos campos. Modo expressão exata e filtros de aplicabilidade preservados. Sem indexar TAG, série ou localização como campos do glossário.
- Cytoscape.js 3.30.4: rede não direcionada de associações temporais entre códigos qualificados por modelo, ECM e família. Ligações dimensionadas por pares observados, nós dimensionados pelo grau na rede exibida (não criticidade). Zoom, arraste, enquadramento, seleção de nó/ligação e destaque da vizinhança. Limites de 20/40/70/100 ligações, ordenação por ativos distintos ou pares. Resultados parciais sinalizados.
- Correlação conserva a série como chave para não cruzar equipamentos e distingue códigos iguais em fontes diferentes. Não representa causalidade, probabilidade de falha ou sequência física confirmada. A tabela permanece disponível mesmo se o grafo falhar.
- Testes das funções puras de correlação e projeção executados, incluindo isolamento por ativo, distinção de ECM e limite de processamento. Testes Vitest para busca e Playwright para integração desktop/mobile adicionados; execução completa do build e do CI permanece pendente.
- Bibliotecas locais empacotadas no build; sem persistência automática. Próxima etapa: Dexie.js com histórico opt-in e política explícita de exclusão.

## v0.4.4 — Local Investigation History

- Dexie.js 4.0.11, IndexedDB local, banco dedicado `pm-fault-intelligence-investigations-v1`. Abertura somente mediante autorização explícita a cada sessão; não há gravação automática, sincronização ou login. O fechamento não apaga casos já gravados. Não há criptografia própria nem isolamento de contas no mesmo perfil/origem do navegador.
- A partir do Dossiê, capturar a série e TAG originais, modelo, período, filtros, contadores e até 50 grupos de evidência (fonte, código, sistema, prioridade, contagem de agrupamentos e primeiro/último início UTC). O limite e o total de grupos são exibidos. Não armazena o arquivo importado, localização ou todas as linhas de telemetria.
- Caderno técnico com título, hipótese, observações, próxima ação, referência/nota SAP opcional e status manual. Estados: Aberta, Em investigação, Aguardando evidência, Encaminhada, Concluída. Não altera os faróis nem significa liberação operacional ou lançamento no SAP.
- Reabrir casos após recarregar o aplicativo, pesquisar TAG/série/título/referência, filtrar por status, revisar os campos editáveis sem substituir a evidência capturada, exportar JSON, excluir individualmente ou excluir todos mediante confirmação. Máximo de 500 casos; transações verificam a revisão antes de modificar/excluir. Não há restauração automática via JSON nem log completo de versões anteriores.
- A demonstração continua sintética e é identificada nos casos. O cliente mantém TAG e série reais na sessão e nos casos que autorizar salvar. O texto livre é de responsabilidade do usuário; não inserir dados desnecessários. O armazenamento é dependente do navegador, perfil e origem e pode ser perdido por limpeza de dados ou políticas de retenção.
- Contratos puros de captura, exclusão de campos não permitidos, limites e revisão exercitados; testes Vitest e Playwright de autorização, persistência, reabertura, edição e exclusão adicionados. A execução real do IndexedDB e o build/CI completo ainda precisam de confirmação. Todas as 12 bibliotecas planejadas estão agora presentes no código da branch; não equivale a homologação.
- Próxima etapa: v0.4.5, consolidação: confirmar versões, gerar lockfile, executar instalação/build/testes desktop e mobile, corrigir regressões e só então promover ao main/Pages. A integração FMEA e diagnóstico diferencial vêm depois da homologação.

## v0.4.5 — Consolidação para beta pública

- Revisão de sintaxe conjunta dos seis scripts clássicos, validação da soma dos contadores e preservação dos campos técnicos de fabricante, modelo, família e fonte; TAG e série originais permanecem locais. A localização não integra o modelo.
- Vite atualizado para 7.3.8. CI utiliza npm ci quando há lockfile versionado; na primeira instalação gera e retém o lockfile como artefato para revisão. Testes unitários, build e testes Playwright permanecem obrigatórios para publicar no Pages. Relatórios de navegador são retidos para diagnóstico.
- Beta pública solicitada para avaliação; a integração de código não equivale à homologação. A execução real do CI e a ingestão dos quatro arquivos reais precisam ser confirmadas. Não publicar arquivos reais ou casos locais no repositório.

## v0.4.6 — Identidade operacional

A TAG e a série originais permanecem visíveis na importação; somente o endereço conhecido é suprimido da descrição operacional. O glossário separadamente omite identificadores literais. A TAG exibida nas agregações é a última TAG não vazia disponível na base; não se inventa nome para ativos sem TAG na origem. A faixa de status distingue demonstração, importação e versão. Teste isolado de ingestão com cabeçalhos em português e dados fictícios confirmou TAG, série e ausência do endereço. Teste de navegador atualizado; publicação e CI ainda dependem do GitHub Actions.

## v0.4.7 — Ilustrações locais da frota

Oito sprites originais do P.O.R.C.A.R.I.A. são copiados em build e recuperação a partir de commit fixado, com verificação do hash Git de cada arquivo. São servidos pelo próprio Pages, habilitados por padrão na demonstração e na base importada. Mapeamento explícito por família/modelo; modelos sem arte correspondente mantêm ícone, sem confundir perfuratrizes ou escavadeiras diferentes. Dossiê e frota exibem referência visual. Corrigido atributo de prontidão SQL utilizado nos testes Playwright. Nenhum identificador de ativo participa da URL da imagem.

## v0.4.8 — Auditoria de assets

Página independente `/assets-audit/`, gerada nas duas rotas do Pages com o mesmo mapeamento de sprites do aplicativo. Catálogo inicial de 27 modelos de referência (não representa inventário nem quantidades de uma frota), filtros por categoria e situação, verificação de carregamento real, inventário com hash Git, exportação CSV da auditoria e das pendências (inclusive variantes com referência de família). O botão Auditar modelos da base envia somente nomes distintos de modelos em memória por postMessage restrito à mesma origem. Sem TAG, série, localização ou contadores. Corrigido também o acesso a machineType na inicialização e à célula de validação SQL. Testes de navegador ainda a confirmar.

## v0.4.9 — Comparativo de falhas

Nova seção Monitoramento > Comparativo de falhas. Presets de presença por equipamento, agrupamentos empilhados por descrição e equipamentos por falha. Eixos e séries configuráveis (TAG/série, modelo, sistema, descrição, código qualificado, família, ECM, severidade máxima, condição, dia UTC), seleção múltipla de séries, medidas de presença, agrupamentos e contadores totais/por nível, colunas agrupadas/empilhadas e matriz. Respeita filtros globais; chave de ativo por série, TAG visual e série em caso de ambiguidade. Limites gráficos explícitos; CSV longo inclui todas as células observadas selecionadas, inclusive fora dos limites do gráfico. SVG inclui legenda. Ausência de registro não implica ausência física de falha. SVG nativo funciona também na recuperação. Testes de contrato e navegador adicionados.

## v0.4.10 — Comparativo legível

Séries positivas selecionadas antes de classificar categorias pelo valor realmente exibido; eixos e legendas vazios ocultados, CSV integral preservado. Ordenação nominal reorganiza os maiores. Visual automático responsivo, barras horizontais com rótulos multilinha, colunas sem inclinação, mapa de calor esparso e ranking de ativos distintos por falha. Ativos distintos por célula não são aditivos entre falhas. Testes de regressão adicionados.

## v0.4.11 — Perfis e exploração comparativa

Perfis locais opt-in (até 40), com configuração visual, filtros técnicos opcionais e seleção técnica opcional. Não salva datas nem filtros de ativo individual; nomes e descrições livres podem conter texto operacional, use perfil autorizado. Aplicação aborta se filtro salvo não existir na base. Seleção e remoção em lote de resultados pesquisados, cobertura do valor conhecido e legenda completa da matriz. Exportação SVG com cabeçalho, período, cobertura e legenda multilinha, incluindo identificação das séries longas da matriz e escala de cor coerente. Não há sincronização. Testes desktop/mobile adicionados.
