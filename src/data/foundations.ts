import type { FoundationDefinition } from '../types';

/**
 * Biblioteca estruturada com os 27 fundamentos mínimos previstos no Dossiê.
 * Referências centrais: CTB (arts. 257, 267, 280, 281, 281-A, 282, 284, 285, 286 e 288)
 * e Resoluções CONTRAN nº 900/2022 e nº 918/2022.
 * Nota: nunca promete anulação automática; pede análise do caso concreto e conferência documental.
 */
export const FOUNDATIONS_LIBRARY: FoundationDefinition[] = [
  {
    id: 'f01_expedicao_fora_prazo',
    title: 'Notificação da autuação expedida fora do prazo legal',
    shortDescription: 'Quando a expedição da notificação ultrapassa o prazo de 30 dias previsto no art. 281, parágrafo único, II, do CTB.',
    phases: ['autuacao', 'penalidade', 'jari_negada', 'ppd_suspensao'],
    categories: ['geral', 'velocidade', 'sinalizacao', 'conduta', 'documento', 'ppd_suspensao'],
    strength: 'forte',
    recommendedProofs: [
      'Cópia da Notificação da Autuação mostrando a data de expedição/postagem',
      'Envelope ou comprovante dos Correios/SNE com data de emissão',
    ],
    legalBasis: 'Art. 281, parágrafo único, inciso II, do CTB e Resolução CONTRAN nº 918/2022',
    riskAlert: 'O prazo conta pela data de EXPEDIÇÃO pelo órgão, e não pela data em que a carta chegou à residência. Confira a data de expedição impressa.',
    legalTextFormal:
      'Verifica-se, pelos dados constantes da notificação apresentada, possível inobservância do prazo legal para expedição da Notificação da Autuação, previsto no art. 281, parágrafo único, inciso II, do Código de Trânsito Brasileiro e disciplinado pela Resolução CONTRAN nº 918/2022. Requer-se a conferência da data efetiva de expedição/postagem nos registros oficiais do órgão autuador e, confirmada a extrapolação do prazo legal, o arquivamento do Auto de Infração.',
    legalTextDirect:
      'Conforme as datas informadas na notificação, há indício de que a Notificação da Autuação foi expedida após o prazo legal de 30 dias previsto no art. 281, parágrafo único, II, do CTB (Resolução CONTRAN nº 918/2022). Solicita-se que o órgão confira a data real de expedição e, confirmado o atraso, arquive o auto de infração.',
  },
  {
    id: 'f02_falta_tipificacao',
    title: 'Falta de tipificação ou enquadramento claro',
    shortDescription: 'Auto de infração sem código, artigo ou enquadramento legal claro que permita saber exatamente qual regra teria sido violada.',
    phases: ['autuacao', 'penalidade', 'jari_negada', 'ppd_suspensao'],
    categories: ['geral', 'velocidade', 'sinalizacao', 'conduta', 'documento', 'ppd_suspensao'],
    strength: 'forte',
    recommendedProofs: ['Cópia legível da notificação e/ou do Auto de Infração (AIT)'],
    legalBasis: 'Art. 280, inciso I, e art. 281, parágrafo único, inciso I, do CTB',
    riskAlert: 'Confirme se o código ou artigo não está impresso em outro campo da folha (como no verso ou no cabeçalho).',
    legalTextFormal:
      'O art. 280, inciso I, do CTB exige que o Auto de Infração contenha a tipificação precisa da infração imputada. No documento analisado, constata-se ausência ou imprecisão do enquadramento legal, o que dificulta a compreensão exata da conduta atribuída e prejudica o exercício pleno do contraditório. Pede-se a análise da regularidade formal do auto, nos termos do art. 281, parágrafo único, I, do CTB.',
    legalTextDirect:
      'O art. 280, I, do CTB exige a indicação clara da tipificação da infração no auto. No documento recebido, o enquadramento não aparece de forma clara ou completa, prejudicando a defesa. Solicita-se a verificação da consistência do auto e seu arquivamento caso confirmada a irregularidade.',
  },
  {
    id: 'f03_local_data_hora',
    title: 'Local, data ou hora ausentes ou contraditórios',
    shortDescription: 'Falta de indicação precisa ou contradição quanto ao local, data ou horário da suposta infração.',
    phases: ['autuacao', 'penalidade', 'jari_negada', 'ppd_suspensao'],
    categories: ['geral', 'velocidade', 'sinalizacao', 'conduta', 'documento', 'ppd_suspensao'],
    strength: 'forte',
    recommendedProofs: [
      'Cópia da notificação destacando o campo em branco ou contraditório',
      'Comprovante de que o veículo/condutor estava em outro local, se houver',
    ],
    legalBasis: 'Art. 280, inciso II, e art. 281, parágrafo único, inciso I, do CTB',
    riskAlert: 'Indique exatamente qual dado está faltando ou qual é a contradição encontrada no documento.',
    legalTextFormal:
      'Nos termos do art. 280, inciso II, do CTB, o local, a data e a hora do cometimento da infração constituem requisitos essenciais do Auto de Infração. Aponta-se que tais elementos encontram-se ausentes, imprecisos ou contraditórios no caso concreto, impedindo a individualização segura do fato e comprometendo a defesa. Requer-se a verificação da consistência do auto e sua invalidação, se confirmada a falha.',
    legalTextDirect:
      'O art. 280, II, do CTB determina que o auto informe corretamente local, data e hora da infração. No caso, há ausência ou contradição nesses dados essenciais, o que impede conferir adequadamente o ocorrido. Requer-se a conferência do auto e seu cancelamento, caso constatada a inconsistência.',
  },
  {
    id: 'f04_placa_veiculo_divergente',
    title: 'Placa ou características do veículo divergentes',
    shortDescription: 'Divergência entre os dados do auto/notificação (placa, marca, modelo, espécie ou cor) e o veículo real.',
    phases: ['autuacao', 'penalidade', 'jari_negada', 'ppd_suspensao'],
    categories: ['geral', 'velocidade', 'sinalizacao', 'conduta', 'documento', 'ppd_suspensao'],
    strength: 'forte',
    recommendedProofs: [
      'Cópia do CRLV-e atualizado do veículo',
      'Fotos nítidas do veículo (frente, traseira e laterais)',
      'Cópia da notificação mostrando a divergência',
    ],
    legalBasis: 'Art. 280, inciso III, e art. 281, parágrafo único, inciso I, do CTB',
    riskAlert: 'Anexe sempre o CRLV atualizado e fotos reais do veículo para que o julgador consiga comparar objetivamente.',
    legalTextFormal:
      'O art. 280, inciso III, do CTB impõe a correta identificação dos caracteres da placa, marca e espécie do veículo. No caso em análise, verifica-se divergência entre os dados constantes da autuação e as características reais do veículo registrado no CRLV anexo, configurando possível erro material ou equívoco na identificação. Requer-se o cotejo documental e o consequente cancelamento da autuação.',
    legalTextDirect:
      'Há divergência entre os dados do veículo descritos na notificação e o veículo real constante no CRLV (art. 280, III, do CTB). Diante da falha na identificação, requer-se a conferência dos documentos anexos e o arquivamento do auto.',
  },
  {
    id: 'f05_orgao_agente_equipamento',
    title: 'Órgão, agente ou equipamento não identificado',
    shortDescription: 'Ausência de identificação do órgão autuador, matrícula/identificação do agente ou identificação do equipamento.',
    phases: ['autuacao', 'penalidade', 'jari_negada', 'ppd_suspensao'],
    categories: ['geral', 'velocidade', 'sinalizacao', 'conduta', 'documento'],
    strength: 'forte',
    recommendedProofs: ['Cópia completa da notificação (frente e verso) e do AIT, se disponível'],
    legalBasis: 'Art. 280, incisos IV e V, e § 2º, do CTB; Resolução CONTRAN nº 918/2022',
    riskAlert: 'Em notificações resumidas, a matrícula do agente às vezes aparece apenas na cópia integral do AIT. Peça também a juntada do AIT.',
    legalTextFormal:
      'Conforme o art. 280, incisos IV e V, do CTB, a identificação do órgão ou entidade autuadora e do agente da autoridade de trânsito ou do equipamento comprovador é elemento obrigatório do Auto de Infração. Não havendo identificação suficiente no documento apresentado, requer-se a juntada do auto original e, confirmada a omissão de requisito obrigatório, o arquivamento por inconsistência formal.',
    legalTextDirect:
      'O art. 280, IV e V, do CTB exige que conste a identificação do órgão e do agente ou equipamento que registrou a infração. Como essa informação não está clara no documento recebido, pede-se a conferência do auto original e o cancelamento caso falte esse requisito obrigatório.',
  },
  {
    id: 'f06_descricao_generica',
    title: 'Descrição genérica ou insuficiente da conduta',
    shortDescription: 'Descrição vaga que não esclarece objetivamente como a suposta infração teria ocorrido.',
    phases: ['autuacao', 'penalidade', 'jari_negada'],
    categories: ['geral', 'conduta', 'sinalizacao', 'documento'],
    strength: 'possivel',
    recommendedProofs: [
      'Cópia da notificação destacando o campo de observações/descrição',
      'Pedido de cópia integral do AIT para verificar se o agente registrou observações',
    ],
    legalBasis: 'Art. 280 do CTB, Manual Brasileiro de Fiscalização de Trânsito (MBFT) e garantia do contraditório',
    riskAlert: 'A força deste argumento depende de conferir se o Manual Brasileiro de Fiscalização exige observação obrigatória para o código específico.',
    legalTextFormal:
      'A autuação apresenta descrição excessivamente genérica, sem especificar circunstâncias concretas que permitam identificar exatamente a conduta atribuída ao condutor. Embora os atos administrativos gozem de presunção relativa de legitimidade, a ausência de detalhamento mínimo previsto para o enquadramento prejudica a ampla defesa. Requer-se a análise da cópia integral do AIT e do cumprimento das exigências do MBFT para o código autuado.',
    legalTextDirect:
      'A descrição da infração na notificação é genérica e não deixa claro exatamente o que teria acontecido no momento da autuação, dificultando a defesa. Solicita-se a conferência do auto completo e das observações exigidas para esse enquadramento.',
  },
  {
    id: 'f07_divergencia_foto_auto',
    title: 'Divergência entre foto e dados do auto',
    shortDescription: 'A imagem registrada na notificação não bate com local, data, hora, placa ou veículo descrito no auto.',
    phases: ['autuacao', 'penalidade', 'jari_negada', 'ppd_suspensao'],
    categories: ['velocidade', 'sinalizacao', 'geral'],
    strength: 'forte',
    recommendedProofs: [
      'Cópia da notificação com a fotografia legível',
      'CRLV e fotos atuais do veículo para comparação',
    ],
    legalBasis: 'Art. 280 e art. 281, parágrafo único, inciso I, do CTB',
    riskAlert: 'Destaque objetivamente qual é a diferença entre a fotografia e os dados escritos na notificação.',
    legalTextFormal:
      'Ao confrontar o registro fotográfico constante da notificação com os dados lançados no Auto de Infração, constata-se divergência objetiva que compromete a confiabilidade e a consistência da autuação. Nos termos do art. 281, parágrafo único, inciso I, do CTB, requer-se a revisão da imagem original em alta resolução e o arquivamento do auto caso confirmada a incongruência.',
    legalTextDirect:
      'Os dados escritos no auto de infração não coincidem com o que aparece na foto da notificação. Solicita-se a conferência da imagem original pelo órgão e o cancelamento da autuação diante dessa divergência objetiva.',
  },
  {
    id: 'f08_placa_clonada',
    title: 'Suspeita fundamentada de placa clonada (dublê)',
    shortDescription: 'Indícios de que outro veículo circulava com placa clonada ou em local onde o veículo real não esteve.',
    phases: ['autuacao', 'penalidade', 'jari_negada', 'ppd_suspensao'],
    categories: ['geral', 'velocidade', 'sinalizacao', 'conduta'],
    strength: 'forte',
    recommendedProofs: [
      'Boletim de Ocorrência (B.O.) registrando suspeita de clonagem/dublê',
      'Fotos detalhadas do veículo real (adesivos, rodas, retrovisores, detalhes de lataria)',
      'Comprovantes de localização na data/hora (pedágio, estacionamento, ponto eletrônico, notas fiscais)',
    ],
    legalBasis: 'Art. 281, parágrafo único, inciso I, do CTB e Resolução CONTRAN nº 969/2022 (procedimentos de veículo clonado)',
    riskAlert: 'Em casos de suspeita de placa clonada, registre Boletim de Ocorrência o quanto antes e protocole também o pedido administrativo de troca de placa junto ao DETRAN.',
    legalTextFormal:
      'Há fundados indícios de que a autuação decorre de possível clonagem de placa (veículo dublê), uma vez que o veículo do requerente apresenta características distintas ou não se encontrava no local, data e horário apontados. Anexam-se os documentos comprobatórios disponíveis e requer-se a análise minuciosa das imagens originais, bem como o cancelamento da autuação e da pontuação indevidamente atribuída.',
    legalTextDirect:
      'Existem fortes indícios de que a multa foi gerada por um veículo com placa clonada, pois o veículo do requerente não corresponde à imagem ou não estava naquele local na data e hora indicadas. Requer-se a análise das provas anexas e das imagens originais para cancelamento da autuação.',
  },
  {
    id: 'f09_equipamento_sem_identificacao',
    title: 'Equipamento sem identificação suficiente ou comprovação metrológica',
    shortDescription: 'Autuação por medidor eletrônico/radar sem identificação clara do equipamento ou sem informação de aferição.',
    phases: ['autuacao', 'penalidade', 'jari_negada'],
    categories: ['velocidade', 'sinalizacao'],
    strength: 'forte',
    recommendedProofs: [
      'Cópia da notificação mostrando ausência de dados do equipamento',
      'Consulta pública do certificado de verificação no portal do INMETRO, se disponível',
    ],
    legalBasis: 'Art. 280, § 2º, do CTB e Resolução CONTRAN nº 798/2020 (fiscalização de velocidade)',
    riskAlert: 'Não afirme que o radar está "sem aferição" sem conferir; peça que o órgão comprove a identificação e a regularidade metrológica vigente na data do fato.',
    legalTextFormal:
      'Tratando-se de infração constatada por equipamento eletrônico, o art. 280, § 2º, do CTB e as normas do CONTRAN exigem a devida identificação do aparelho e a regularidade de sua verificação metrológica pelo INMETRO na data da autuação. Como tais dados não constam de forma suficiente na notificação recebida, requer-se a conferência documental pelo órgão e, ausente a comprovação regular, o cancelamento do auto.',
    legalTextDirect:
      'Em multas registradas por equipamento eletrônico, é obrigatória a identificação adequada do aparelho e a comprovação de que estava regularmente aferido na data da infração (art. 280, § 2º, do CTB). Como esses dados não estão claros na notificação, pede-se a conferência pelo órgão e o arquivamento caso não haja comprovação regular.',
  },
  {
    id: 'f10_velocidades_limite',
    title: 'Velocidades ou limite da via não informados ou divergentes',
    shortDescription: 'Ausência ou erro na indicação da velocidade medida, velocidade considerada ou limite regulamentado da via.',
    phases: ['autuacao', 'penalidade', 'jari_negada'],
    categories: ['velocidade'],
    strength: 'forte',
    recommendedProofs: [
      'Cópia da notificação destacando os campos de velocidade medida, considerada e limite',
      'Foto da sinalização real de limite da via no trecho, se divergente',
    ],
    legalBasis: 'Art. 280 do CTB e Resolução CONTRAN nº 798/2020 (tabela de margem de erro)',
    riskAlert: 'Confira a margem de erro aplicada entre a velocidade medida e a velocidade considerada na notificação.',
    legalTextFormal:
      'Nas autuações por excesso de velocidade, é indispensável que constem de modo claro e coerente a velocidade medida, a velocidade considerada (com a dedução da margem de erro regulamentar) e o limite máximo permitido para a via. Havendo ausência ou divergência em qualquer desses parâmetros no documento analisado, requer-se a revisão técnica do registro e o arquivamento da autuação, caso confirmada a inconsistência.',
    legalTextDirect:
      'A notificação de velocidade precisa informar corretamente a velocidade medida, a velocidade considerada e o limite da via. Como há ausência ou divergência nesses números, solicita-se a conferência técnica pelo órgão e o cancelamento do auto caso o erro seja confirmado.',
  },
  {
    id: 'f11_sinalizacao_deficiente',
    title: 'Sinalização ausente, escondida ou contraditória (com prova)',
    shortDescription: 'Local sem sinalização regulamentar visível, encoberta por vegetação/obstáculos ou contraditória.',
    phases: ['autuacao', 'penalidade', 'jari_negada'],
    categories: ['sinalizacao', 'velocidade', 'geral'],
    strength: 'possivel',
    recommendedProofs: [
      'Fotos ou vídeos datados do local mostrando a ausência, obstrução ou contradição da sinalização',
      'Croqui simples ou referência exata do ponto e sentido da via',
    ],
    legalBasis: 'Art. 90, caput, do CTB (não serão aplicadas sanções por inobservância à sinalização insuficiente ou incorreta)',
    riskAlert: 'Este argumento ganha muita força quando acompanhado de fotos claras do local; sem fotos, tende a ser indeferido.',
    legalTextFormal:
      'Dispõe o art. 90 do Código de Trânsito Brasileiro que não serão aplicadas as sanções previstas no Código por inobservância à sinalização quando esta for insuficiente ou incorreta. Conforme os fatos relatados e os elementos fotográficos/documentais disponíveis, a sinalização no local encontrava-se ausente, encoberta ou contraditória, impedindo a ciência inequívoca da restrição pelo condutor. Requer-se a apreciação das provas e o cancelamento da autuação.',
    legalTextDirect:
      'O art. 90 do CTB estabelece que não cabe penalidade quando a sinalização da via é insuficiente ou incorreta. No local indicado, a sinalização estava ausente, escondida ou contraditória, conforme elementos informados. Pede-se a análise das provas e o cancelamento da autuação.',
  },
  {
    id: 'f12_local_incompativel',
    title: 'Local da infração incompatível com a descrição ou foto',
    shortDescription: 'O endereço/rodovia/km indicado não corresponde às características descritas ou ao que aparece na foto.',
    phases: ['autuacao', 'penalidade', 'jari_negada'],
    categories: ['geral', 'velocidade', 'sinalizacao'],
    strength: 'forte',
    recommendedProofs: [
      'Fotos do local real mencionado na notificação',
      'Mapa ou registro de endereço demonstrando a incompatibilidade',
    ],
    legalBasis: 'Art. 280, inciso II, e art. 281, parágrafo único, inciso I, do CTB',
    riskAlert: 'Mostre claramente por que o endereço escrito não condiz com a infração ou com a imagem.',
    legalTextFormal:
      'Constata-se incompatibilidade entre o local indicado no Auto de Infração e as circunstâncias fáticas ou o registro fotográfico associado. A imprecisão ou erro na indicação do local viola o requisito do art. 280, inciso II, do CTB e compromete a subsistência do auto. Requer-se a conferência do endereço e o consequente arquivamento.',
    legalTextDirect:
      'O local informado na notificação não corresponde à realidade da via ou ao que consta na imagem/descrição. Como o local correto é requisito obrigatório do auto (art. 280, II, do CTB), pede-se a verificação e o arquivamento da autuação.',
  },
  {
    id: 'f13_condutor_nao_identificado',
    title: 'Condutor não identificado e necessidade de indicação',
    shortDescription: 'Outra pessoa conduzia o veículo e precisa ser indicada dentro do prazo legal.',
    phases: ['autuacao', 'ppd_suspensao'],
    categories: ['geral', 'velocidade', 'sinalizacao', 'conduta', 'ppd_suspensao'],
    strength: 'possivel',
    recommendedProofs: [
      'Formulário de Indicação do Real Condutor (ou indicação pela CDT/SNE)',
      'Cópia da CNH do condutor real e documento do proprietário',
      'Assinaturas do proprietário e do condutor indicado',
    ],
    legalBasis: 'Art. 257, § 7º, do CTB e Resolução CONTRAN nº 918/2022',
    riskAlert: 'A indicação do condutor só deve ser feita com o condutor VERDADEIRO e dentro da data limite impressa na Notificação da Autuação. Declarar condutor falso é crime (art. 299 do Código Penal).',
    legalTextFormal:
      'Informa-se que o proprietário não era o condutor do veículo no momento da suposta infração, razão pela qual se ressalva e requer o regular processamento da indicação do real condutor nos termos do art. 257, § 7º, do CTB e da Resolução CONTRAN nº 918/2022, sem prejuízo da análise das demais questões formais suscitadas.',
    legalTextDirect:
      'Esclarece-se que não era o proprietário quem dirigia o veículo na ocasião, motivo pelo qual se observa o procedimento legal de indicação do real condutor (art. 257, § 7º, do CTB), além da análise das inconsistências apontadas neste requerimento.',
  },
  {
    id: 'f14_responsabilidade_pessoa_errada',
    title: 'Responsabilidade atribuída à pessoa errada',
    shortDescription: 'Infração cuja responsabilidade legal pertence ao proprietário, condutor, transportador ou embarcador diferente do autuado.',
    phases: ['autuacao', 'penalidade', 'jari_negada'],
    categories: ['documento', 'geral', 'conduta'],
    strength: 'forte',
    recommendedProofs: [
      'Documento do veículo (CRLV) e comprovante de venda/comunicação de venda, se o veículo já havia sido vendido',
      'Comprovante de quem detinha a responsabilidade legal pelo ato',
    ],
    legalBasis: 'Art. 257, §§ 1º a 6º, do CTB',
    riskAlert: 'Confira no art. 257 do CTB quem responde pela infração específica (ex.: documentação/estado do veículo é do proprietário; atos na direção são do condutor).',
    legalTextFormal:
      'O art. 257 do CTB reparte expressamente as responsabilidades administrativas entre proprietário, condutor, embarcador e transportador. No caso concreto, aponta-se equívoco na atribuição de responsabilidade, requerendo-se a revisão cadastral e o afastamento da penalidade ou da pontuação indevidamente imputada ao requerente.',
    legalTextDirect:
      'A responsabilidade pela infração foi atribuída de forma equivocada, em desacordo com a divisão prevista no art. 257 do CTB. Solicita-se a conferência dos documentos anexos e a exclusão da penalidade ou pontuação indevida.',
  },
  {
    id: 'f15_documento_valido_pagamento',
    title: 'Documento válido ou pagamento anterior comprovado',
    shortDescription: 'Licenciamento, CNH ou taxa já estavam regulares ou pagos antes da data da autuação.',
    phases: ['autuacao', 'penalidade', 'jari_negada'],
    categories: ['documento'],
    strength: 'forte',
    recommendedProofs: [
      'Comprovante bancário de pagamento com data anterior ou igual à autuação',
      'Cópia do CRLV-e ou CNH válidos na data do fato',
    ],
    legalBasis: 'Art. 281, parágrafo único, inciso I, do CTB e princípio da verdade material',
    riskAlert: 'Anexe o comprovante completo com data, autenticação e número do Renavam/CPF.',
    legalTextFormal:
      'Conforme comprova a documentação anexa, a obrigação documental ou o recolhimento correspondente já se encontrava regularizado/quitado na data da autuação, inexistindo a irregularidade apontada no auto. Com fundamento na verdade material e no art. 281, parágrafo único, I, do CTB, requer-se o cancelamento da autuação.',
    legalTextDirect:
      'O documento ou pagamento questionado já estava regular na data da autuação, conforme comprovantes anexos. Diante da inexistência da infração, requer-se o cancelamento do auto.',
  },
  {
    id: 'f16_defeito_corrigido',
    title: 'Defeito corrigido com comprovante (quando relevante)',
    shortDescription: 'Regularização comprovada de item do veículo ou apresentação de nota/recibo de reparo, quando cabível na situação.',
    phases: ['autuacao', 'penalidade', 'jari_negada'],
    categories: ['documento'],
    strength: 'possivel',
    recommendedProofs: [
      'Nota fiscal ou ordem de serviço da oficina com data próxima ao ocorrido',
      'Fotos do item regularizado',
    ],
    legalBasis: 'Princípio da razoabilidade, boa-fé administrativa e análise do caso concreto (CTB)',
    riskAlert: 'Corrigir o defeito depois da multa nem sempre anula a autuação por si só, mas reforça boa-fé ou ajuda quando houve falha súbita/comprovada ou pedido de advertência por escrito.',
    legalTextFormal:
      'Demonstra-se, mediante comprovante anexo, a pronta regularização do item apontado, evidenciando a boa-fé e a diligência na manutenção regular do veículo. Requer-se que tal circunstância seja considerada na análise do caso concreto, inclusive para fins de arquivamento ou aplicação de medida menos gravosa, quando legalmente cabível.',
    legalTextDirect:
      'Conforme nota/comprovante em anexo, o problema apontado foi imediatamente corrigido. Solicita-se que essa regularização e a boa-fé sejam levadas em consideração na análise do recurso.',
  },
  {
    id: 'f17_emergencia_comprovada',
    title: 'Situação de emergência comprovada',
    shortDescription: 'Conduta praticada em situação comprovável de urgência/emergência (ex.: atendimento médico imediato).',
    phases: ['autuacao', 'penalidade', 'jari_negada'],
    categories: ['geral', 'velocidade', 'sinalizacao', 'conduta'],
    strength: 'possivel',
    recommendedProofs: [
      'Ficha de atendimento hospitalar/pronto-socorro com data e horário compatíveis',
      'Atestado médico, boletim de ocorrência ou declaração que comprove a urgência',
    ],
    legalBasis: 'Princípio da razoabilidade, inexigibilidade de conduta diversa e análise do caso concreto',
    riskAlert: 'Sem documento com data e hora compatíveis (como ficha de pronto-socorro), alegação de emergência raramente é aceita.',
    legalTextFormal:
      'A conduta registrada ocorreu em contexto excepcional de emergência comprovada documentalmente em anexo, caracterizando estado de necessidade e inexigibilidade de conduta diversa naquele momento. Requer-se a análise sensível e fundamentada das provas apresentadas para o cancelamento da penalidade.',
    legalTextDirect:
      'O ocorrido aconteceu durante uma situação real de emergência, comprovada pelos documentos anexos com data e hora compatíveis. Diante da urgência inevitável, pede-se o cancelamento da autuação.',
  },
  {
    id: 'f18_veiculo_socorro_autorizado',
    title: 'Veículo de socorro, serviço autorizado ou orientação de agente',
    shortDescription: 'Veículo em serviço autorizado, embarque/desembarque permitido ou conduta seguindo orientação de agente/obras.',
    phases: ['autuacao', 'penalidade', 'jari_negada'],
    categories: ['sinalizacao', 'geral'],
    strength: 'possivel',
    recommendedProofs: [
      'Documento que comprove a autorização do veículo/serviço',
      'Fotos de obra, desvio ou registro da orientação no local',
    ],
    legalBasis: 'Art. 29, incisos VII e VIII, e art. 89 do CTB (prevalência das ordens do agente sobre as normas de circulação)',
    riskAlert: 'Anexe comprovante da autorização ou evidência da obra/desvio no local.',
    legalTextFormal:
      'O art. 89 do CTB estabelece que as ordens do agente de trânsito prevalecem sobre as normas de circulação e outros sinais, bem como o art. 29 assegura prerrogativas específicas a veículos devidamente autorizados em serviço. Considerando a circunstância concreta informada, requer-se a análise documental e o cancelamento da autuação.',
    legalTextDirect:
      'No momento do registro, havia orientação de agente, obra/desvio ou autorização regular para a manobra/serviço (arts. 29 e 89 do CTB). Solicita-se a análise das provas e o arquivamento da autuação.',
  },
  {
    id: 'f19_duplicidade_autuacao',
    title: 'Duplicidade de autuação pelo mesmo fato',
    shortDescription: 'Mais de uma multa emitida para o mesmo veículo, no mesmo local, data e horário pelo mesmo fato.',
    phases: ['autuacao', 'penalidade', 'jari_negada', 'ppd_suspensao'],
    categories: ['geral', 'velocidade', 'sinalizacao', 'conduta', 'documento'],
    strength: 'forte',
    recommendedProofs: [
      'Cópia de ambas as notificações/AITs mostrando a repetição do mesmo fato',
    ],
    legalBasis: 'Princípio da vedação ao bis in idem e art. 281, parágrafo único, inciso I, do CTB',
    riskAlert: 'Anexe cópia das duas notificações lado a lado para facilitar a verificação da duplicidade.',
    legalTextFormal:
      'Constata-se duplicidade de autuação referente ao mesmo fato, mesma data, horário e circunstância, conforme demonstram as cópias anexas. Em observância ao princípio que veda a dupla punição pelo mesmo fato (bis in idem) e ao art. 281, parágrafo único, I, do CTB, requer-se o cancelamento da autuação duplicada.',
    legalTextDirect:
      'Houve cobrança em duplicidade pelo mesmo fato, conforme comprovam as duas notificações anexas. Como não é permitido punir duas vezes a mesma ocorrência, requer-se o cancelamento deste auto de infração.',
  },
  {
    id: 'f20_erro_material',
    title: 'Erro material de placa, modelo, cor ou município',
    shortDescription: 'Erro evidente de digitação ou preenchimento nos dados cadastrais do auto de infração.',
    phases: ['autuacao', 'penalidade', 'jari_negada'],
    categories: ['geral', 'velocidade', 'sinalizacao', 'conduta', 'documento'],
    strength: 'forte',
    recommendedProofs: [
      'Cópia da notificação destacando o erro material',
      'CRLV-e do veículo',
    ],
    legalBasis: 'Art. 280 e art. 281, parágrafo único, inciso I, do CTB',
    riskAlert: 'Deixe bem claro qual campo está incorreto em comparação com o CRLV.',
    legalTextFormal:
      'Verifica-se erro material evidente no preenchimento do Auto de Infração quanto aos dados de identificação (placa, marca/modelo, cor ou município), o que compromete a consistência formal do ato administrativo nos termos dos arts. 280 e 281, parágrafo único, I, do CTB. Requer-se o reconhecimento da inconsistência e o arquivamento do auto.',
    legalTextDirect:
      'O auto de infração contém erro claro no preenchimento de dados cadastrais (placa, modelo, cor ou município). Nos termos dos arts. 280 e 281 do CTB, requer-se o arquivamento por inconsistência formal.',
  },
  {
    id: 'f21_notificacao_endereco_diverso',
    title: 'Notificação enviada para endereço diverso do cadastro (com prova)',
    shortDescription: 'O órgão enviou a correspondência para endereço diferente do cadastro atualizado no DETRAN.',
    phases: ['penalidade', 'jari_negada', 'ppd_suspensao'],
    categories: ['geral', 'velocidade', 'sinalizacao', 'conduta', 'documento', 'ppd_suspensao'],
    strength: 'possivel',
    recommendedProofs: [
      'Comprovante de endereço atualizado na época da infração',
      'Extrato ou print do cadastro do veículo/CNH no DETRAN mostrando endereço correto',
      'Cópia da notificação com o endereço errado',
    ],
    legalBasis: 'Art. 282, § 1º, do CTB e Resolução CONTRAN nº 918/2022',
    riskAlert: 'Pelo art. 282, § 1º, do CTB, a notificação devolvida por desatualização do endereço do proprietário é considerada válida. Este argumento só se sustenta se o cadastro já estava atualizado e o erro foi do órgão.',
    legalTextFormal:
      'Consoante os documentos anexos, o endereço constante do cadastro oficial junto ao órgão de trânsito encontrava-se devidamente atualizado, todavia a notificação foi remetida para endereço diverso, prejudicando a ciência tempestiva e o exercício da defesa prévia e da indicação de condutor. Requer-se a verificação do histórico de postagem (AR/SNE) e o reconhecimento da nulidade da notificação.',
    legalTextDirect:
      'O cadastro no órgão de trânsito estava atualizado, mas a notificação foi enviada para endereço diferente, impedindo a defesa no prazo correto. Pede-se a conferência do endereço de envio e a anulação da notificação irregular.',
  },
  {
    id: 'f22_falta_elementos_minimos',
    title: 'Falta de elementos mínimos no auto ou processo administrativo',
    shortDescription: 'Campos obrigatórios em branco, ilegíveis ou ausência de peças essenciais no processo.',
    phases: ['autuacao', 'penalidade', 'jari_negada', 'ppd_suspensao'],
    categories: ['geral', 'velocidade', 'sinalizacao', 'conduta', 'documento', 'ppd_suspensao'],
    strength: 'forte',
    recommendedProofs: ['Cópia da notificação ou das folhas do processo administrativo destacando a falha'],
    legalBasis: 'Arts. 280 e 281 do CTB e Resolução CONTRAN nº 900/2022',
    riskAlert: 'Aponte objetivamente quais campos estão em branco ou ilegíveis.',
    legalTextFormal:
      'O documento apresentado carece de elementos mínimos indispensáveis à validade e à compreensão do processo administrativo de trânsito, em desacordo com o art. 280 do CTB e com a Resolução CONTRAN nº 900/2022. Diante da irregularidade formal verificável de plano, requer-se o arquivamento do auto ou o saneamento com reabertura integral de prazo.',
    legalTextDirect:
      'Faltam informações obrigatórias ou há campos ilegíveis na notificação/processo, o que impede conferir a legalidade da autuação (art. 280 do CTB). Requer-se a revisão do auto e seu arquivamento caso confirmada a falha.',
  },
  {
    id: 'f23_pedido_copia_integral',
    title: 'Pedido de cópia integral do auto, imagens e documentos do equipamento',
    shortDescription: 'Requerimento expresso de acesso ao AIT completo, fotos em alta resolução e documentos técnicos para pleno exercício da defesa.',
    phases: ['autuacao', 'penalidade', 'jari_negada', 'ppd_suspensao'],
    categories: ['geral', 'velocidade', 'sinalizacao', 'conduta', 'documento', 'ppd_suspensao'],
    strength: 'possivel',
    recommendedProofs: ['Protocolo de eventual pedido prévio de cópia, se já tiver solicitado'],
    legalBasis: 'Art. 5º, LV, da Constituição Federal, Resolução CONTRAN nº 900/2022 e Lei de Acesso à Informação',
    riskAlert: 'Este pedido complementa a defesa e garante transparência sobre as provas usadas pelo órgão.',
    legalTextFormal:
      'Subsidiariamente e para plena observância do contraditório e da ampla defesa, requer-se que seja disponibilizada cópia integral do Auto de Infração de Trânsito (frente e verso), das imagens originais em alta resolução (quando houver) e dos registros técnicos do equipamento utilizado, antes da consolidação definitiva de eventual penalidade.',
    legalTextDirect:
      'Solicita-se também a disponibilização da cópia completa do Auto de Infração, das fotos originais legíveis (se houver) e dos dados do equipamento utilizado, para garantir total transparência e direito de defesa.',
  },
  {
    id: 'f24_advertencia_escrito',
    title: 'Pedido de conversão em advertência por escrito (quando cabível)',
    shortDescription: 'Para infrações de natureza leve ou média, quando o infrator não cometeu nenhuma outra infração nos últimos 12 meses.',
    phases: ['autuacao', 'penalidade'],
    categories: ['geral', 'velocidade', 'sinalizacao', 'conduta', 'documento'],
    strength: 'forte',
    recommendedProofs: [
      'Extrato de pontuação da CNH (pela CDT ou DETRAN) comprovando ausência de infrações nos últimos 12 meses',
    ],
    legalBasis: 'Art. 267 do CTB (com redação da Lei nº 14.071/2020) e Resolução CONTRAN nº 918/2022',
    riskAlert: 'Só é cabível para infrações LEVES ou MÉDIAS se o condutor NÃO tiver cometido nenhuma outra infração nos últimos 12 meses. Não se aplica a infrações graves ou gravíssimas.',
    legalTextFormal:
      'Tratando-se de infração de natureza leve ou média e não tendo o condutor cometido nenhuma outra infração nos últimos 12 (doze) meses, requer-se, subsidiariamente ou como pedido principal conforme o caso, a imposição da penalidade de advertência por escrito, nos termos do art. 267 do Código de Trânsito Brasileiro, com a consequente dispensa da multa pecuniária.',
    legalTextDirect:
      'Como a infração é de natureza leve ou média e não há registro de outra infração nos últimos 12 meses, solicita-se a conversão da multa em advertência por escrito, conforme previsto no art. 267 do CTB.',
  },
  {
    id: 'f25_protecao_ppd',
    title: 'Proteção de PPD por defesa tempestiva e verificação de legitimidade',
    shortDescription: 'Atenção especial ao risco na Permissão Para Dirigir (infração grave, gravíssima ou reincidência em média).',
    phases: ['autuacao', 'penalidade', 'jari_negada', 'ppd_suspensao'],
    categories: ['ppd_suspensao', 'geral', 'velocidade', 'sinalizacao', 'conduta', 'documento'],
    strength: 'possivel',
    recommendedProofs: [
      'Cópia da PPD (CNH provisória)',
      'Comprovantes da indicação do real condutor (se outra pessoa dirigia) ou provas das inconsistências apontadas',
    ],
    legalBasis: 'Art. 148, § 3º, e arts. 280 a 286 do CTB',
    riskAlert: 'A PPD não se protege sozinha sem fundamento real: se outra pessoa dirigia, faça a indicação no prazo; se houve erro formal, anexe todas as provas; se já houver processo de cassação/indeferimento da CNH definitiva, procure ajuda profissional.',
    legalTextFormal:
      'Destaca-se a relevância da presente impugnação tempestiva, uma vez que o requerente é titular de Permissão Para Dirigir (PPD), sujeito aos efeitos do art. 148, § 3º, do CTB. Requer-se rigorosa análise das inconsistências formais e provas apresentadas, bem como o regular respeito ao devido processo legal antes da consolidação definitiva da penalidade.',
    legalTextDirect:
      'Ressalta-se que o requerente possui Permissão Para Dirigir (PPD), razão pela qual a análise rigorosa e tempestiva desta defesa e de todas as provas apresentadas é essencial para evitar prejuízo indevido à obtenção da CNH definitiva.',
  },
  {
    id: 'f26_cerceamento_defesa',
    title: 'Nulidade por cerceamento de defesa (somente com fato concreto)',
    shortDescription: 'Quando houve prejuízo concreto ao direito de defesa (ex.: decisão da JARI sem fundamentação, defesa prévia ignorada ou prazo reduzido).',
    phases: ['penalidade', 'jari_negada', 'ppd_suspensao'],
    categories: ['geral', 'velocidade', 'sinalizacao', 'conduta', 'documento', 'ppd_suspensao'],
    strength: 'possivel',
    recommendedProofs: [
      'Protocolo da defesa anterior apresentada no prazo',
      'Cópia da decisão anterior demonstrando ausência de análise dos argumentos',
    ],
    legalBasis: 'Art. 5º, LV, da Constituição Federal, arts. 285 e 288 do CTB e Resolução CONTRAN nº 900/2022',
    riskAlert: 'Use este fundamento apenas quando houver um fato concreto e comprovável de cerceamento (como decisão genérica sem enfrentar suas provas ou defesa tempestiva não analisada).',
    legalTextFormal:
      'Aponta-se prejuízo concreto ao contraditório e à ampla defesa no curso do procedimento administrativo, em violação ao art. 5º, inciso LV, da Constituição Federal e às normas de julgamento motivado da Resolução CONTRAN nº 900/2022. Requer-se a revisão integral do processo administrativo, com enfrentamento expresso dos argumentos e documentos apresentados.',
    legalTextDirect:
      'Houve prejuízo concreto ao direito de defesa no andamento do processo administrativo (conforme fato relatado e documentos anexos). Pede-se a análise fundamentada de todos os argumentos e provas, em respeito ao art. 5º, LV, da Constituição e à Resolução CONTRAN nº 900/2022.',
  },
  {
    id: 'f27_prescricao_decadencia',
    title: 'Possível prescrição ou decadência processual (requer conferência de datas)',
    shortDescription: 'Extrapolações severas de prazos de julgamento ou notificação previstos no art. 281-A e art. 282 do CTB ou Lei nº 9.873/1999.',
    phases: ['penalidade', 'jari_negada', 'ppd_suspensao'],
    categories: ['geral', 'velocidade', 'sinalizacao', 'conduta', 'documento', 'ppd_suspensao'],
    strength: 'possivel',
    recommendedProofs: [
      'Linha do tempo completa das datas (infração, notificação da autuação, protocolo de defesa, notificação da penalidade e decisão da JARI)',
      'Cópia integral do processo administrativo',
    ],
    legalBasis: 'Arts. 281-A, 282 (§ 6º) e 285 do CTB; Lei nº 9.873/1999 (prescrição administrativa)',
    riskAlert: 'ATENÇÃO: prazos de decadência (180/360 dias) e prescrição variam conforme a data da infração e eventuais causas suspensivas/interruptivas. Confira todas as datas no processo e considere revisão profissional em casos complexos.',
    legalTextFormal:
      'Com base nas datas constantes do procedimento administrativo, solicita-se a verificação expressa de eventual ocorrência de decadência do direito de aplicar a penalidade (arts. 281-A e 282 do CTB) ou de prescrição administrativa/intercorrente, mediante conferência do histórico integral de movimentações do processo. Constatada a extrapolação dos prazos legais aplicáveis, requer-se o arquivamento definitivo.',
    legalTextDirect:
      'Considerando o tempo decorrido entre os atos do processo, solicita-se que o órgão confira o histórico completo de datas para verificar possível decadência ou prescrição prevista no CTB (arts. 281-A e 282) e na legislação aplicável, arquivando o processo caso o prazo legal tenha sido ultrapassado.',
  },
];

export function getFoundationById(id: string): FoundationDefinition | undefined {
  return FOUNDATIONS_LIBRARY.find((f) => f.id === id);
}
