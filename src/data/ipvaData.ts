export interface IpvaStateInfo {
  uf: string;
  stateName: string;
  featured: boolean;
  cashDiscount: string;
  goodDriverDiscount: string;
  goodDriverExists: boolean;
  invoiceProgramName: string;
  invoiceProgramHowTo: string;
  exemptionAge: string;
  sefazName: string;
  sefazUrl: string;
  plateCalendarHint: string;
  calendarMonth: string; // e.g. '01' for January
}

/**
 * Base detalhada dos 8 estados de maior volume (SP, MG, RJ, PR, RS, BA, SC, GO)
 * + estrutura pronta para os demais estados com links oficiais das SEFAZs.
 * Obs.: percentuais e calendários podem ser atualizados anualmente por decreto estadual;
 * o app sempre exibe o link oficial da SEFAZ para conferência.
 */
export const IPVA_STATES_DATA: Record<string, IpvaStateInfo> = {
  SP: {
    uf: 'SP',
    stateName: 'São Paulo',
    featured: true,
    cashDiscount: '3% em cota única em janeiro (conferir decreto anual na SEFAZ-SP)',
    goodDriverDiscount: 'SP não possui desconto estadual automático de "Bom Motorista" no IPVA, mas manter a CNH limpa protege sua pontuação e evita multas que pesam no orçamento.',
    goodDriverExists: false,
    invoiceProgramName: 'Nota Fiscal Paulista (NFP)',
    invoiceProgramHowTo: 'No portal da Nota Fiscal Paulista, durante o mês de outubro de cada ano, escolha a opção "Utilizar créditos" → "Abatimento no IPVA" informando o Renavam do veículo em seu CPF. Você pode abater até 100% do IPVA se tiver saldo acumulado.',
    exemptionAge: 'Veículos com mais de 20 anos de fabricação',
    sefazName: 'Secretaria da Fazenda e Planejamento de SP (SEFAZ-SP)',
    sefazUrl: 'https://portal.fazenda.sp.gov.br/servicos/ipva',
    plateCalendarHint: 'Vencimento em janeiro (cota única com desconto ou 1ª parcela) escalonado por final de placa 1 a 0.',
    calendarMonth: '01',
  },
  MG: {
    uf: 'MG',
    stateName: 'Minas Gerais',
    featured: true,
    cashDiscount: '3% em cota única no início do ano (conferir calendário anual da SEF-MG)',
    goodDriverDiscount: 'Programa Bom Pagador (MG): 3% de desconto adicional automático para quem pagou o IPVA e a taxa de licenciamento em dia nos últimos 2 anos consecutivos.',
    goodDriverExists: true,
    invoiceProgramName: 'Nota Fiscal Mineira',
    invoiceProgramHowTo: 'Acompanhe o aplicativo oficial Nota Fiscal Mineira para prêmios e benefícios fiscais vigentes no estado; confira na SEF-MG regras anuais de abatimento.',
    exemptionAge: 'Veículos com valor histórico (placa preta) — MG não adota isenção automática apenas por idade; confira regras na SEF-MG',
    sefazName: 'Secretaria de Estado de Fazenda de Minas Gerais (SEF-MG)',
    sefazUrl: 'https://www.fazenda.mg.gov.br/empresas/impostos/ipva/',
    plateCalendarHint: 'Vencimento em fevereiro/março (conforme decreto anual), escalonado por final de placa 1/2 até 9/0.',
    calendarMonth: '02',
  },
  RJ: {
    uf: 'RJ',
    stateName: 'Rio de Janeiro',
    featured: true,
    cashDiscount: '3% em cota única em janeiro (conferir resolução anual da SEFAZ-RJ)',
    goodDriverDiscount: 'RJ não adota desconto estadual de Bom Motorista no IPVA, mas oferece alíquotas reduzidas para veículos GNV e elétricos/híbridos.',
    goodDriverExists: false,
    invoiceProgramName: 'Sem abatimento estadual direto por nota fiscal no IPVA',
    invoiceProgramHowTo: 'No RJ, foque na combinação de cota única + conferência de alíquota reduzida (GNV, elétrico ou híbrido) e eventuais isenções por perfil diretamente na SEFAZ-RJ.',
    exemptionAge: 'Veículos com mais de 15 anos de fabricação',
    sefazName: 'Secretaria de Estado de Fazenda do Rio de Janeiro (SEFAZ-RJ)',
    sefazUrl: 'https://portal.fazenda.rj.gov.br/ipva/',
    plateCalendarHint: 'Vencimento em janeiro/fevereiro conforme o dígito final da placa (0 a 9).',
    calendarMonth: '01',
  },
  PR: {
    uf: 'PR',
    stateName: 'Paraná',
    featured: true,
    cashDiscount: '6% em cota única em janeiro (conferir calendário anual da SEFA-PR)',
    goodDriverDiscount: 'PR não aplica desconto de Bom Motorista no IPVA, mas combina um dos maiores descontos à vista (6%) com abatimento real de créditos do Nota Paraná.',
    goodDriverExists: false,
    invoiceProgramName: 'Nota Paraná',
    invoiceProgramHowTo: 'Peça CPF na nota durante todo o ano. Em novembro, acesse o app ou site do Nota Paraná e transfira o saldo acumulado para abater diretamente no IPVA do veículo registrado no seu CPF.',
    exemptionAge: 'Veículos com mais de 20 anos de fabricação',
    sefazName: 'Secretaria da Fazenda do Paraná (SEFA-PR)',
    sefazUrl: 'https://www.fazenda.pr.gov.br/Pagina/IPVA-Imposto-sobre-Propriedade-de-Veiculos-Automotores',
    plateCalendarHint: 'Vencimento em janeiro por pares de final de placa (1/2, 3/4, 5/6, 7/8 e 9/0).',
    calendarMonth: '01',
  },
  RS: {
    uf: 'RS',
    stateName: 'Rio Grande do Sul',
    featured: true,
    cashDiscount: 'Até 6% por antecipação (dezembro/janeiro) + variação da UPF conforme calendário anual da SEFAZ-RS',
    goodDriverDiscount: 'Bom Motorista (RS): até 15% de desconto progressivo (5% após 1 ano sem multas, 10% após 2 anos e 15% após 3 anos sem multas!). Anular uma multa protege diretamente esse desconto.',
    goodDriverExists: true,
    invoiceProgramName: 'Bom Cidadão (Nota Fiscal Gaúcha)',
    invoiceProgramHowTo: 'Cadastre-se na Nota Fiscal Gaúcha e peça CPF na nota: 51 a 99 notas = 1% de desconto; 100 a 149 notas = 3%; 150 ou mais notas = 5% de desconto automático somado ao Bom Motorista e à antecipação!',
    exemptionAge: 'Veículos com mais de 20 anos de fabricação',
    sefazName: 'Receita Estadual / SEFAZ-RS',
    sefazUrl: 'https://ipva.rs.gov.br/',
    plateCalendarHint: 'Antecipação com desconto máximo em dezembro/janeiro; vencimento regular em abril por final de placa.',
    calendarMonth: '01',
  },
  BA: {
    uf: 'BA',
    stateName: 'Bahia',
    featured: true,
    cashDiscount: 'Até 15% de desconto para pagamento em cota única antecipada em fevereiro (e 8% na cota única do vencimento da 1ª parcela)',
    goodDriverDiscount: 'A Bahia concentra o maior benefício no pagamento em cota única antecipada (até 15%). Manter multas sob controle evita bloqueio no licenciamento integrado.',
    goodDriverExists: false,
    invoiceProgramName: 'Nota Premiada Bahia',
    invoiceProgramHowTo: 'A Bahia oferece sorteios via Nota Premiada Bahia; para o IPVA, o maior ganho real é garantir a cota única antecipada de 15% em fevereiro.',
    exemptionAge: 'Veículos com mais de 15 anos de fabricação',
    sefazName: 'Secretaria da Fazenda da Bahia (SEFAZ-BA)',
    sefazUrl: 'https://www.sefaz.ba.gov.br/',
    plateCalendarHint: 'Cota única antecipada (15%) em fevereiro para todas as placas; calendário parcelado a partir de março por final de placa.',
    calendarMonth: '02',
  },
  SC: {
    uf: 'SC',
    stateName: 'Santa Catarina',
    featured: true,
    cashDiscount: 'SC possui uma das menores alíquotas do Brasil (2% para carros de passeio), com cota única no mês do final da placa sem acréscimos.',
    goodDriverDiscount: 'Confira anualmente na SEF-SC eventuais incentivos vigentes e mantenha o veículo sem multas vencidas para licenciamento tranquilo.',
    goodDriverExists: false,
    invoiceProgramName: 'Sem abatimento estadual direto por nota fiscal no IPVA',
    invoiceProgramHowTo: 'Em SC, confira isenções por perfil (PCD, veículo com 30+ anos ou regras específicas da SEF-SC) e planeje a cota única no mês exato do final da placa.',
    exemptionAge: 'Veículos com mais de 30 anos de fabricação (conferir atualização na SEF-SC)',
    sefazName: 'Secretaria de Estado da Fazenda de Santa Catarina (SEF-SC)',
    sefazUrl: 'https://www.sef.sc.gov.br/servicos/servico/20/IPVA',
    plateCalendarHint: 'Vencimento conforme o dígito final da placa: final 1 em janeiro, 2 em fevereiro, ..., 0 em outubro.',
    calendarMonth: '01',
  },
  GO: {
    uf: 'GO',
    stateName: 'Goiás',
    featured: true,
    cashDiscount: '7% a 8% de desconto em cota única (conferir calendário anual da SEFAZ-GO)',
    goodDriverDiscount: 'Em Goiás, além da cota única, quem tem carro 1.0 ou moto até 125cc sem infrações/acidentes no período pode ter desconto extra previsto em lei estadual — confira na Economia-GO.',
    goodDriverExists: true,
    invoiceProgramName: 'Nota Fiscal Goiana',
    invoiceProgramHowTo: 'Cadastre-se no programa Nota Fiscal Goiana e peça CPF na nota: você pode acumular de 5% a 10% de desconto no IPVA conforme o número de bilhetes gerados no período!',
    exemptionAge: 'Veículos com mais de 15 anos de fabricação',
    sefazName: 'Secretaria de Estado da Economia de Goiás',
    sefazUrl: 'https://goias.gov.br/economia/ipva/',
    plateCalendarHint: 'Vencimento em janeiro/fevereiro com cota única antecipada e calendário escalonado por final de placa.',
    calendarMonth: '01',
  },
};

const OTHER_STATES_SEFAZ: Record<string, { name: string; url: string }> = {
  AC: { name: 'Acre', url: 'https://sefaz.ac.gov.br/' },
  AL: { name: 'Alagoas', url: 'https://www.sefaz.al.gov.br/' },
  AP: { name: 'Amapá', url: 'https://www.sefaz.ap.gov.br/' },
  AM: { name: 'Amazonas', url: 'https://www.sefaz.am.gov.br/' },
  CE: { name: 'Ceará', url: 'https://www.sefaz.ce.gov.br/' },
  DF: { name: 'Distrito Federal', url: 'https://www.receita.fazenda.df.gov.br/' },
  ES: { name: 'Espírito Santo', url: 'https://sefaz.es.gov.br/' },
  MA: { name: 'Maranhão', url: 'https://sistemas1.sefaz.ma.gov.br/' },
  MT: { name: 'Mato Grosso', url: 'https://www5.sefaz.mt.gov.br/' },
  MS: { name: 'Mato Grosso do Sul', url: 'https://www.sefaz.ms.gov.br/' },
  PA: { name: 'Pará', url: 'https://www.sefa.pa.gov.br/' },
  PB: { name: 'Paraíba', url: 'https://www.sefaz.pb.gov.br/' },
  PE: { name: 'Pernambuco', url: 'https://www.sefaz.pe.gov.br/' },
  PI: { name: 'Piauí', url: 'https://portal.sefaz.pi.gov.br/' },
  RN: { name: 'Rio Grande do Norte', url: 'https://www.set.rn.gov.br/' },
  RO: { name: 'Rondônia', url: 'https://www.sefin.ro.gov.br/' },
  RR: { name: 'Roraima', url: 'https://www.sefaz.rr.gov.br/' },
  SE: { name: 'Sergipe', url: 'https://www.sefaz.se.gov.br/' },
  TO: { name: 'Tocantins', url: 'https://www.to.gov.br/sefaz' },
};

export function getIpvaStateInfo(uf: string): IpvaStateInfo {
  const key = uf.toUpperCase();
  if (IPVA_STATES_DATA[key]) return IPVA_STATES_DATA[key];
  const other = OTHER_STATES_SEFAZ[key] || { name: key, url: 'https://www.gov.br/' };
  return {
    uf: key,
    stateName: other.name,
    featured: false,
    cashDiscount: 'A maioria dos estados oferece de 5% a 15% de desconto para pagamento em cota única no início do ano. Confira o percentual oficial deste ano na SEFAZ do seu estado.',
    goodDriverDiscount: 'Verifique no portal oficial da SEFAZ do seu estado se há programa ativo de Bom Motorista ou Bom Pagador neste exercício (geralmente exige não ter multas no período).',
    goodDriverExists: true,
    invoiceProgramName: 'Programa Estadual de Nota Fiscal / Cidadania Fiscal',
    invoiceProgramHowTo: 'Confira no portal da Secretaria da Fazenda do seu estado se existe programa de créditos por CPF na nota (como Nota Legal no DF, Nota Potiguar, Nota Alagoana etc.) que permita abatimento no IPVA.',
    exemptionAge: 'Varia conforme lei estadual (geralmente entre 15 e 20 anos de fabricação; confira na SEFAZ).',
    sefazName: `Secretaria da Fazenda — ${other.name} (${key})`,
    sefazUrl: other.url,
    plateCalendarHint: 'Consulte a tabela oficial do ano vigente por dígito final da placa no site da SEFAZ abaixo.',
    calendarMonth: '01',
  };
}

export const FEATURED_IPVA_UFS = ['SP', 'MG', 'RJ', 'PR', 'RS', 'BA', 'SC', 'GO'] as const;

export const ANNUAL_IPVA_CHECKLIST = [
  { id: 'chk_valor', label: 'Consultar o valor oficial do IPVA no portal da SEFAZ do meu estado' },
  { id: 'chk_descontos', label: 'Conferir se cota única, Bom Motorista e créditos de nota fiscal foram aplicados' },
  { id: 'chk_guia', label: 'Emitir a guia oficial direto no site .gov.br (conferindo Renavam e beneficiário)' },
  { id: 'chk_pagar', label: 'Pagar dentro da data de vencimento da cota única com desconto' },
  { id: 'chk_comprovante', label: 'Guardar o comprovante de pagamento e conferir a baixa no CRLV-e' },
] as const;

/**
 * Link da oferta do Order Bump (R$ 19,90).
 * Atualize aqui com o link exato do checkout do Order Bump assim que estiver pronto.
 */
export const IPVA_BUMP_OFFER_URL = 'https://p.mivvo.com.br/';
