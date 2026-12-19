import type { AnalysisResult, CaseRecord, FoundationMatch, MainRequestType } from '../types';
import { FOUNDATIONS_LIBRARY, getFoundationById } from '../data/foundations';
import { diffCivilDays, getDeadlineInfo } from '../utils/dates';

function addMatch(
  bucket: FoundationMatch[],
  seen: Set<string>,
  foundationId: string,
  reason: string
) {
  if (seen.has(foundationId)) return;
  const f = getFoundationById(foundationId);
  if (!f) return;
  seen.add(foundationId);
  bucket.push({ foundation: f, reason });
}

export function runScannerAnalysis(record: CaseRecord): AnalysisResult {
  const { fine, scanner, phase } = record;
  const strong: FoundationMatch[] = [];
  const possible: FoundationMatch[] = [];
  const weak: FoundationMatch[] = [];
  const seen = new Set<string>();
  const missingProofs: string[] = [];
  const risks: string[] = [];

  const pushByStrength = (id: string, reason: string, overrideStrength?: 'forte' | 'possivel' | 'fraco') => {
    const def = getFoundationById(id);
    if (!def) return;
    const s = overrideStrength ?? def.strength;
    if (s === 'forte') addMatch(strong, seen, id, reason);
    else if (s === 'possivel') addMatch(possible, seen, id, reason);
    else addMatch(weak, seen, id, reason);
  };

  // 1. Check 30-day expedition gap (objective date check OR user answer)
  const expDiff =
    fine.infractionDate && fine.expeditionDate
      ? diffCivilDays(fine.infractionDate, fine.expeditionDate)
      : null;

  if ((expDiff !== null && expDiff > 30) || scanner.expeditedWithinDeadline === 'nao') {
    const reason =
      expDiff !== null && expDiff > 30
        ? `Entre a data da infração e a data de expedição informada há ${expDiff} dias (acima de 30 dias).`
        : 'Você indicou que a notificação foi expedida fora do prazo legal.';
    pushByStrength('f01_expedicao_fora_prazo', reason, 'forte');
  }

  // 2. Missing tipification / article
  if (!fine.infractionCode.trim() && !fine.article.trim() && scanner.blankOrContradictoryFields === 'sim') {
    pushByStrength(
      'f02_falta_tipificacao',
      'Não consta código da infração nem artigo/enquadramento preenchido e você relatou campos em branco.'
    );
  }

  // 3. Location / date / time missing or contradictory
  if (
    scanner.dataCorrect === 'nao' ||
    scanner.exactLocationDirection === 'nao' ||
    scanner.locationMatchesReal === 'nao'
  ) {
    if (scanner.locationMatchesReal === 'nao') {
      pushByStrength(
        'f12_local_incompativel',
        'Você informou que o local descrito não corresponde ao local real da via.'
      );
    } else {
      pushByStrength(
        'f03_local_data_hora',
        'Você apontou incorreção nos dados de local, data, hora ou identificação básica.'
      );
    }
  }

  // 4. Blank or contradictory fields
  if (scanner.blankOrContradictoryFields === 'sim') {
    pushByStrength(
      'f22_falta_elementos_minimos',
      'Você relatou campo obrigatório em branco, ilegível ou contraditório na notificação.'
    );
  }

  // 5. Vehicle / plate divergence or cloned plate
  if (scanner.suspectedClonedPlate === 'sim') {
    pushByStrength(
      'f08_placa_clonada',
      'Você indicou suspeita de placa clonada ou veículo diferente na imagem.'
    );
    missingProofs.push('Boletim de Ocorrência (B.O.) sobre suspeita de placa clonada');
    missingProofs.push('Fotos nítidas do veículo real e comprovante de onde o veículo estava na data/hora');
  } else if (scanner.photoMatchesVehicle === 'nao') {
    pushByStrength(
      'f04_placa_veiculo_divergente',
      'Você informou que a foto não mostra corretamente a placa ou as características do veículo.'
    );
  }

  // 6. Photo vs data divergence
  if (scanner.photoDataDivergence === 'sim') {
    pushByStrength(
      'f07_divergencia_foto_auto',
      'Você relatou divergência entre a foto registrada e os dados escritos no auto.'
    );
  }

  // 7. Organ / agent / equipment not identified
  if (scanner.organAgentIdentified === 'nao' || fine.agentIdentified === 'nao') {
    pushByStrength(
      'f05_orgao_agente_equipamento',
      'Você indicou que o órgão, agente ou equipamento não está devidamente identificado.'
    );
  }

  // 8. Equipment without sufficient identification (radar/electronic)
  if (
    fine.category === 'velocidade' &&
    (scanner.equipmentProperlyIdentified === 'nao' || fine.equipmentIdentified === 'nao')
  ) {
    pushByStrength(
      'f09_equipamento_sem_identificacao',
      'Em multa de velocidade/radar, o equipamento não aparece identificado adequadamente.'
    );
  }

  // 9. Speeds / limit not informed or divergent
  if (
    fine.category === 'velocidade' &&
    (scanner.speedLimitInformed === 'nao' || scanner.speedsInformed === 'nao')
  ) {
    pushByStrength(
      'f10_velocidades_limite',
      'Faltam ou divergem informações obrigatórias de velocidade medida, considerada ou limite da via.'
    );
  }

  // 10. Generic description
  if (scanner.descriptionClear === 'nao' || scanner.descriptionSpecificOrGeneric === 'generica') {
    pushByStrength(
      'f06_descricao_generica',
      'A descrição da conduta foi marcada como pouco clara ou genérica.'
    );
  }

  // 11. Signage hidden / absent / contradictory
  if (
    scanner.speedSignVisible === 'nao' ||
    scanner.signExistedVisible === 'nao' ||
    scanner.emergencyOrHiddenSign === 'sim'
  ) {
    const hasProof = scanner.hasProof === 'sim';
    pushByStrength(
      'f11_sinalizacao_deficiente',
      hasProof
        ? 'Você relatou problema de sinalização e informou possuir prova.'
        : 'Você relatou problema de sinalização, mas ainda precisa reunir fotos claras do local.',
      hasProof ? 'possivel' : 'fraco'
    );
    if (!hasProof) {
      missingProofs.push('Fotos ou vídeo do local mostrando a sinalização ausente, escondida ou contraditória');
    }
  }

  // 12. Roadwork / agent directing / authorized boarding
  if (scanner.roadworkOrAgentDirecting === 'sim' || scanner.boardingOrAuthorized === 'sim') {
    pushByStrength(
      'f18_veiculo_socorro_autorizado',
      'Você relatou obra, desvio, orientação de agente ou situação autorizada no local.'
    );
  }

  // 13. Emergency
  if (scanner.emergencyOrHiddenSign === 'sim' && scanner.hasProof === 'sim') {
    pushByStrength(
      'f17_emergencia_comprovada',
      'Você indicou situação excepcional/emergência com possibilidade de comprovação.'
    );
  }

  // 14. Duplicate fine
  if (scanner.duplicateFine === 'sim') {
    pushByStrength(
      'f19_duplicidade_autuacao',
      'Você informou que recebeu mais de uma autuação pelo mesmo fato.'
    );
    missingProofs.push('Cópia das duas notificações para comprovar a duplicidade');
  }

  // 15. Document valid / payment already made
  if (scanner.documentValidAtDate === 'sim' || scanner.paymentAlreadyMade === 'sim') {
    pushByStrength(
      'f15_documento_valido_pagamento',
      'Você informou que o documento já estava válido ou o pagamento já havia sido efetuado na data.'
    );
    missingProofs.push('Comprovante de pagamento ou cópia do documento válido na data da infração');
  }

  // 16. Defect fixed with receipt
  if (scanner.defectFixedWithReceipt === 'sim') {
    pushByStrength(
      'f16_defeito_corrigido',
      'Você informou que o defeito foi corrigido e possui nota/comprovante.'
    );
  }

  // 17. Wrong person attributed
  if (scanner.wrongPersonAttributed === 'sim') {
    pushByStrength(
      'f14_responsabilidade_pessoa_errada',
      'Você apontou que a responsabilidade legal pela infração pertence a outra pessoa.'
    );
  }

  // 18. Other person driving -> Indicação do condutor
  if (scanner.otherPersonDriving === 'sim' || scanner.wasDriving === 'nao') {
    if (phase === 'autuacao' || phase === 'ppd_suspensao') {
      pushByStrength(
        'f13_condutor_nao_identificado',
        'Você informou que outra pessoa dirigia o veículo — verifique se ainda está no prazo de indicação do real condutor.'
      );
      missingProofs.push('CNH do condutor real e formulário/indicação assinada (ou pela CDT/SNE)');
    } else {
      risks.push(
        'Na fase de Penalidade/JARI, o prazo administrativo comum para indicar o real condutor geralmente já se encerrou. Confira as regras do órgão ou avalie orientação profissional.'
      );
    }
  }

  // 19. Notification sent to wrong address
  if (scanner.receivedCorrectAddress === 'nao') {
    pushByStrength(
      'f21_notificacao_endereco_diverso',
      'Você relatou problema no recebimento das notificações no endereço cadastrado.'
    );
    missingProofs.push('Comprovante de que seu endereço já estava atualizado no DETRAN antes da infração');
  }

  // 20. Advertência por escrito (art. 267 CTB) for leve/media
  if (
    (fine.nature === 'leve' || fine.nature === 'media') &&
    (phase === 'autuacao' || phase === 'penalidade')
  ) {
    pushByStrength(
      'f24_advertencia_escrito',
      `Infração de natureza ${fine.nature}: se não houve outra infração nos últimos 12 meses, cabe pedir advertência por escrito (art. 267 do CTB).`,
      'forte'
    );
    missingProofs.push('Extrato da CNH (CDT/DETRAN) comprovando zero infrações nos últimos 12 meses');
  }

  // 21. PPD / Suspension
  if (scanner.isPPD === 'sim' || phase === 'ppd_suspensao') {
    pushByStrength(
      'f25_protecao_ppd',
      'Caso envolve Permissão Para Dirigir (PPD) ou processo de suspensão — atenção redobrada aos prazos e provas.'
    );
    if (scanner.suspensionProcessExists === 'sim') {
      risks.push(
        'Já existe processo de suspensão ou cassação: além da defesa administrativa, avalie fortemente consultar um advogado ou especialista em direito de trânsito.'
      );
    }
    if (fine.nature === 'grave' || fine.nature === 'gravissima' || scanner.ppdRecidivismMedium === 'sim') {
      risks.push(
        'Na PPD, infração grave, gravíssima ou reincidência em média pode impedir a emissão da CNH definitiva. Não perca a data limite impressa.'
      );
    }
  }

  // 22. Phase-specific foundations (JARI denied -> cerceamento / prescrição check)
  if (phase === 'jari_negada') {
    pushByStrength(
      'f26_cerceamento_defesa',
      'Em recurso de 2ª instância, verifique se a JARI deixou de analisar seus argumentos ou provas sem fundamentação concreta.'
    );
  }

  // 23. Possible prescription / decadence check if infraction is older than 180 days on penalidade/jari
  if (fine.infractionDate && fine.expeditionDate) {
    const gap = diffCivilDays(fine.infractionDate, fine.expeditionDate);
    if (gap !== null && gap > 180 && (phase === 'penalidade' || phase === 'jari_negada')) {
      pushByStrength(
        'f27_prescricao_decadencia',
        `Há mais de 180 dias (${gap} dias) entre a data da infração e a expedição informada — confira as datas para possível decadência/prescrição.`
      );
    }
  }

  // 24. Weak foundation if only agent report with no other concrete error
  if (scanner.onlyAgentReport === 'sim' && strong.length === 0) {
    pushByStrength(
      'f23_pedido_copia_integral',
      'Você relatou que há apenas relato do agente sem foto: pedir cópia integral do AIT ajuda a verificar se há erros ocultos, mas sem erro formal o recurso é mais fraco.',
      'fraco'
    );
  }

  // Always offer copy request as possible complementary item when user answered "nao_sei" to key items
  const hasUnknowns =
    scanner.organAgentIdentified === 'nao_sei' ||
    scanner.expeditedWithinDeadline === 'nao_sei' ||
    scanner.equipmentProperlyIdentified === 'nao_sei';
  if (hasUnknowns && !seen.has('f23_pedido_copia_integral')) {
    pushByStrength(
      'f23_pedido_copia_integral',
      'Alguns itens não estavam visíveis na notificação; vale pedir cópia integral do AIT e dos documentos técnicos.',
      'possivel'
    );
  }

  // Deadline risk checks
  const deadline = getDeadlineInfo(fine.deadlineDate);
  if (deadline.urgency === 'expired') {
    risks.push(
      'A data limite informada já passou. Confira se existe outra notificação mais recente ou se ainda há prazo em outra fase antes de protocolar.'
    );
  } else if (deadline.urgency === 'urgent') {
    risks.push(`Prazo muito curto (${deadline.label}). Organize os anexos e protocole o quanto antes.`);
  } else if (deadline.urgency === 'none') {
    risks.push('Você ainda não informou a data limite impressa na notificação. Confira o documento para não perder o prazo.');
  }

  if (!record.vehicleSnapshot.ownerIsRequester) {
    risks.push(
      'O requerente não é o proprietário do veículo: confira se o órgão exige procuração ou indicação prévia do condutor.'
    );
  }

  const noStrongFound = strong.length === 0;

  // Determine recommended path & request
  let recommendedPathTitle = 'Defesa da Autuação';
  let recommendedPath =
    'Apresentar Defesa da Autuação ao órgão autuador dentro da data limite impressa na notificação.';
  let recommendedRequest: MainRequestType = 'arquivamento_auto';

  if (phase === 'ppd_suspensao' && scanner.suspensionProcessExists === 'sim') {
    recommendedPathTitle = 'Defesa / Recurso no Processo + Avaliação Profissional';
    recommendedPath =
      'Protocole dentro do prazo informado no processo e, por envolver suspensão/cassação ou PPD, avalie também apoio de advogado ou especialista de trânsito.';
    recommendedRequest = 'reconhecimento_nulidade';
  } else if ((scanner.otherPersonDriving === 'sim' || scanner.wasDriving === 'nao') && phase === 'autuacao') {
    recommendedPathTitle = 'Indicação do Real Condutor + Defesa da Autuação (se houver erro)';
    recommendedPath =
      'Como outra pessoa dirigia e o caso está na fase de autuação, faça a Indicação do Real Condutor dentro do prazo impresso. Se também houver erro formal, você pode protocolar a Defesa da Autuação.';
    recommendedRequest = 'arquivamento_auto';
  } else if (
    (fine.nature === 'leve' || fine.nature === 'media') &&
    phase === 'autuacao' &&
    strong.every((s) => s.foundation.id === 'f24_advertencia_escrito')
  ) {
    recommendedPathTitle = 'Pedido de Advertência por Escrito (art. 267 do CTB)';
    recommendedPath =
      'Se o condutor não cometeu nenhuma outra infração nos últimos 12 meses, pedir a conversão em advertência por escrito é o caminho mais objetivo.';
    recommendedRequest = 'advertencia_escrito';
  } else if (phase === 'penalidade') {
    recommendedPathTitle = 'Recurso à JARI (1ª Instância)';
    recommendedPath = noStrongFound
      ? 'Não encontramos uma inconsistência objetiva forte com os dados informados. Avalie pedir cópia integral do AIT, verificar desconto de pagamento no prazo ou protocolar recurso à JARI somente com fatos verdadeiros.'
      : 'Apresentar Recurso à JARI junto ao órgão autuador usando os fundamentos objetivos encontrados e anexando as provas indicadas.';
    recommendedRequest = 'cancelamento_penalidade';
  } else if (phase === 'jari_negada') {
    recommendedPathTitle = 'Recurso em 2ª Instância (CETRAN / CONTRAN)';
    recommendedPath =
      'Apresentar Recurso em Segunda Instância atacando tanto os vícios do auto quanto eventuais falhas na decisão da JARI, respeitando a data limite da notificação do resultado.';
    recommendedRequest = 'cancelamento_penalidade';
  } else if (noStrongFound) {
    recommendedPathTitle = 'Conferir documentos antes de decidir';
    recommendedPath =
      'Com as respostas atuais, não apareceu um erro formal forte. Antes de protocolar, vale conferir a cópia completa do auto, avaliar advertência por escrito (se leve/média), indicação de condutor (se outra pessoa dirigia) ou pagamento com desconto.';
    recommendedRequest = 'arquivamento_auto';
  }

  const nextStep = noStrongFound
    ? 'Revise os dados da notificação ou selecione apenas fatos verdadeiros que você queira apresentar, depois gere o PDF ou avalie as alternativas.'
    : 'Selecione os fundamentos que você confirma com segurança, marque as provas que vai anexar e gere o PDF da sua defesa.';

  // Deduplicate missingProofs
  const uniqueProofs = Array.from(new Set(missingProofs));

  return {
    recommendedPath,
    recommendedPathTitle,
    recommendedRequest,
    strong,
    possible,
    weak,
    missingProofs: uniqueProofs,
    risks,
    nextStep,
    noStrongFound,
  };
}

export function getAllAvailableFoundationsForPhase(phase: CaseRecord['phase']) {
  return FOUNDATIONS_LIBRARY.filter((f) => f.phases.includes(phase));
}
