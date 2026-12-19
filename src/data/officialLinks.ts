import type { OrganType } from '../types';

export interface OfficialLinkEntry {
  id: string;
  name: string;
  organType: OrganType | 'NACIONAL';
  uf?: string;
  description: string;
  url: string;
}

export const NATIONAL_OFFICIAL_LINKS: OfficialLinkEntry[] = [
  {
    id: 'senatran_portal',
    name: 'Portal de Serviços da SENATRAN',
    organType: 'NACIONAL',
    description: 'Indicação de real condutor, consulta de infrações, principal condutor e SNE (quando o órgão aderir).',
    url: 'https://portalservicos.senatran.serpro.gov.br/',
  },
  {
    id: 'govbr_assinatura',
    name: 'Assinatura Eletrônica gov.br',
    organType: 'NACIONAL',
    description: 'Assine seu PDF gratuitamente com conta Prata ou Ouro do gov.br (aceita por muitos órgãos).',
    url: 'https://assinador.iti.br/',
  },
  {
    id: 'prf_multas',
    name: 'PRF — Polícia Rodoviária Federal (Nada Consta / Recursos)',
    organType: 'PRF',
    description: 'Portal oficial da PRF para defesa da autuação, indicação de condutor e recurso à JARI em rodovias federais.',
    url: 'https://www.gov.br/prf/pt-br/servicos/multas',
  },
  {
    id: 'dnit_multas',
    name: 'DNIT — Departamento Nacional de Infraestrutura de Transportes',
    organType: 'DNIT',
    description: 'Portal oficial de multas do DNIT (radares e fiscalização em rodovias federais administradas pelo DNIT).',
    url: 'https://servicos.dnit.gov.br/multas/',
  },
];

export const STATE_DETRAN_LINKS: OfficialLinkEntry[] = [
  { id: 'detran_sp', name: 'DETRAN-SP', organType: 'DETRAN', uf: 'SP', description: 'Portal oficial de serviços e defesas/recursos do DETRAN São Paulo.', url: 'https://www.detran.sp.gov.br/' },
  { id: 'detran_rj', name: 'DETRAN-RJ', organType: 'DETRAN', uf: 'RJ', description: 'Portal oficial do DETRAN Rio de Janeiro.', url: 'https://www.detran.rj.gov.br/' },
  { id: 'detran_mg', name: 'Coordenadoria Estadual de Gestão de Trânsito (MG)', organType: 'DETRAN', uf: 'MG', description: 'Portal oficial de trânsito de Minas Gerais.', url: 'https://transito.mg.gov.br/' },
  { id: 'detran_pr', name: 'DETRAN-PR', organType: 'DETRAN', uf: 'PR', description: 'Portal oficial do DETRAN Paraná.', url: 'https://www.detran.pr.gov.br/' },
  { id: 'detran_rs', name: 'DETRAN-RS', organType: 'DETRAN', uf: 'RS', description: 'Portal oficial do DETRAN Rio Grande do Sul.', url: 'https://www.detran.rs.gov.br/' },
  { id: 'detran_sc', name: 'DETRAN-SC', organType: 'DETRAN', uf: 'SC', description: 'Portal oficial do DETRAN Santa Catarina.', url: 'https://www.detran.sc.gov.br/' },
  { id: 'detran_ba', name: 'DETRAN-BA', organType: 'DETRAN', uf: 'BA', description: 'Portal oficial do DETRAN Bahia.', url: 'https://www.detran.ba.gov.br/' },
  { id: 'detran_pe', name: 'DETRAN-PE', organType: 'DETRAN', uf: 'PE', description: 'Portal oficial do DETRAN Pernambuco.', url: 'https://www.detran.pe.gov.br/' },
  { id: 'detran_ce', name: 'DETRAN-CE', organType: 'DETRAN', uf: 'CE', description: 'Portal oficial do DETRAN Ceará.', url: 'https://www.detran.ce.gov.br/' },
  { id: 'detran_df', name: 'DETRAN-DF', organType: 'DETRAN', uf: 'DF', description: 'Portal oficial do DETRAN Distrito Federal.', url: 'https://www.detran.df.gov.br/' },
  { id: 'detran_go', name: 'DETRAN-GO', organType: 'DETRAN', uf: 'GO', description: 'Portal oficial do DETRAN Goiás.', url: 'https://www.detran.go.gov.br/' },
  { id: 'detran_es', name: 'DETRAN-ES', organType: 'DETRAN', uf: 'ES', description: 'Portal oficial do DETRAN Espírito Santo.', url: 'https://detran.es.gov.br/' },
  { id: 'detran_pa', name: 'DETRAN-PA', organType: 'DETRAN', uf: 'PA', description: 'Portal oficial do DETRAN Pará.', url: 'https://www.detran.pa.gov.br/' },
  { id: 'detran_mt', name: 'DETRAN-MT', organType: 'DETRAN', uf: 'MT', description: 'Portal oficial do DETRAN Mato Grosso.', url: 'https://www.detran.mt.gov.br/' },
  { id: 'detran_ms', name: 'DETRAN-MS', organType: 'DETRAN', uf: 'MS', description: 'Portal oficial do DETRAN Mato Grosso do Sul.', url: 'https://www.detran.ms.gov.br/' },
  { id: 'detran_am', name: 'DETRAN-AM', organType: 'DETRAN', uf: 'AM', description: 'Portal oficial do DETRAN Amazonas.', url: 'https://www.detran.am.gov.br/' },
  { id: 'detran_ma', name: 'DETRAN-MA', organType: 'DETRAN', uf: 'MA', description: 'Portal oficial do DETRAN Maranhão.', url: 'https://www.detran.ma.gov.br/' },
  { id: 'detran_rn', name: 'DETRAN-RN', organType: 'DETRAN', uf: 'RN', description: 'Portal oficial do DETRAN Rio Grande do Norte.', url: 'https://www.detran.rn.gov.br/' },
  { id: 'detran_pb', name: 'DETRAN-PB', organType: 'DETRAN', uf: 'PB', description: 'Portal oficial do DETRAN Paraíba.', url: 'https://detran.pb.gov.br/' },
  { id: 'detran_al', name: 'DETRAN-AL', organType: 'DETRAN', uf: 'AL', description: 'Portal oficial do DETRAN Alagoas.', url: 'https://www.detran.al.gov.br/' },
  { id: 'detran_se', name: 'DETRAN-SE', organType: 'DETRAN', uf: 'SE', description: 'Portal oficial do DETRAN Sergipe.', url: 'https://www.detran.se.gov.br/' },
  { id: 'detran_pi', name: 'DETRAN-PI', organType: 'DETRAN', uf: 'PI', description: 'Portal oficial do DETRAN Piauí.', url: 'https://www.detran.pi.gov.br/' },
  { id: 'detran_ro', name: 'DETRAN-RO', organType: 'DETRAN', uf: 'RO', description: 'Portal oficial do DETRAN Rondônia.', url: 'https://www.detran.ro.gov.br/' },
  { id: 'detran_to', name: 'DETRAN-TO', organType: 'DETRAN', uf: 'TO', description: 'Portal oficial do DETRAN Tocantins.', url: 'https://www.to.gov.br/detran' },
  { id: 'detran_ac', name: 'DETRAN-AC', organType: 'DETRAN', uf: 'AC', description: 'Portal oficial do DETRAN Acre.', url: 'https://www.detran.ac.gov.br/' },
  { id: 'detran_ap', name: 'DETRAN-AP', organType: 'DETRAN', uf: 'AP', description: 'Portal oficial do DETRAN Amapá.', url: 'https://www.detran.ap.gov.br/' },
  { id: 'detran_rr', name: 'DETRAN-RR', organType: 'DETRAN', uf: 'RR', description: 'Portal oficial do DETRAN Roraima.', url: 'https://www.detran.rr.gov.br/' },
  { id: 'der_sp', name: 'DER-SP (Rodovias Estaduais SP)', organType: 'DER', uf: 'SP', description: 'Departamento de Estradas de Rodagem de São Paulo — multas em rodovias estaduais.', url: 'https://www.der.sp.gov.br/' },
  { id: 'der_mg', name: 'DER-MG (Rodovias Estaduais MG)', organType: 'DER', uf: 'MG', description: 'Departamento de Estradas de Rodagem de Minas Gerais.', url: 'https://www.der.mg.gov.br/' },
  { id: 'der_pr', name: 'DER-PR (Rodovias Estaduais PR)', organType: 'DER', uf: 'PR', description: 'Departamento de Estradas de Rodagem do Paraná.', url: 'https://www.der.pr.gov.br/' },
];

export function buildOfficialSearchUrl(organName: string, city?: string, uf?: string): string {
  const query = [
    organName || 'órgão de trânsito',
    city,
    uf,
    'defesa autuacao recurso multa portal oficial gov.br',
  ]
    .filter(Boolean)
    .join(' ');
  return `https://www.google.com/search?q=${encodeURIComponent(query)}`;
}
