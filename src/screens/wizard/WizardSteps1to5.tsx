import React, { useState } from 'react';
import {
  User,
  Users,
  Briefcase,
  HelpCircle,
  Camera,
  Upload,
  FileText,
  Trash2,
  ShieldAlert,
  CheckCircle2,
  AlertTriangle,
} from 'lucide-react';
import type {
  AttachmentRecord,
  CasePhase,
  CaseRecord,
  ClientMode,
  InfractionCategory,
  InfractionNature,
  OrganType,
  Person,
  PersonRelation,
  Vehicle,
} from '../../types';
import { DocumentMiniSvg } from '../../components/BrandLogo';
import {
  BRAZIL_UFS,
  formatCep,
  formatCpfCnpj,
  formatCurrencyInput,
  formatPhone,
  formatPlate,
  generateId,
  isValidCpfCnpj,
  isValidPlate,
  maskCpfCnpjDisplay,
} from '../../utils/validators';
import { RELATION_LABELS } from '../../utils/defaults';

interface WizardSteps1to5Props {
  step: number;
  record: CaseRecord;
  people: Person[];
  vehicles: Vehicle[];
  attachments: AttachmentRecord[];
  onChange: (updater: (prev: CaseRecord) => CaseRecord) => void;
  onAddAttachment: (att: AttachmentRecord) => Promise<void>;
  onDeleteAttachment: (id: string) => Promise<void>;
}

export const WizardSteps1to5: React.FC<WizardSteps1to5Props> = ({
  step,
  record,
  people,
  vehicles,
  attachments,
  onChange,
  onAddAttachment,
  onDeleteAttachment,
}) => {
  // Interactive helper for Step 2 ("Não sei")
  const [showPhaseHelper, setShowPhaseHelper] = useState(false);
  const [helperHasBoleto, setHelperHasBoleto] = useState<'sim' | 'nao' | ''>('');
  const [helperMentionsDefesa, setHelperMentionsDefesa] = useState<'sim' | 'nao' | ''>('');
  const [helperMentionsJari, setHelperMentionsJari] = useState<'sim' | 'nao' | ''>('');
  const [helperAlreadyAppealed, setHelperAlreadyAppealed] = useState<'sim' | 'nao' | ''>('');

  const suggestPhaseFromHelper = (): { phase: CasePhase; explanation: string } | null => {
    if (!helperHasBoleto && !helperMentionsDefesa && !helperMentionsJari && !helperAlreadyAppealed) {
      return null;
    }
    if (helperAlreadyAppealed === 'sim') {
      return {
        phase: 'jari_negada',
        explanation: 'Como você já apresentou recurso antes e houve resposta negando, a fase provável é Recurso em 2ª Instância.',
      };
    }
    if (helperHasBoleto === 'sim' || helperMentionsJari === 'sim') {
      return {
        phase: 'penalidade',
        explanation: 'Como veio boleto/valor para pagar ou fala em recurso à JARI, trata-se da Notificação da Penalidade.',
      };
    }
    if (helperMentionsDefesa === 'sim' || helperHasBoleto === 'nao') {
      return {
        phase: 'autuacao',
        explanation: 'Como não veio boleto e fala em defesa da autuação ou indicação de condutor, é a Notificação da Autuação.',
      };
    }
    return null;
  };

  const handleFileUpload = async (
    e: React.ChangeEvent<HTMLInputElement>,
    kind: 'notificacao_frente' | 'notificacao_verso'
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 8 * 1024 * 1024) {
      alert('O arquivo é maior que 8 MB. Tente uma foto ou PDF menor para economizar espaço no aparelho.');
      return;
    }
    const reader = new FileReader();
    reader.onload = async () => {
      const dataUrl = String(reader.result || '');
      const att: AttachmentRecord = {
        id: generateId('att'),
        caseId: record.id,
        kind,
        name: file.name,
        mimeType: file.type || 'application/octet-stream',
        dataUrl,
        createdAt: new Date().toISOString(),
      };
      await onAddAttachment(att);
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  // STEP 1 — Para quem é?
  if (step === 1) {
    const modes: Array<{ id: ClientMode; title: string; desc: string; icon: React.ComponentType<{ className?: string }> }> = [
      { id: 'self', title: 'Para mim', desc: 'A multa é minha ou de um veículo que eu uso.', icon: User },
      { id: 'other', title: 'Para outra pessoa', desc: 'Familiar, amigo ou conhecido que pediu ajuda.', icon: Users },
      { id: 'client', title: 'Para um cliente', desc: 'Atendimento profissional / Despachante Digital.', icon: Briefcase },
    ];

    return (
      <div className="space-y-4 animate-fade-in">
        <div>
          <h2 className="font-display font-bold text-xl text-[#0B2A4A]">Para quem é esta multa?</h2>
          <p className="text-sm text-[#5B7183] mt-1">
            Você pode organizar casos para você, para familiares ou para clientes. Cada defesa trata de apenas um Auto de Infração (AIT).
          </p>
        </div>

        <div className="space-y-2.5">
          {modes.map((m) => {
            const Icon = m.icon;
            const selected = record.clientMode === m.id;
            return (
              <button
                key={m.id}
                type="button"
                onClick={() =>
                  onChange((prev) => ({
                    ...prev,
                    clientMode: m.id,
                    personSnapshot: { ...prev.personSnapshot, isClient: m.id === 'client' },
                  }))
                }
                className={`w-full text-left p-4 rounded-2xl border-2 transition flex items-center gap-3.5 ${
                  selected
                    ? 'border-[#1479D1] bg-[#F2F8FF]'
                    : 'border-[#D6E4F0] bg-white hover:border-[#9CC5EE]'
                }`}
              >
                <div
                  className={`w-11 h-11 rounded-xl flex items-center justify-center shrink-0 ${
                    selected ? 'bg-[#1479D1] text-white' : 'bg-[#EEF6FF] text-[#1479D1]'
                  }`}
                >
                  <Icon className="w-5 h-5" />
                </div>
                <div className="flex-1">
                  <div className="font-display font-bold text-base text-[#0B2A4A]">{m.title}</div>
                  <div className="text-xs text-[#5B7183] mt-0.5">{m.desc}</div>
                </div>
              </button>
            );
          })}
        </div>

        {people.length > 0 && (
          <div className="zm-card p-4 space-y-3">
            <div>
              <h3 className="font-display font-bold text-sm text-[#0B2A4A]">
                Usar uma pessoa já salva (opcional)
              </h3>
              <p className="text-xs text-[#5B7183]">
                Toque para preencher os dados do requerente automaticamente, ou avance para cadastrar nova pessoa.
              </p>
            </div>
            <div className="space-y-2">
              {people.map((person) => {
                const isSelected = record.personId === person.id;
                return (
                  <button
                    key={person.id}
                    type="button"
                    onClick={() =>
                      onChange((prev) => ({
                        ...prev,
                        personId: person.id,
                        personSnapshot: {
                          name: person.name,
                          cpfCnpj: person.cpfCnpj,
                          rg: person.rg,
                          cnh: person.cnh,
                          birthDate: person.birthDate,
                          address: person.address,
                          cep: person.cep,
                          city: person.city,
                          uf: person.uf,
                          phone: person.phone,
                          email: person.email,
                          defaultRelation: person.defaultRelation,
                          isClient: person.isClient,
                        },
                      }))
                    }
                    className={`w-full text-left p-3 rounded-xl border transition flex items-center justify-between ${
                      isSelected
                        ? 'border-[#1479D1] bg-[#EEF6FF]'
                        : 'border-[#D6E4F0] bg-white hover:bg-[#F7FBFF]'
                    }`}
                  >
                    <div>
                      <div className="font-semibold text-sm text-[#0B2A4A]">{person.name}</div>
                      <div className="text-xs text-[#5B7183]">
                        {maskCpfCnpjDisplay(person.cpfCnpj)} {person.city ? `• ${person.city}/${person.uf}` : ''}
                      </div>
                    </div>
                    {isSelected && <CheckCircle2 className="w-5 h-5 text-[#1479D1] shrink-0" />}
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>
    );
  }

  // STEP 2 — Qual documento você recebeu?
  if (step === 2) {
    const phaseCards: Array<{
      id: CasePhase;
      title: string;
      desc: string;
      accent: string;
    }> = [
      {
        id: 'autuacao',
        title: 'Notificação da Autuação',
        desc: 'Primeira carta ou aviso (geralmente sem boleto). Ainda abre prazo para Defesa da Autuação e Indicação do Condutor.',
        accent: '#1479D1',
      },
      {
        id: 'penalidade',
        title: 'Notificação da Penalidade',
        desc: 'Já veio a multa com valor/boleto para pagar. Abre prazo para Recurso à JARI (1ª instância).',
        accent: '#D97706',
      },
      {
        id: 'jari_negada',
        title: 'Decisão da JARI negando',
        desc: 'Você já recorreu à JARI e recebeu o indeferimento. Abre prazo para Recurso em 2ª Instância (CETRAN).',
        accent: '#7C3AED',
      },
      {
        id: 'ppd_suspensao',
        title: 'Processo de suspensão, cassação ou PPD',
        desc: 'Caminho especial para Permissão Para Dirigir (provisória) ou processo de suspensão/cassação da CNH.',
        accent: '#D92D20',
      },
    ];

    const suggestion = suggestPhaseFromHelper();

    return (
      <div className="space-y-4 animate-fade-in">
        <div>
          <h2 className="font-display font-bold text-xl text-[#0B2A4A]">Qual documento você recebeu?</h2>
          <p className="text-sm text-[#5B7183] mt-1">
            Olhe o título no topo da carta ou no aplicativo da CDT. Isso define o caminho correto.
          </p>
        </div>

        <div className="space-y-2.5">
          {phaseCards.map((card) => {
            const selected = record.phase === card.id;
            return (
              <button
                key={card.id}
                type="button"
                onClick={() =>
                  onChange((prev) => ({
                    ...prev,
                    phase: card.id,
                    mainRequest:
                      card.id === 'autuacao'
                        ? 'arquivamento_auto'
                        : card.id === 'ppd_suspensao'
                          ? 'reconhecimento_nulidade'
                          : 'cancelamento_penalidade',
                  }))
                }
                className={`w-full text-left p-4 rounded-2xl border-2 transition flex items-start gap-3 ${
                  selected
                    ? 'border-[#1479D1] bg-[#F2F8FF]'
                    : 'border-[#D6E4F0] bg-white hover:border-[#9CC5EE]'
                }`}
              >
                <DocumentMiniSvg accent={card.accent} />
                <div className="flex-1">
                  <div className="font-display font-bold text-sm text-[#0B2A4A]">{card.title}</div>
                  <div className="text-xs text-[#5B7183] mt-1 leading-relaxed">{card.desc}</div>
                </div>
              </button>
            );
          })}
        </div>

        {/* Não sei helper */}
        <div className="zm-card p-4 space-y-3">
          <button
            type="button"
            onClick={() => setShowPhaseHelper((v) => !v)}
            className="w-full flex items-center justify-between text-left"
          >
            <span className="font-display font-bold text-sm text-[#1479D1] flex items-center gap-2">
              <HelpCircle className="w-4 h-4" />
              Não sei qual documento recebi — me ajude a identificar
            </span>
            <span className="text-xs font-semibold text-[#5B7183]">{showPhaseHelper ? 'Fechar' : 'Abrir'}</span>
          </button>

          {showPhaseHelper && (
            <div className="space-y-3 pt-2 border-t border-[#E6EFF7] text-sm">
              {[
                { label: 'Veio boleto ou valor para pagar?', val: helperHasBoleto, set: setHelperHasBoleto },
                { label: 'Fala em "Defesa da Autuação" ou "Indicação do Condutor"?', val: helperMentionsDefesa, set: setHelperMentionsDefesa },
                { label: 'Fala em "Recurso à JARI"?', val: helperMentionsJari, set: setHelperMentionsJari },
                { label: 'Você já apresentou defesa ou recurso antes e foi negado?', val: helperAlreadyAppealed, set: setHelperAlreadyAppealed },
              ].map((q) => (
                <div key={q.label} className="space-y-1.5">
                  <p className="text-xs font-semibold text-[#0B2A4A]">{q.label}</p>
                  <div className="grid grid-cols-2 gap-2">
                    {(['sim', 'nao'] as const).map((opt) => (
                      <button
                        key={opt}
                        type="button"
                        onClick={() => q.set(opt)}
                        className={`py-2 rounded-xl text-xs font-semibold border ${
                          q.val === opt
                            ? 'bg-[#1479D1] text-white border-[#1479D1]'
                            : 'bg-white text-[#0B2A4A] border-[#D6E4F0]'
                        }`}
                      >
                        {opt === 'sim' ? 'Sim' : 'Não'}
                      </button>
                    ))}
                  </div>
                </div>
              ))}

              <div>
                <label className="zm-label text-xs">Qual é a data limite impressa no documento?</label>
                <input
                  type="date"
                  value={record.fine.deadlineDate}
                  onChange={(e) =>
                    onChange((prev) => ({ ...prev, fine: { ...prev.fine, deadlineDate: e.target.value } }))
                  }
                  className="zm-input !min-h-[44px] text-sm"
                />
              </div>

              {suggestion && (
                <div className="p-3 rounded-xl bg-[#EEF6FF] border border-[#B8DAFA] space-y-2">
                  <p className="text-xs text-[#0B2A4A] font-medium">{suggestion.explanation}</p>
                  <button
                    type="button"
                    onClick={() =>
                      onChange((prev) => ({
                        ...prev,
                        phase: suggestion.phase,
                      }))
                    }
                    className="w-full py-2 rounded-xl bg-[#1479D1] text-white text-xs font-bold"
                  >
                    Aplicar fase recomendada
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    );
  }

  // STEP 3 — Foto ou PDF da notificação (opcional)
  if (step === 3) {
    const frontAtts = attachments.filter((a) => a.kind === 'notificacao_frente');
    const backAtts = attachments.filter((a) => a.kind === 'notificacao_verso');

    const renderPreviewList = (items: AttachmentRecord[]) => (
      <div className="space-y-2 mt-2">
        {items.map((att) => (
          <div
            key={att.id}
            className="flex items-center justify-between gap-3 p-2.5 rounded-xl bg-[#F7FBFF] border border-[#D6E4F0]"
          >
            <div className="flex items-center gap-2.5 min-w-0">
              {att.mimeType.startsWith('image/') ? (
                <img
                  src={att.dataUrl}
                  alt={att.name}
                  className="w-12 h-12 rounded-lg object-cover border border-[#D6E4F0] shrink-0"
                />
              ) : (
                <div className="w-12 h-12 rounded-lg bg-[#DCEEFF] flex items-center justify-center shrink-0">
                  <FileText className="w-6 h-6 text-[#1479D1]" />
                </div>
              )}
              <div className="min-w-0">
                <p className="text-xs font-semibold text-[#0B2A4A] truncate">{att.name}</p>
                <p className="text-[11px] text-[#5B7183]">Salvo apenas neste aparelho</p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => onDeleteAttachment(att.id)}
              className="p-2 text-[#D92D20] hover:bg-red-50 rounded-lg shrink-0"
              aria-label="Remover anexo"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        ))}
      </div>
    );

    return (
      <div className="space-y-4 animate-fade-in">
        <div>
          <span className="inline-block text-[11px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-[#DCEEFF] text-[#1479D1]">
            Etapa opcional
          </span>
          <h2 className="font-display font-bold text-xl text-[#0B2A4A] mt-1">
            Foto ou PDF da notificação
          </h2>
          <p className="text-sm text-[#5B7183] mt-1">
            Guarde uma cópia da notificação (frente e verso) para consultar os números com facilidade. Se preferir, pode pular esta etapa.
          </p>
        </div>

        <div className="p-3.5 rounded-2xl bg-[#FFFBEB] border border-amber-200 flex items-start gap-2.5 text-xs text-amber-900">
          <ShieldAlert className="w-4 h-4 text-[#D97706] shrink-0 mt-0.5" />
          <p>
            <strong>Privacidade garantida:</strong> A foto fica neste aparelho e não é enviada para nenhum servidor. Confira os dados digitados na próxima etapa; o aplicativo não inventa informação que não estiver legível.
          </p>
        </div>

        {/* Frente */}
        <div className="zm-card p-4 space-y-3">
          <h3 className="font-display font-bold text-sm text-[#0B2A4A]">Frente da notificação</h3>
          <div className="grid grid-cols-3 gap-2">
            <label className="cursor-pointer flex flex-col items-center justify-center gap-1.5 p-3 rounded-xl border border-[#D6E4F0] bg-[#F7FBFF] hover:border-[#1479D1] text-center">
              <Camera className="w-5 h-5 text-[#1479D1]" />
              <span className="text-[11px] font-semibold text-[#0B2A4A]">Tirar foto</span>
              <input
                type="file"
                accept="image/*"
                capture="environment"
                className="hidden"
                onChange={(e) => handleFileUpload(e, 'notificacao_frente')}
              />
            </label>
            <label className="cursor-pointer flex flex-col items-center justify-center gap-1.5 p-3 rounded-xl border border-[#D6E4F0] bg-[#F7FBFF] hover:border-[#1479D1] text-center">
              <Upload className="w-5 h-5 text-[#1479D1]" />
              <span className="text-[11px] font-semibold text-[#0B2A4A]">Imagem</span>
              <input
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => handleFileUpload(e, 'notificacao_frente')}
              />
            </label>
            <label className="cursor-pointer flex flex-col items-center justify-center gap-1.5 p-3 rounded-xl border border-[#D6E4F0] bg-[#F7FBFF] hover:border-[#1479D1] text-center">
              <FileText className="w-5 h-5 text-[#1479D1]" />
              <span className="text-[11px] font-semibold text-[#0B2A4A]">PDF</span>
              <input
                type="file"
                accept="application/pdf"
                className="hidden"
                onChange={(e) => handleFileUpload(e, 'notificacao_frente')}
              />
            </label>
          </div>
          {frontAtts.length > 0 && renderPreviewList(frontAtts)}
        </div>

        {/* Verso */}
        <div className="zm-card p-4 space-y-3">
          <h3 className="font-display font-bold text-sm text-[#0B2A4A]">Verso da notificação (opcional)</h3>
          <div className="grid grid-cols-2 gap-2">
            <label className="cursor-pointer flex items-center justify-center gap-2 p-3 rounded-xl border border-[#D6E4F0] bg-[#F7FBFF] hover:border-[#1479D1] text-xs font-semibold text-[#0B2A4A]">
              <Camera className="w-4 h-4 text-[#1479D1]" />
              <span>Foto do verso</span>
              <input
                type="file"
                accept="image/*"
                capture="environment"
                className="hidden"
                onChange={(e) => handleFileUpload(e, 'notificacao_verso')}
              />
            </label>
            <label className="cursor-pointer flex items-center justify-center gap-2 p-3 rounded-xl border border-[#D6E4F0] bg-[#F7FBFF] hover:border-[#1479D1] text-xs font-semibold text-[#0B2A4A]">
              <Upload className="w-4 h-4 text-[#1479D1]" />
              <span>Escolher arquivo</span>
              <input
                type="file"
                accept="image/*,application/pdf"
                className="hidden"
                onChange={(e) => handleFileUpload(e, 'notificacao_verso')}
              />
            </label>
          </div>
          {backAtts.length > 0 && renderPreviewList(backAtts)}
        </div>
      </div>
    );
  }

  // STEP 4 — Dados da multa
  if (step === 4) {
    const f = record.fine;
    const setFine = (patch: Partial<typeof f>) =>
      onChange((prev) => ({
        ...prev,
        fine: { ...prev.fine, ...patch },
        dataEditedAfterDocument: prev.lastDocumentGeneratedAt ? true : prev.dataEditedAfterDocument,
      }));

    return (
      <div className="space-y-4 animate-fade-in">
        <div>
          <h2 className="font-display font-bold text-xl text-[#0B2A4A]">Dados da multa</h2>
          <p className="text-sm text-[#5B7183] mt-1">
            Copie exatamente como aparece na notificação. Campos marcados com * são essenciais para gerar a defesa.
          </p>
        </div>

        {/* Highlighted deadline field */}
        <div className="zm-card p-4 border-2 border-[#1479D1]/40 bg-[#F7FBFF] space-y-2">
          <label className="zm-label text-[#0B2A4A]">
            Data limite impressa na notificação *
          </label>
          <input
            type="date"
            value={f.deadlineDate}
            onChange={(e) => setFine({ deadlineDate: e.target.value })}
            className="zm-input"
          />
          <span className="zm-helper">
            Use sempre a data limite impressa na folha (para defesa, recurso ou indicação de condutor).
          </span>
        </div>

        <div className="zm-card p-4 space-y-4">
          <h3 className="font-display font-bold text-sm text-[#0B2A4A]">Órgão autuador e número do AIT</h3>

          <div>
            <label className="zm-label">Nome do órgão autuador *</label>
            <input
              type="text"
              placeholder="Ex.: Prefeitura de São Paulo / CET, PRF, DETRAN-MG..."
              value={f.organName}
              onChange={(e) => setFine({ organName: e.target.value })}
              className="zm-input"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="zm-label">Tipo de órgão</label>
              <select
                value={f.organType}
                onChange={(e) => setFine({ organType: e.target.value as OrganType })}
                className="zm-input"
              >
                <option value="DETRAN">DETRAN estadual</option>
                <option value="PREFEITURA">Prefeitura / Municipal</option>
                <option value="DER">DER estadual</option>
                <option value="PRF">PRF (Rodovia Federal)</option>
                <option value="DNIT">DNIT</option>
                <option value="OUTRO">Outro</option>
              </select>
            </div>
            <div>
              <label className="zm-label">UF do órgão</label>
              <select
                value={f.organUf}
                onChange={(e) => setFine({ organUf: e.target.value })}
                className="zm-input"
              >
                <option value="">Selecione</option>
                {BRAZIL_UFS.map((uf) => (
                  <option key={uf} value={uf}>{uf}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="zm-label">Cidade do órgão</label>
              <input
                type="text"
                placeholder="Ex.: Campinas"
                value={f.organCity}
                onChange={(e) => setFine({ organCity: e.target.value })}
                className="zm-input"
              />
            </div>
            <div>
              <label className="zm-label">Número do AIT / Auto *</label>
              <input
                type="text"
                placeholder="Ex.: AA01234567"
                value={f.aitNumber}
                onChange={(e) => setFine({ aitNumber: e.target.value.toUpperCase() })}
                className="zm-input"
              />
            </div>
          </div>
        </div>

        <div className="zm-card p-4 space-y-4">
          <h3 className="font-display font-bold text-sm text-[#0B2A4A]">Detalhes da infração</h3>

          <div>
            <label className="zm-label">Tipo principal da infração (para o Scanner)</label>
            <select
              value={f.category}
              onChange={(e) => setFine({ category: e.target.value as InfractionCategory })}
              className="zm-input"
            >
              <option value="velocidade">Velocidade / Radar</option>
              <option value="sinalizacao">Sinalização / Avanço / Parada / Estacionamento</option>
              <option value="conduta">Celular, cinto, capacete ou conduta do motorista</option>
              <option value="documento">Documento, licenciamento ou equipamento do veículo</option>
              <option value="ppd_suspensao">PPD / Processo de suspensão</option>
              <option value="geral">Outro tipo de infração</option>
            </select>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="zm-label">Código da infração</label>
              <input
                type="text"
                placeholder="Ex.: 745-50"
                value={f.infractionCode}
                onChange={(e) => setFine({ infractionCode: e.target.value })}
                className="zm-input"
              />
            </div>
            <div>
              <label className="zm-label">Artigo / Enquadramento</label>
              <input
                type="text"
                placeholder="Ex.: Art. 218, I"
                value={f.article}
                onChange={(e) => setFine({ article: e.target.value })}
                className="zm-input"
              />
            </div>
          </div>

          <div>
            <label className="zm-label">Descrição da infração *</label>
            <input
              type="text"
              placeholder="Ex.: Transitar em velocidade superior à máxima em até 20%"
              value={f.description}
              onChange={(e) => setFine({ description: e.target.value })}
              className="zm-input"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="zm-label">Data da infração *</label>
              <input
                type="date"
                value={f.infractionDate}
                onChange={(e) => setFine({ infractionDate: e.target.value })}
                className="zm-input"
              />
            </div>
            <div>
              <label className="zm-label">Hora da infração</label>
              <input
                type="time"
                value={f.infractionTime}
                onChange={(e) => setFine({ infractionTime: e.target.value })}
                className="zm-input"
              />
            </div>
          </div>

          <div>
            <label className="zm-label">Local / Endereço / Rodovia e km *</label>
            <input
              type="text"
              placeholder="Ex.: Av. Paulista, alt. nº 1000 ou BR-116 km 214"
              value={f.location}
              onChange={(e) => setFine({ location: e.target.value })}
              className="zm-input"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="zm-label">Cidade da infração</label>
              <input
                type="text"
                value={f.infractionCity}
                onChange={(e) => setFine({ infractionCity: e.target.value })}
                className="zm-input"
              />
            </div>
            <div>
              <label className="zm-label">UF</label>
              <select
                value={f.infractionUf}
                onChange={(e) => setFine({ infractionUf: e.target.value })}
                className="zm-input"
              >
                <option value="">UF</option>
                {BRAZIL_UFS.map((uf) => (
                  <option key={uf} value={uf}>{uf}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-2.5">
            <div>
              <label className="zm-label text-xs">Natureza</label>
              <select
                value={f.nature}
                onChange={(e) => setFine({ nature: e.target.value as InfractionNature })}
                className="zm-input text-sm"
              >
                <option value="nao_sei">Não sei</option>
                <option value="leve">Leve</option>
                <option value="media">Média</option>
                <option value="grave">Grave</option>
                <option value="gravissima">Gravíssima</option>
              </select>
            </div>
            <div>
              <label className="zm-label text-xs">Pontos</label>
              <input
                type="number"
                min={0}
                max={21}
                placeholder="Ex.: 4"
                value={f.points}
                onChange={(e) => setFine({ points: e.target.value })}
                className="zm-input text-sm"
              />
            </div>
            <div>
              <label className="zm-label text-xs">Valor (R$)</label>
              <input
                type="text"
                inputMode="numeric"
                placeholder="130,16"
                value={f.amount}
                onChange={(e) => setFine({ amount: formatCurrencyInput(e.target.value) })}
                className="zm-input text-sm"
              />
            </div>
          </div>
        </div>

        {/* Speed fields when category === velocidade */}
        {f.category === 'velocidade' && (
          <div className="zm-card p-4 space-y-3 bg-[#F7FBFF]">
            <h3 className="font-display font-bold text-sm text-[#0B2A4A]">
              Dados de velocidade (radar)
            </h3>
            <div className="grid grid-cols-3 gap-2.5">
              <div>
                <label className="zm-label text-xs">Limite (km/h)</label>
                <input
                  type="number"
                  placeholder="60"
                  value={f.speedLimit}
                  onChange={(e) => setFine({ speedLimit: e.target.value })}
                  className="zm-input text-sm"
                />
              </div>
              <div>
                <label className="zm-label text-xs">Medida</label>
                <input
                  type="number"
                  placeholder="72"
                  value={f.measuredSpeed}
                  onChange={(e) => setFine({ measuredSpeed: e.target.value })}
                  className="zm-input text-sm"
                />
              </div>
              <div>
                <label className="zm-label text-xs">Considerada</label>
                <input
                  type="number"
                  placeholder="65"
                  value={f.consideredSpeed}
                  onChange={(e) => setFine({ consideredSpeed: e.target.value })}
                  className="zm-input text-sm"
                />
              </div>
            </div>
          </div>
        )}

        {/* Dates, Agent, Equipment, Photo */}
        <div className="zm-card p-4 space-y-4">
          <h3 className="font-display font-bold text-sm text-[#0B2A4A]">
            Datas da notificação, agente e equipamento
          </h3>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="zm-label text-xs">Data de expedição</label>
              <input
                type="date"
                value={f.expeditionDate}
                onChange={(e) => setFine({ expeditionDate: e.target.value })}
                className="zm-input text-sm"
              />
              <span className="zm-helper">Ajuda a checar prazo de 30 dias</span>
            </div>
            <div>
              <label className="zm-label text-xs">Data em que recebeu/viu</label>
              <input
                type="date"
                value={f.receivedDate}
                onChange={(e) => setFine({ receivedDate: e.target.value })}
                className="zm-input text-sm"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="zm-label text-xs">Agente identificado?</label>
              <select
                value={f.agentIdentified}
                onChange={(e) => setFine({ agentIdentified: e.target.value as 'sim' | 'nao' | 'nao_sei' })}
                className="zm-input text-sm"
              >
                <option value="nao_sei">Não sei / Não olhei</option>
                <option value="sim">Sim</option>
                <option value="nao">Não consta</option>
              </select>
            </div>
            <div>
              <label className="zm-label text-xs">Houve foto na notificação?</label>
              <select
                value={f.hasPhoto}
                onChange={(e) => setFine({ hasPhoto: e.target.value as 'sim' | 'nao' | 'nao_sei' })}
                className="zm-input text-sm"
              >
                <option value="nao_sei">Não sei</option>
                <option value="sim">Sim</option>
                <option value="nao">Não</option>
              </select>
            </div>
          </div>

          {f.agentIdentified === 'sim' && (
            <div>
              <label className="zm-label text-xs">Nome ou matrícula do agente</label>
              <input
                type="text"
                value={f.agentNameOrId}
                onChange={(e) => setFine({ agentNameOrId: e.target.value })}
                className="zm-input text-sm"
              />
            </div>
          )}

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="zm-label text-xs">Equipamento identificado?</label>
              <select
                value={f.equipmentIdentified}
                onChange={(e) => setFine({ equipmentIdentified: e.target.value as 'sim' | 'nao' | 'nao_sei' })}
                className="zm-input text-sm"
              >
                <option value="nao_sei">Não se aplica / Não sei</option>
                <option value="sim">Sim</option>
                <option value="nao">Não consta</option>
              </select>
            </div>
            {f.equipmentIdentified === 'sim' && (
              <div>
                <label className="zm-label text-xs">Nº / Modelo do equipamento</label>
                <input
                  type="text"
                  value={f.equipmentInfo}
                  onChange={(e) => setFine({ equipmentInfo: e.target.value })}
                  className="zm-input text-sm"
                />
              </div>
            )}
          </div>

          <div>
            <label className="zm-label text-xs">Suas observações sobre esta multa (opcional)</label>
            <textarea
              rows={3}
              placeholder="Anote aqui qualquer detalhe verdadeiro que ajude na análise..."
              value={f.userNotes}
              onChange={(e) => setFine({ userNotes: e.target.value })}
              className="zm-input text-sm !min-h-[84px]"
            />
          </div>
        </div>
      </div>
    );
  }

  // STEP 5 — Dados do veículo e do requerente
  const v = record.vehicleSnapshot;
  const p = record.personSnapshot;

  const setVehicle = (patch: Partial<typeof v>) =>
    onChange((prev) => ({
      ...prev,
      vehicleSnapshot: { ...prev.vehicleSnapshot, ...patch },
      dataEditedAfterDocument: prev.lastDocumentGeneratedAt ? true : prev.dataEditedAfterDocument,
    }));

  const setPerson = (patch: Partial<typeof p>) =>
    onChange((prev) => ({
      ...prev,
      personSnapshot: { ...prev.personSnapshot, ...patch },
      dataEditedAfterDocument: prev.lastDocumentGeneratedAt ? true : prev.dataEditedAfterDocument,
    }));

  const cpfInvalid = p.cpfCnpj.trim().length > 0 && !isValidCpfCnpj(p.cpfCnpj);
  const plateInvalid = v.plate.trim().length > 0 && !isValidPlate(v.plate);

  return (
    <div className="space-y-4 animate-fade-in">
      <div>
        <h2 className="font-display font-bold text-xl text-[#0B2A4A]">Veículo e requerente</h2>
        <p className="text-sm text-[#5B7183] mt-1">
          Esses dados entram no cabeçalho da sua defesa/recurso. Tudo fica salvo apenas no seu celular.
        </p>
      </div>

      {/* Saved vehicles quick select */}
      {vehicles.length > 0 && (
        <div className="zm-card p-3.5 space-y-2">
          <p className="text-xs font-bold text-[#0B2A4A]">Preencher com veículo já salvo:</p>
          <div className="flex flex-wrap gap-2">
            {vehicles.map((veh) => (
              <button
                key={veh.id}
                type="button"
                onClick={() =>
                  onChange((prev) => ({
                    ...prev,
                    vehicleId: veh.id,
                    vehicleSnapshot: {
                      plate: veh.plate,
                      brandModel: veh.brandModel,
                      color: veh.color,
                      year: veh.year,
                      renavam: veh.renavam,
                      ownerIsRequester: veh.ownerIsRequester,
                      ownerName: veh.ownerName,
                      ownerCpfCnpj: veh.ownerCpfCnpj,
                      ownerType: veh.ownerType,
                      principalDriverRegistered: veh.principalDriverRegistered,
                    },
                  }))
                }
                className={`px-3 py-1.5 rounded-xl text-xs font-semibold border ${
                  record.vehicleId === veh.id
                    ? 'bg-[#1479D1] text-white border-[#1479D1]'
                    : 'bg-[#F7FBFF] text-[#0B2A4A] border-[#D6E4F0]'
                }`}
              >
                {veh.plate} {veh.brandModel ? `• ${veh.brandModel}` : ''}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Vehicle Card */}
      <div className="zm-card p-4 space-y-3.5">
        <h3 className="font-display font-bold text-sm text-[#0B2A4A]">Dados do veículo</h3>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="zm-label">Placa *</label>
            <input
              type="text"
              placeholder="ABC1D23 ou ABC-1234"
              value={v.plate}
              onChange={(e) => setVehicle({ plate: formatPlate(e.target.value) })}
              className={`zm-input ${plateInvalid ? '!border-[#D92D20]' : ''}`}
            />
            {plateInvalid && (
              <span className="text-xs text-[#D92D20] mt-1 block">
                Confira o formato da placa (antiga ou Mercosul).
              </span>
            )}
          </div>
          <div>
            <label className="zm-label">Cor</label>
            <input
              type="text"
              placeholder="Ex.: Prata"
              value={v.color}
              onChange={(e) => setVehicle({ color: e.target.value })}
              className="zm-input"
            />
          </div>
        </div>

        <div className="grid grid-cols-3 gap-3">
          <div className="col-span-2">
            <label className="zm-label">Marca / Modelo *</label>
            <input
              type="text"
              placeholder="Ex.: VW Gol 1.0"
              value={v.brandModel}
              onChange={(e) => setVehicle({ brandModel: e.target.value })}
              className="zm-input"
            />
          </div>
          <div>
            <label className="zm-label">Ano</label>
            <input
              type="text"
              inputMode="numeric"
              maxLength={4}
              placeholder="2020"
              value={v.year}
              onChange={(e) => setVehicle({ year: e.target.value.replace(/\D/g, '') })}
              className="zm-input"
            />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="zm-label">Renavam (opcional)</label>
            <input
              type="text"
              inputMode="numeric"
              placeholder="Somente números"
              value={v.renavam}
              onChange={(e) => setVehicle({ renavam: e.target.value.replace(/\D/g, '').slice(0, 11) })}
              className="zm-input"
            />
          </div>
          <div>
            <label className="zm-label">Veículo de</label>
            <select
              value={v.ownerType}
              onChange={(e) => setVehicle({ ownerType: e.target.value as 'pf' | 'pj' })}
              className="zm-input"
            >
              <option value="pf">Pessoa Física</option>
              <option value="pj">Pessoa Jurídica (Empresa)</option>
            </select>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="zm-label text-xs">Proprietário é o requerente?</label>
            <select
              value={v.ownerIsRequester ? 'sim' : 'nao'}
              onChange={(e) => setVehicle({ ownerIsRequester: e.target.value === 'sim' })}
              className="zm-input text-sm"
            >
              <option value="sim">Sim</option>
              <option value="nao">Não</option>
            </select>
          </div>
          <div>
            <label className="zm-label text-xs">Principal condutor cadastrado?</label>
            <select
              value={v.principalDriverRegistered}
              onChange={(e) =>
                setVehicle({ principalDriverRegistered: e.target.value as 'sim' | 'nao' | 'nao_sei' })
              }
              className="zm-input text-sm"
            >
              <option value="nao_sei">Não sei</option>
              <option value="sim">Sim</option>
              <option value="nao">Não</option>
            </select>
          </div>
        </div>

        {!v.ownerIsRequester && (
          <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 space-y-3">
            <div className="flex items-start gap-2 text-xs text-amber-900">
              <AlertTriangle className="w-4 h-4 text-[#D97706] shrink-0 mt-0.5" />
              <span>
                Como o requerente não é o proprietário, pode ser exigida <strong>procuração</strong> ou <strong>indicação prévia do condutor</strong>, conforme o órgão e a fase.
              </span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <div>
                <label className="zm-label text-xs">Nome do proprietário *</label>
                <input
                  type="text"
                  value={v.ownerName}
                  onChange={(e) => setVehicle({ ownerName: e.target.value })}
                  className="zm-input text-sm !min-h-[44px]"
                />
              </div>
              <div>
                <label className="zm-label text-xs">CPF ou CNPJ do proprietário *</label>
                <input
                  type="text"
                  value={v.ownerCpfCnpj}
                  onChange={(e) => setVehicle({ ownerCpfCnpj: formatCpfCnpj(e.target.value) })}
                  className="zm-input text-sm !min-h-[44px]"
                />
              </div>
            </div>
          </div>
        )}

        <label className="flex items-center gap-2.5 text-xs font-medium text-[#0B2A4A] pt-1 cursor-pointer">
          <input
            type="checkbox"
            checked={record.saveVehicleToProfile}
            onChange={(e) => onChange((prev) => ({ ...prev, saveVehicleToProfile: e.target.checked }))}
            className="w-4 h-4 accent-[#1479D1]"
          />
          Salvar este veículo na minha lista local para futuros casos (opcional)
        </label>
      </div>

      {/* Requester Card */}
      <div className="zm-card p-4 space-y-3.5">
        <h3 className="font-display font-bold text-sm text-[#0B2A4A]">Dados do requerente</h3>

        <div>
          <label className="zm-label">Nome completo (ou Razão Social) *</label>
          <input
            type="text"
            placeholder="Nome completo sem abreviações"
            value={p.name}
            onChange={(e) => setPerson({ name: e.target.value })}
            className="zm-input"
          />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="zm-label">CPF ou CNPJ *</label>
            <input
              type="text"
              inputMode="numeric"
              placeholder="000.000.000-00"
              value={p.cpfCnpj}
              onChange={(e) => setPerson({ cpfCnpj: formatCpfCnpj(e.target.value) })}
              className={`zm-input ${cpfInvalid ? '!border-[#D92D20]' : ''}`}
            />
            {cpfInvalid && (
              <span className="text-xs text-[#D92D20] mt-1 block">
                Dígitos do CPF/CNPJ parecem incorretos. Confira o número.
              </span>
            )}
          </div>
          <div>
            <label className="zm-label">RG ou outro doc.</label>
            <input
              type="text"
              value={p.rg}
              onChange={(e) => setPerson({ rg: e.target.value })}
              className="zm-input"
            />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="zm-label">Nº registro CNH</label>
            <input
              type="text"
              inputMode="numeric"
              value={p.cnh}
              onChange={(e) => setPerson({ cnh: e.target.value.replace(/\D/g, '').slice(0, 11) })}
              className="zm-input"
            />
          </div>
          <div>
            <label className="zm-label">Relação com o veículo</label>
            <select
              value={p.defaultRelation}
              onChange={(e) => setPerson({ defaultRelation: e.target.value as PersonRelation })}
              className="zm-input text-sm"
            >
              {(Object.keys(RELATION_LABELS) as PersonRelation[]).map((rel) => (
                <option key={rel} value={rel}>
                  {RELATION_LABELS[rel]}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div>
          <label className="zm-label">Endereço completo *</label>
          <input
            type="text"
            placeholder="Rua, número, complemento, bairro"
            value={p.address}
            onChange={(e) => setPerson({ address: e.target.value })}
            className="zm-input"
          />
        </div>

        <div className="grid grid-cols-3 gap-2.5">
          <div>
            <label className="zm-label text-xs">CEP</label>
            <input
              type="text"
              inputMode="numeric"
              placeholder="00000-000"
              value={p.cep}
              onChange={(e) => setPerson({ cep: formatCep(e.target.value) })}
              className="zm-input text-sm"
            />
          </div>
          <div>
            <label className="zm-label text-xs">Cidade *</label>
            <input
              type="text"
              value={p.city}
              onChange={(e) => setPerson({ city: e.target.value })}
              className="zm-input text-sm"
            />
          </div>
          <div>
            <label className="zm-label text-xs">UF *</label>
            <select
              value={p.uf}
              onChange={(e) => setPerson({ uf: e.target.value })}
              className="zm-input text-sm"
            >
              <option value="">UF</option>
              {BRAZIL_UFS.map((uf) => (
                <option key={uf} value={uf}>{uf}</option>
              ))}
            </select>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="zm-label text-xs">Telefone / WhatsApp</label>
            <input
              type="tel"
              placeholder="(00) 00000-0000"
              value={p.phone}
              onChange={(e) => setPerson({ phone: formatPhone(e.target.value) })}
              className="zm-input text-sm"
            />
          </div>
          <div>
            <label className="zm-label text-xs">E-mail</label>
            <input
              type="email"
              placeholder="nome@email.com"
              value={p.email}
              onChange={(e) => setPerson({ email: e.target.value })}
              className="zm-input text-sm"
            />
          </div>
        </div>

        <label className="flex items-center gap-2.5 text-xs font-medium text-[#0B2A4A] pt-1 cursor-pointer">
          <input
            type="checkbox"
            checked={record.savePersonToProfile}
            onChange={(e) => onChange((prev) => ({ ...prev, savePersonToProfile: e.target.checked }))}
            className="w-4 h-4 accent-[#1479D1]"
          />
          Salvar esta pessoa na minha lista local para futuros casos (opcional)
        </label>
      </div>
    </div>
  );
};
