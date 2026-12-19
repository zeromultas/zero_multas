import React, { useState } from 'react';
import { ArrowLeft, Send, AlertCircle, CheckSquare, Plus } from 'lucide-react';
import type { AppSettings, CaseRecord, OrganType } from '../types';
import { ExternalOfficialLink } from '../components/BrandLogo';
import {
  NATIONAL_OFFICIAL_LINKS,
  STATE_DETRAN_LINKS,
  buildOfficialSearchUrl,
} from '../data/officialLinks';
import { BRAZIL_UFS, generateId } from '../utils/validators';

interface ProtocolGuideScreenProps {
  caseRecord?: CaseRecord;
  settings: AppSettings;
  onSaveSettings: (s: AppSettings) => Promise<void>;
  onBack: () => void;
}

export const ProtocolGuideScreen: React.FC<ProtocolGuideScreenProps> = ({
  caseRecord,
  settings,
  onSaveSettings,
  onBack,
}) => {
  const [selectedUf, setSelectedUf] = useState(caseRecord?.fine.organUf || '');
  const [selectedType, setSelectedType] = useState<OrganType>(caseRecord?.fine.organType || 'DETRAN');
  const [customOrganName, setCustomOrganName] = useState(caseRecord?.fine.organName || '');
  const [customCity, setCustomCity] = useState(caseRecord?.fine.organCity || '');
  const [showAddLink, setShowAddLink] = useState(false);
  const [newLinkName, setNewLinkName] = useState('');
  const [newLinkUrl, setNewLinkUrl] = useState('');

  const filteredStateLinks = STATE_DETRAN_LINKS.filter((l) => {
    if (selectedUf && l.uf !== selectedUf) return false;
    if (selectedType === 'DER' && l.organType !== 'DER') return false;
    if (selectedType === 'DETRAN' && l.organType !== 'DETRAN') return false;
    return true;
  });

  const checklistItems = [
    'Requerimento / defesa / recurso assinado (gov.br ou assinatura à mão digitalizada)',
    'Cópia da Notificação da Autuação ou da Penalidade (conforme a fase)',
    'Cópia do AIT ou folha com placa e número do AIT legíveis',
    'Cópia da CNH ou documento oficial de identificação do requerente',
    'Cópia do CRLV-e (documento do veículo)',
    'Procuração assinada (somente se for representante/terceiro)',
    'Contrato social / documento de representação (se veículo de empresa PJ)',
    'Provas citadas na defesa (fotos, comprovantes, B.O., extrato da CNH etc.)',
    'Formulário próprio do órgão, quando exigido no site oficial',
  ];

  const handleSaveCustomLink = async () => {
    if (!newLinkName.trim() || !newLinkUrl.trim().startsWith('http')) {
      alert('Informe um nome e um endereço oficial começando com https://');
      return;
    }
    const next: AppSettings = {
      ...settings,
      customOrganLinks: [
        ...settings.customOrganLinks,
        {
          id: generateId('lnk'),
          name: newLinkName.trim(),
          uf: selectedUf,
          organType: selectedType,
          url: newLinkUrl.trim(),
        },
      ],
    };
    await onSaveSettings(next);
    setNewLinkName('');
    setNewLinkUrl('');
    setShowAddLink(false);
  };

  return (
    <div className="space-y-4 animate-fade-in">
      <button
        type="button"
        onClick={onBack}
        className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#0B2A4A] px-2.5 py-1.5 -ml-2 rounded-xl hover:bg-white"
      >
        <ArrowLeft className="w-4 h-4" />
        Voltar
      </button>

      <div>
        <h1 className="font-display font-extrabold text-xl text-[#0B2A4A] flex items-center gap-2">
          <Send className="w-5 h-5 text-[#1479D1]" />
          Onde protocolar
        </h1>
        <p className="text-sm text-[#5B7183] mt-1">
          Regra de ouro: o protocolo vai sempre para o <strong>órgão que autuou</strong> (escrito no topo da notificação), e não automaticamente para o DETRAN.
        </p>
      </div>

      <div className="p-3.5 rounded-2xl bg-[#EEF6FF] border border-[#B8DAFA] flex items-start gap-2.5 text-xs text-[#0B2A4A]">
        <AlertCircle className="w-4 h-4 text-[#1479D1] shrink-0 mt-0.5" />
        <p>
          O aplicativo <strong>não protocola automaticamente</strong> no órgão. Use os links oficiais abaixo para enviar seu PDF assinado dentro da data limite.
        </p>
      </div>

      {/* Filter by Organ & UF */}
      <div className="zm-card p-4 space-y-3">
        <h2 className="font-display font-bold text-sm text-[#0B2A4A]">
          Encontre o canal do seu órgão autuador
        </h2>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="zm-label text-xs">Tipo de órgão</label>
            <select
              value={selectedType}
              onChange={(e) => setSelectedType(e.target.value as OrganType)}
              className="zm-input text-sm !min-h-[44px]"
            >
              <option value="DETRAN">DETRAN estadual</option>
              <option value="PREFEITURA">Prefeitura / Municipal</option>
              <option value="DER">DER estadual</option>
              <option value="PRF">PRF</option>
              <option value="DNIT">DNIT</option>
              <option value="OUTRO">Outro</option>
            </select>
          </div>
          <div>
            <label className="zm-label text-xs">Estado (UF)</label>
            <select
              value={selectedUf}
              onChange={(e) => setSelectedUf(e.target.value)}
              className="zm-input text-sm !min-h-[44px]"
            >
              <option value="">Todos os estados</option>
              {BRAZIL_UFS.map((uf) => (
                <option key={uf} value={uf}>{uf}</option>
              ))}
            </select>
          </div>
        </div>

        {(selectedType === 'PREFEITURA' || selectedType === 'OUTRO') && (
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="zm-label text-xs">Nome do órgão</label>
              <input
                type="text"
                placeholder="Ex.: CET, EPTC, SMTR..."
                value={customOrganName}
                onChange={(e) => setCustomOrganName(e.target.value)}
                className="zm-input text-sm !min-h-[44px]"
              />
            </div>
            <div>
              <label className="zm-label text-xs">Cidade</label>
              <input
                type="text"
                placeholder="Ex.: Curitiba"
                value={customCity}
                onChange={(e) => setCustomCity(e.target.value)}
                className="zm-input text-sm !min-h-[44px]"
              />
            </div>
          </div>
        )}
      </div>

      {/* National & Matched Official Links */}
      <div className="space-y-2.5">
        <h2 className="font-display font-bold text-sm text-[#0B2A4A] px-0.5">
          Canais oficiais nacionais
        </h2>
        {NATIONAL_OFFICIAL_LINKS.map((l) => (
          <ExternalOfficialLink key={l.id} href={l.url} label={l.name} sublabel={l.description} />
        ))}
      </div>

      {(selectedType === 'PREFEITURA' || selectedType === 'OUTRO') ? (
        <div className="space-y-2.5">
          <h2 className="font-display font-bold text-sm text-[#0B2A4A] px-0.5">
            Busca guiada para órgão municipal
          </h2>
          <ExternalOfficialLink
            href={buildOfficialSearchUrl(customOrganName, customCity, selectedUf)}
            label={`Buscar portal oficial: ${customOrganName || customCity || 'Prefeitura'}`}
            sublabel="Não inventamos links municipais. Esta busca leva aos resultados oficiais (.gov.br)."
          />
        </div>
      ) : (
        <div className="space-y-2.5">
          <h2 className="font-display font-bold text-sm text-[#0B2A4A] px-0.5">
            Portais estaduais ({filteredStateLinks.length})
          </h2>
          {filteredStateLinks.slice(0, 8).map((l) => (
            <ExternalOfficialLink key={l.id} href={l.url} label={l.name} sublabel={l.description} />
          ))}
        </div>
      )}

      {/* Custom saved links */}
      <div className="zm-card p-4 space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="font-display font-bold text-sm text-[#0B2A4A]">Meus links salvos</h2>
          <button
            type="button"
            onClick={() => setShowAddLink((v) => !v)}
            className="text-xs font-bold text-[#1479D1] inline-flex items-center gap-1"
          >
            <Plus className="w-3.5 h-3.5" /> Adicionar link
          </button>
        </div>

        {showAddLink && (
          <div className="space-y-2 pt-2 border-t border-[#E6EFF7]">
            <input
              type="text"
              placeholder="Nome (ex.: Prefeitura de Campinas - Multas)"
              value={newLinkName}
              onChange={(e) => setNewLinkName(e.target.value)}
              className="zm-input text-sm !min-h-[44px]"
            />
            <input
              type="url"
              placeholder="https://..."
              value={newLinkUrl}
              onChange={(e) => setNewLinkUrl(e.target.value)}
              className="zm-input text-sm !min-h-[44px]"
            />
            <button type="button" onClick={() => void handleSaveCustomLink()} className="zm-btn-primary w-full !min-h-[44px] text-xs">
              Salvar link oficial
            </button>
          </div>
        )}

        {settings.customOrganLinks.length === 0 ? (
          <p className="text-xs text-[#5B7183]">
            Você pode salvar aqui o portal da sua prefeitura ou órgão recorrente.
          </p>
        ) : (
          <div className="space-y-2">
            {settings.customOrganLinks.map((c) => (
              <ExternalOfficialLink key={c.id} href={c.url} label={c.name} sublabel={`${c.organType} ${c.uf}`} />
            ))}
          </div>
        )}
      </div>

      {/* Adaptive Checklist */}
      <div className="zm-card p-4 space-y-2.5">
        <h2 className="font-display font-bold text-sm text-[#0B2A4A] flex items-center gap-2">
          <CheckSquare className="w-4 h-4 text-[#159947]" />
          Checklist de documentos para anexar
        </h2>
        <ul className="space-y-2 text-xs text-[#172B3A]">
          {checklistItems.map((item) => (
            <li key={item} className="flex items-start gap-2">
              <input type="checkbox" className="w-4 h-4 mt-0.5 accent-[#1479D1] shrink-0" />
              <span>{item}</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
};
