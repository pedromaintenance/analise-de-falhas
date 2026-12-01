# Pedro Maintenance — Fault Intelligence v0.1

Painel independente para análise exploratória e triagem de alarmes de equipamentos, preparado para receber exportações do VisionLink. Não é ferramenta oficial Caterpillar nem substitui procedimentos OEM, avaliação de segurança ou sistema de manutenção.

## Executar
Abra `index.html` em um navegador moderno. Não requer servidor, conta ou instalação. Pode ser hospedado como site estático (GitHub Pages, por exemplo), se a hospedagem for configurada. O repositório público contém somente código e geração de dados fictícios.

1. Explore os 680 registros sintéticos demonstrativos (15 ativos fictícios).
2. Importe CSV, TSV ou XLSX; escolha aba, linha de cabeçalho, formato de data e fuso, revise o mapeamento e confirme.
3. Use a janela padrão de sete dias (referência: último dia da base), filtros, gráficos e fila de investigação.
4. Exporte registros ou agrupamentos filtrados para análise autorizada. O botão de exemplo sintético exporta somente dados fictícios, independentemente do arquivo carregado.

## Contrato de ingestão
| Campo | Obrigatório | Observação |
| --- | --- | --- |
| Ativo | Sim | Identificador estável no arquivo |
| Código completo | Sim* | Ou CID/EID separado; FMI opcional |
| Data / última ocorrência | Sim | ISO com offset, DMY/MDY, serial Excel 1900 |
| Modelo, ECM, sistema | Não | Se ausente, fica Não informado |
| Severidade | Não | Alta/Média/Baixa por termos explícitos em PT/EN; desconhecida caso contrário |
| Descrição, tipo, estado | Não | Texto de origem |
| Contagem, horímetro | Não | Número não negativo; não é imputado |

CSV/TSV com aspas, delimitadores comuns, UTF-8 e fallback Windows-1252. XLSX com leitor local de ZIP/XML; não executa fórmulas, macros ou links externos, usa valores armazenados. Não suporta XLS legado, ZIP64 ou calendário 1904. Limite inicial de 75 MB por arquivo; XLSX depende do suporte do navegador a DecompressionStream('deflate-raw'). Cabeçalhos são sugestões revisáveis. Datas são normalizadas a UTC; dados sem offset usam fuso escolhido (padrão UTC-03). Base real ainda não localizada: aliases e semântica da exportação VisionLink precisam de validação.

## Modelo analítico
- Linha importada = registro, não falha funcional nem ocorrência única.
- Grupo = ativo + ECM + código completo. Não agrupar códigos só pelo FMI ou pelo número do evento sem contexto.
- Duplicatas potenciais são reportadas e mantidas: não há chave de evento validada.
- Contagem informada é somada separadamente, sem supor se é cumulativa ou incremental.
- Janela de recência configurável, padrão 7 dias, termina no fim UTC da data selecionada. Limite provisório de recorrência média: 3 registros do mesmo grupo nessa janela.
- Alta recente: vermelho; alta histórica ou média recente: amarelo; baixa recente sem evidência maior ou indefinida: verde; sem evidência recente ou severidade desconhecida: cinza. Recorrência média eleva posição dentro da fila. O pior grupo domina o farol por ativo; os faróis se referem ao recorte filtrado, não à condição operacional em tempo real.
- Alta histórica só pode ser avaliada se estiver no recorte. Não se infere estado ativo, causa raiz, disponibilidade, MTBF, MTTR ou liberação operacional.
- A fila sugere investigação e consulta OEM; decisão técnica e registros formais são externos.

## Visual e sprites
Tema PM provisório em preto, grafite e amber gold (#C3942C); marca vetorial provisória de engrenagem. Separação visual via variáveis CSS. Sprites opcionais verificados no repositório público `pedromaintenance/porcaria-voce-quebra-eu-conserto`, em `phaser-play/assets/equipment/`: cat777e_v3.webp, cat6030.png, sandvik_dr410i_v2.webp. Desativados por padrão; ativação consulta os arquivos públicos diretamente, sem parâmetros de dados importados e com referrer suprimido. Outros modelos usam pictograma genérico.

## Privacidade e versão corporativa
Não há backend, telemetria, bibliotecas externas nem persistência automática de arquivos. Dados reais permanecem em memória no navegador; não são incluídos no repositório. Exportação de recortes conserva dados originais e deve permanecer no ambiente autorizado. A demonstração é sintética, não anonimização reversível. Não publicar dados corporativos, mesmo com tags trocadas, sem autorização e revisão de série, coordenadas, nomes, datas, padrões operacionais e texto livre. Para a versão oficial privada, separar tema, integração autorizada e configuração de regras OEM.

## Validação inicial
Sintaxe JavaScript verificada. Dez verificações de lógica executadas: CSV com aspas/quebra de linha, CSV com aspas escapadas, data/fuso, rejeição de data inválida, severidade numérica desconhecida, severidade Grave, separação ECM, alta recente, alta histórica e recorrência média. Ainda faltam teste de interface em navegador, importação XLSX real, comparação com exportação VisionLink e validação de regras de severidade por modelo/ECM. Não considerar v0.1 homologada.
