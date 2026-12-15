# Playbook - 26 Regras de Cálculo

## R1: Regional
A regional sai do estado de circulação (uf). Cada estado pertence a uma regional só. Maiúscula ou minúscula tanto faz. Estado fora de qualquer regional: erro `uf_sem_regional`.

## R2: Sem estado, só regional da base
Sem estado, só dá pra cotar se a base trabalha com uma regional só: vale ela. Se trabalha com mais de uma, é erro `uf_obrigatoria`.

## R3: Base precisa ter regional
A base precisa ter a regional habilitada. Se não tiver: erro `regional_fora_da_base`. Base que não existe: erro `base_inexistente`.

## R4: Tabela vigente na data
Cada regional tem tabelas com vigência. Vale a tabela em que `vigente_de ≤ data ≤ vigente_ate`. Se mais de uma servir, vale a de `vigente_de` mais recente. Nenhuma: erro `sem_tabela_vigente`.

## R5: Tipo diz categorias
O `tipo` diz em quais categorias o veículo pode cair: `carro` → `carro`, `importado`, `caminhonete_especial` ou `van`; `moto` → `moto`; `caminhao` → direto pra `caminhao`.

## R6: Lista de veículos da tabela
Cada tabela tem sua lista de veículos. Vale a lista da tabela escolhida na R4.

## R7: Normalização de marca e modelo
Antes de comparar, marca e modelo são normalizados: tira acento, passa pra maiúscula e apaga tudo que não for letra ou número.

## R8: Busca na lista
Na lista, procurar nas categorias da R5, só na marca: 1. versão igual ao modelo vence qualquer família; 2. senão, família pelo qual o modelo começa; se mais de uma servir, vence a mais longa.

## R9: Ano mínimo
A marca pode ter um ano mínimo na categoria. Veículo mais velho: fora da tabela, motivo `ano_nao_coberto`.

## R10: Faixa pelo valor FIPE
A faixa é procurada entre as faixas da categoria. O valor FIPE cai na faixa em que `fipe_de_centavos ≤ valor ≤ fipe_ate_centavos`.

## R11: Teto
O teto da categoria é o maior `fipe_ate_centavos` dela. Valor acima do teto: fora da tabela, motivo `acima_do_teto`.

## R12: Planos na faixa
Aparecem os planos que têm mensalidade na faixa e atendem a regional, na ordem de `planos[].ordem`.

## R13: Plano escolhido
Faixa sem nenhum plano: erro `sem_plano_na_faixa`. O plano escolhido precisa estar entre os que apareceram; senão, erro `plano_indisponivel`.

## R14: Adesão de tabela
A adesão de tabela é a `adesao_centavos` da faixa; se estiver vazia, a `adesao_padrao_centavos` da tabela.

## R15: Participação
A participação é uma só pra cotação: `fixa` é o valor em centavos; `percentual` é `bps` centésimos de por cento do valor FIPE.

## R16: Rastreador
O rastreador só informa se a faixa exige. Não tem preço.

## R17: Arredondamento
Só há divisão na participação percentual e no cupom. Os dois arredondam meio centavo pra cima.

## R18: Serviços de um plano
Os serviços de um plano são a composição dele naquela regional, na ordem da lista.

## R19: Adicionais oferecidos
Os adicionais oferecidos num plano são os da composição dele na regional, com o preço que está ali.

## R20: Adicional soma mensalidade
Adicional marcado soma o preço na mensalidade final daquele plano. A mensalidade de tabela não muda, e a adesão também não.

## R21: Adicionais conflitantes
Dois adicionais que se excluem não podem ir juntos no mesmo plano: erro `adicionais_conflitantes`.

## R22: Cupom desconto
Cupom (5, 10 ou 15) dá desconto na mensalidade final de todos os planos, já com adicionais. Nunca mexe na adesão nem na participação.

## R23: Adesão combinada
A adesão pode ser combinada com o cliente, plano a plano, com qualquer valor de zero pra cima. A de tabela fica guardada como original e a combinada como final.

## R24: Mensalidade não editável
A mensalidade é sempre a da tabela, mais adicionais, menos cupom.

## R25: Validade da proposta
A proposta é válida até a data da cotação + 7 dias.

## R26: Gravação como retrato
Gerar a cotação grava um retrato que nunca muda: número sequencial, data e hora, quem cotou, regional, tabela, faixa, categoria, veículo e valor FIPE; adesão e participação; e, por plano: dados completos.
