# Pedro Maintenance — Fault Intelligence v0.2

Ferramenta independente de triagem de alarmes e construção de glossário de códigos. Não é um sistema de diagnóstico homologado, nem substitui literatura OEM, avaliação de segurança ou o sistema oficial de manutenção.

## Executar

Abra `index.html` em navegador moderno ou hospede como site estático. A demonstração inicial contém apenas dados sintéticos. A importação nativa reconhece CSV, XLSX, JSON e XML do VisionLink. Os arquivos são lidos localmente; não há upload nem persistência automática. A versão pública não contém registros operacionais.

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

A chave da fila é ativo pseudonimizado + fonte + família + código completo. A chave do glossário é fabricante + modelo + fonte + família + CID/FMI/EID/SPN + descrição. A descrição original é preservada, salvo normalização do apóstrofo de proteção do marcador CSV e supressão de identificadores. Um mesmo código pode ser associado a vários modelos e fontes. A aplicabilidade é observada na amostra e não universal.

A severidade máxima do agrupamento alimenta o farol; os contadores permanecem separados. A recorrência é medida por agrupamentos na janela de recência (padrão 7 dias), não por timestamps individuais. Alta histórica só é avaliada se estiver no recorte. Nenhum farol certifica condição operacional. O indicador de indução pelo operador é classificação informada pela fonte, não atribuição de culpa.

## Glossário e integração de conhecimento

A aba Glossário é gerada automaticamente ao importar qualquer um dos formatos nativos. Filtros: modelo, tipo de máquina, família, sistema proposto e pesquisa textual. A exportação do glossário contém apenas metadados técnicos e descrições, sem ativos, séries, localizações, horários ou contadores. Os arquivos de glossário extraídos de dados reais ficam fora do repositório.

Classificação de máquinas por modelo e de sistemas por termos técnicos em PT/EN. Casos ambíguos permanecem como A revisar. FMI e descrições são utilizados para sugerir uma categoria de condição detectada. Não inferir modo de falha físico, causa raiz, teste específico ou peça a trocar sem validação OEM. A taxonomia é interpretativa e não homologada. As referências de arquitetura consultadas são [FMEA Database Mining](https://github.com/pedromaintenance/fmea-database-mining) e [Maintenance Superinteligence](https://github.com/pedromaintenance/maintenancesuperinteligence); mantêm separadas as entidades função, sintoma, evidência, hipótese, modo de falha e mecanismo.

## Privacidade

A normalização usa série completa apenas em memória para distinguir ativos com prefixos iguais. Em tela e nos recortes: pseudônimo PM-### e cinco primeiros caracteres da série seguidos de ***. Não existe mapa reversível persistido. TAG e localização são descartadas. A aplicação elimina correspondências literais dos identificadores e endereços da descrição técnica; não substitui revisão humana de texto livre. Exportações de recorte ainda podem revelar composição e padrões de operação; não publicar sem autorização. A base sintética não é derivada da operação.

Sprites opcionais do [P.O.R.C.A.R.I.A.](https://github.com/pedromaintenance/porcaria-voce-quebra-eu-conserto) consultados diretamente do repositório público, desativados por padrão; nenhum dado de importação acompanha a requisição.

## Limites e validação

Arquivos CSV/TSV, JSON, XML sem DTD, XLSX com leitura local ZIP/XML (navegadores com DecompressionStream deflate-raw; sem execução de fórmulas/macros). Limite inicial de 75 MB. Não suporta XLS legado, ZIP64 ou calendário Excel 1904. A exportação nativa é reconhecida por nomes de campos/cabeçalhos; formatos genéricos não são aceitos nesta revisão. A sintaxe JavaScript e testes unitários de normalização, distinção de ativos com prefixo igual, preservação dos três contadores, máscara de série e reconhecimento de cabeçalho foram verificados. A equivalência dos quatro arquivos fornecidos foi conferida fora da aplicação; falta homologação ponta a ponta do navegador com cada arquivo real. Sem integração SAP, sem atualização automática e sem autoridade operacional.
