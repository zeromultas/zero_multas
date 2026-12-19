import React, { useState } from 'react';
import {
  ArrowLeft,
  Briefcase,
  Compass,
  Wallet,
  ChevronRight,
  Calculator,
  Copy,
  Check,
  AlertTriangle,
  CheckCircle2,
  Plus,
  Trash2,
  Navigation,
  ShieldAlert,
} from 'lucide-react';
import type { AppSettings, CaseRecord, EconomyItem, ReminderRecord } from '../types';
import { ExternalOfficialLink } from '../components/BrandLogo';
import { STATE_DETRAN_LINKS } from '../data/officialLinks';
import { BRAZIL_UFS, generateId } from '../utils/validators';
import { formatCivilDateBR } from '../utils/dates';
import { STATUS_LABELS } from '../utils/defaults';

export const BonusHubScreen: React.FC<{
  onBack: () => void;
  onOpenBonus: (kind: 'bonus_despachante' | 'bonus_mestre' | 'bonus_economia') => void;
}> = ({ onBack, onOpenBonus }) => {
  const bonuses = [
    {
      id: 'bonus_despachante' as const,
      badge: 'Bônus 1',
      title: 'Despachante Digital',
      desc: 'Ferramenta de atendimento para organizar casos de clientes: modo cliente, calculadora de serviço, roteiro e mensagens prontas.',
      icon: Briefcase,
      color: 'bg-indigo-50 text-indigo-700',
    },
    {
      id: 'bonus_mestre' as const,
      badge: 'Bônus 2',
      title: 'Mestre do Trânsito',
      desc: 'Guia CDT/SNE, Principal Condutor, lembretes locais de CNH/licenciamento, atalhos de navegação e checklist pré-viagem.',
      icon: Compass,
      color: 'bg-sky-50 text-[#1479D1]',
    },
    {
      id: 'bonus_economia' as const,
      badge: 'Bônus 3',
      title: 'Economia Blindada',
      desc: 'Calendário editável de IPVA/licenciamento/CNH, links oficiais por UF, guia de descontos e proteção contra boleto falso.',
      icon: Wallet,
      color: 'bg-emerald-50 text-[#159947]',
    },
  ];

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
        <h1 className="font-display font-extrabold text-xl text-[#0B2A4A]">Bônus inclusos</h1>
        <p className="text-xs text-[#5B7183] mt-0.5">
          Todos os bônus do Protocolo Zero Multas integrados dentro do aplicativo.
        </p>
      </div>

      <div className="space-y-3">
        {bonuses.map((b) => {
          const Icon = b.icon;
          return (
            <button
              key={b.id}
              type="button"
              onClick={() => onOpenBonus(b.id)}
              className="w-full zm-card p-4 text-left hover:border-[#1479D1] transition flex items-start gap-3.5"
            >
              <div className={`w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 ${b.color}`}>
                <Icon className="w-6 h-6" />
              </div>
              <div className="flex-1 min-w-0">
                <span className="text-[11px] font-bold uppercase tracking-wider text-[#1479D1]">
                  {b.badge}
                </span>
                <div className="flex items-center justify-between gap-2">
                  <h2 className="font-display font-bold text-base text-[#0B2A4A]">{b.title}</h2>
                  <ChevronRight className="w-4 h-4 text-[#5B7183] shrink-0" />
                </div>
                <p className="text-xs text-[#5B7183] mt-1 leading-relaxed">{b.desc}</p>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
};

// BÔNUS 1 — Despachante Digital
export const BonusDespachanteScreen: React.FC<{
  cases: CaseRecord[];
  onBack: () => void;
  onStartClientCase: () => void;
  onOpenCase: (caseId: string) => void;
}> = ({ cases, onBack, onStartClientCase, onOpenCase }) => {
  const [hours, setHours] = useState('2');
  const [hourRate, setHourRate] = useState('60');
  const [extraCosts, setExtraCosts] = useState('15');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const clientCases = cases.filter((c) => c.clientMode === 'client');
  const estimatedPrice =
    (Number(hours.replace(',', '.')) || 0) * (Number(hourRate.replace(',', '.')) || 0) +
    (Number(extraCosts.replace(',', '.')) || 0);

  const messageTemplates = [
    {
      id: 'pedir_docs',
      title: 'Pedir documentos iniciais',
      text: 'Olá! Para eu analisar a notificação e organizar a defesa/recurso do seu caso, por favor me envie fotos legíveis de:\n1) Frente e verso da notificação (ou PDF da CDT);\n2) CNH ou RG/CPF;\n3) CRLV-e (documento do veículo);\n4) Comprovante de endereço atualizado;\n5) Eventuais provas (fotos do local, recibos, etc.).\n\nLembrando: a análise verifica erros formais e prazos reais, sem promessa de resultado garantido.',
    },
    {
      id: 'enviar_assinatura',
      title: 'Enviar documento para conferência e assinatura',
      text: 'Olá! Finalizei a redação do requerimento referente ao seu Auto de Infração. Por favor, confira todos os seus dados pessoais, placa e fatos descritos.\n\nEstando tudo correto, você pode assinar o PDF pelo assinador gratuito do gov.br (conta Prata ou Ouro) ou imprimir, assinar à caneta e digitalizar, para seguirmos com o protocolo dentro do prazo.',
    },
  ];

  const handleCopy = async (id: string, text: string) => {
    await navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  return (
    <div className="space-y-4 animate-fade-in">
      <button
        type="button"
        onClick={onBack}
        className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#0B2A4A] px-2.5 py-1.5 -ml-2 rounded-xl hover:bg-white"
      >
        <ArrowLeft className="w-4 h-4" />
        Voltar aos Bônus
      </button>

      <div className="zm-card p-5 bg-gradient-to-br from-[#0B2A4A] to-indigo-700 text-white border-0">
        <span className="text-[11px] font-bold uppercase tracking-wider text-indigo-200">
          Bônus 1 — Ferramenta de trabalho
        </span>
        <h1 className="font-display font-extrabold text-xl mt-1">Despachante Digital</h1>
        <p className="text-xs text-indigo-100/90 mt-1 leading-relaxed">
          Organize atendimentos para terceiros ou clientes com transparência, controle de protocolos e checklists profissionais.
        </p>
        <button
          type="button"
          onClick={onStartClientCase}
          className="mt-3.5 w-full min-h-[48px] rounded-xl bg-white text-[#0B2A4A] font-bold text-sm hover:bg-indigo-50"
        >
          + Abrir nova análise no modo Cliente
        </button>
      </div>

      {/* Legal / ethical alerts */}
      <div className="p-3.5 rounded-2xl bg-amber-50 border border-amber-200 text-xs text-amber-950 space-y-1">
        <p className="font-bold flex items-center gap-1.5">
          <AlertTriangle className="w-4 h-4 text-[#D97706]" />
          Regras éticas e limites legais obrigatórios
        </p>
        <ul className="list-disc pl-4 space-y-1 text-amber-900">
          <li><strong>Nunca garanta resultado ou anulação</strong> — a decisão é sempre do órgão julgador.</li>
          <li><strong>Nunca assine pelo cliente</strong> — o próprio requerente deve assinar (ou outorgar procuração válida).</li>
          <li>Verifique sempre procuração, legitimidade e limites legais da atuação administrativa (não substitui advogado em ações judiciais).</li>
        </ul>
      </div>

      {/* Client cases tracker */}
      <div className="zm-card p-4 space-y-2.5">
        <h2 className="font-display font-bold text-sm text-[#0B2A4A]">
          Casos de clientes ({clientCases.length})
        </h2>
        {clientCases.length === 0 ? (
          <p className="text-xs text-[#5B7183]">
            Nenhum caso criado no modo Cliente ainda. Use o botão acima para iniciar.
          </p>
        ) : (
          <div className="space-y-2">
            {clientCases.map((c) => (
              <button
                key={c.id}
                type="button"
                onClick={() => onOpenCase(c.id)}
                className="w-full text-left p-3 rounded-xl bg-[#F7FBFF] border border-[#D6E4F0] flex items-center justify-between gap-2"
              >
                <div className="min-w-0">
                  <p className="text-xs font-bold text-[#0B2A4A] truncate">
                    {c.personSnapshot.name || 'Cliente sem nome'} • {c.vehicleSnapshot.plate || 'Sem placa'}
                  </p>
                  <p className="text-[11px] text-[#5B7183]">
                    {STATUS_LABELS[c.status]} {c.protocol.protocolNumber ? `• Prot. ${c.protocol.protocolNumber}` : ''}
                  </p>
                </div>
                <ChevronRight className="w-4 h-4 text-[#5B7183] shrink-0" />
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Service Price Calculator */}
      <div className="zm-card p-4 space-y-3">
        <h2 className="font-display font-bold text-sm text-[#0B2A4A] flex items-center gap-2">
          <Calculator className="w-4 h-4 text-[#1479D1]" />
          Calculadora simples de preço do serviço
        </h2>
        <div className="grid grid-cols-3 gap-2">
          <div>
            <label className="zm-label text-[11px]">Horas estimadas</label>
            <input
              type="number"
              value={hours}
              onChange={(e) => setHours(e.target.value)}
              className="zm-input text-sm !min-h-[42px]"
            />
          </div>
          <div>
            <label className="zm-label text-[11px]">Valor/hora (R$)</label>
            <input
              type="number"
              value={hourRate}
              onChange={(e) => setHourRate(e.target.value)}
              className="zm-input text-sm !min-h-[42px]"
            />
          </div>
          <div>
            <label className="zm-label text-[11px]">Custos extras</label>
            <input
              type="number"
              value={extraCosts}
              onChange={(e) => setExtraCosts(e.target.value)}
              className="zm-input text-sm !min-h-[42px]"
            />
          </div>
        </div>
        <div className="p-3 rounded-xl bg-[#EEF6FF] flex items-center justify-between">
          <span className="text-xs font-semibold text-[#0B2A4A]">Referência de preço calculada:</span>
          <span className="font-display font-extrabold text-base text-[#1479D1]">
            R$ {estimatedPrice.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
          </span>
        </div>
      </div>

      {/* Copyable Messages */}
      <div className="zm-card p-4 space-y-3">
        <h2 className="font-display font-bold text-sm text-[#0B2A4A]">
          Modelos de mensagem para atendimento
        </h2>
        {messageTemplates.map((m) => (
          <div key={m.id} className="p-3 rounded-xl bg-[#F7FBFF] border border-[#D6E4F0] space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-[#0B2A4A]">{m.title}</span>
              <button
                type="button"
                onClick={() => void handleCopy(m.id, m.text)}
                className="text-xs font-bold text-[#1479D1] inline-flex items-center gap-1"
              >
                {copiedId === m.id ? <Check className="w-3.5 h-3.5 text-[#159947]" /> : <Copy className="w-3.5 h-3.5" />}
                {copiedId === m.id ? 'Copiado' : 'Copiar'}
              </button>
            </div>
            <p className="text-xs text-[#5B7183] whitespace-pre-line leading-relaxed">{m.text}</p>
          </div>
        ))}
      </div>

      {/* Delivery Checklist */}
      <div className="zm-card p-4 space-y-2">
        <h2 className="font-display font-bold text-sm text-[#0B2A4A]">Checklist de entrega ao cliente</h2>
        {[
          'Confirmar legitimidade e procuração (quando não for o proprietário)',
          'Enviar prévia para o cliente conferir todos os fatos e assinar',
          'Conferir todos os anexos obrigatórios do órgão autuador',
          'Entregar comprovante e número do protocolo ao cliente',
          'Registrar lembrete para acompanhar a publicação do resultado',
        ].map((item) => (
          <label key={item} className="flex items-start gap-2 text-xs text-[#172B3A] cursor-pointer">
            <input type="checkbox" className="w-4 h-4 mt-0.5 accent-[#1479D1] shrink-0" />
            <span>{item}</span>
          </label>
        ))}
      </div>
    </div>
  );
};

// BÔNUS 2 — Mestre do Trânsito
export const BonusMestreScreen: React.FC<{
  settings: AppSettings;
  reminders: ReminderRecord[];
  onSaveSettings: (s: AppSettings) => Promise<void>;
  onAddReminder: (r: ReminderRecord) => Promise<void>;
  onToggleReminder: (r: ReminderRecord) => Promise<void>;
  onDeleteReminder: (id: string) => Promise<void>;
  onBack: () => void;
}> = ({
  settings,
  reminders,
  onSaveSettings,
  onAddReminder,
  onToggleReminder,
  onDeleteReminder,
  onBack,
}) => {
  const [remType, setRemType] = useState<ReminderRecord['type']>('cnh');
  const [remTitle, setRemTitle] = useState('');
  const [remDate, setRemDate] = useState('');

  const handleAdd = async () => {
    if (!remTitle.trim() || !remDate) return;
    await onAddReminder({
      id: generateId('rem'),
      type: remType,
      title: remTitle.trim(),
      date: remDate,
      completed: false,
      createdAt: new Date().toISOString(),
    });
    setRemTitle('');
    setRemDate('');
  };

  const navLinks = {
    waze: { label: 'Abrir Waze', url: 'https://www.waze.com/ul' },
    google_maps: { label: 'Abrir Google Maps', url: 'https://maps.google.com/' },
    apple_maps: { label: 'Abrir Apple Mapas', url: 'https://maps.apple.com/' },
  };

  return (
    <div className="space-y-4 animate-fade-in">
      <button
        type="button"
        onClick={onBack}
        className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#0B2A4A] px-2.5 py-1.5 -ml-2 rounded-xl hover:bg-white"
      >
        <ArrowLeft className="w-4 h-4" />
        Voltar aos Bônus
      </button>

      <div className="zm-card p-5 bg-gradient-to-br from-[#0B2A4A] to-[#1479D1] text-white border-0">
        <span className="text-[11px] font-bold uppercase tracking-wider text-sky-200">
          Bônus 2 — Prevenção e organização
        </span>
        <h1 className="font-display font-extrabold text-xl mt-1">Mestre do Trânsito</h1>
        <p className="text-xs text-sky-100/90 mt-1 leading-relaxed">
          Ative avisos oficiais da CDT/SNE, organize lembretes de CNH e licenciamento e use o checklist antes de pegar a estrada.
        </p>
      </div>

      {/* CDT / SNE & Principal Condutor Guide */}
      <div className="zm-card p-4 space-y-3 text-xs text-[#172B3A]">
        <h2 className="font-display font-bold text-sm text-[#0B2A4A]">
          Como ativar notificações oficiais na CDT / SNE
        </h2>
        <ol className="list-decimal pl-4 space-y-1.5 leading-relaxed">
          <li>Baixe o aplicativo oficial <strong>Carteira Digital de Trânsito (CDT)</strong> (Governo Federal) e entre com sua conta gov.br.</li>
          <li>Cadastre sua CNH digital e o CRLV-e do seu veículo.</li>
          <li>Ative as notificações do aplicativo no celular para receber avisos de infrações assim que forem registradas (sem depender só dos Correios).</li>
          <li>Na aba <strong>Veículos</strong>, cadastre o <strong>Principal Condutor</strong> caso outra pessoa dirija o carro habitualmente.</li>
        </ol>
        <ExternalOfficialLink
          href="https://portalservicos.senatran.serpro.gov.br/"
          label="Portal SENATRAN / SNE (oficial)"
          sublabel="Gerencie veículos, principal condutor e notificações eletrônicas."
        />
      </div>

      {/* Navigation app shortcut */}
      <div className="zm-card p-4 space-y-3">
        <h2 className="font-display font-bold text-sm text-[#0B2A4A] flex items-center gap-2">
          <Navigation className="w-4 h-4 text-[#1479D1]" />
          Atalho para seu app de navegação preferido
        </h2>
        <p className="text-xs text-[#5B7183]">
          Aplicativos dedicados de GPS são o jeito mais confiável de acompanhar limites de velocidade e trânsito ao vivo. Escolha o seu preferido:
        </p>
        <div className="grid grid-cols-3 gap-2">
          {(
            [
              { id: 'waze', label: 'Waze' },
              { id: 'google_maps', label: 'Google Maps' },
              { id: 'apple_maps', label: 'Apple Mapas' },
            ] as const
          ).map((nav) => (
            <button
              key={nav.id}
              type="button"
              onClick={() => void onSaveSettings({ ...settings, preferredNavApp: nav.id })}
              className={`py-2.5 rounded-xl text-xs font-bold border ${
                settings.preferredNavApp === nav.id
                  ? 'bg-[#1479D1] text-white border-[#1479D1]'
                  : 'bg-white text-[#0B2A4A] border-[#D6E4F0]'
              }`}
            >
              {nav.label}
            </button>
          ))}
        </div>
        <ExternalOfficialLink
          href={navLinks[settings.preferredNavApp].url}
          label={navLinks[settings.preferredNavApp].label}
          sublabel="Abre seu aplicativo de navegação selecionado."
        />
      </div>

      {/* Local Reminders */}
      <div className="zm-card p-4 space-y-3">
        <h2 className="font-display font-bold text-sm text-[#0B2A4A]">
          Lembretes locais (CNH, licenciamento e prazos)
        </h2>
        <div className="grid grid-cols-2 gap-2">
          <select
            value={remType}
            onChange={(e) => setRemType(e.target.value as ReminderRecord['type'])}
            className="zm-input text-xs !min-h-[42px]"
          >
            <option value="cnh">Vencimento CNH</option>
            <option value="licenciamento">Licenciamento</option>
            <option value="prazo_multa">Prazo de multa</option>
            <option value="outro">Outro lembrete</option>
          </select>
          <input
            type="date"
            value={remDate}
            onChange={(e) => setRemDate(e.target.value)}
            className="zm-input text-xs !min-h-[42px]"
          />
        </div>
        <div className="flex gap-2">
          <input
            type="text"
            placeholder="Ex.: Renovar CNH / Licenciamento placa ABC1D23"
            value={remTitle}
            onChange={(e) => setRemTitle(e.target.value)}
            className="zm-input text-xs !min-h-[42px]"
          />
          <button
            type="button"
            onClick={() => void handleAdd()}
            className="px-4 rounded-xl bg-[#1479D1] text-white font-bold text-xs shrink-0"
          >
            <Plus className="w-4 h-4" />
          </button>
        </div>

        {reminders.length > 0 && (
          <div className="space-y-1.5 pt-2 border-t border-[#E6EFF7]">
            {reminders.map((r) => (
              <div
                key={r.id}
                className="flex items-center justify-between gap-2 p-2.5 rounded-xl bg-[#F7FBFF] border border-[#D6E4F0] text-xs"
              >
                <label className="flex items-center gap-2 min-w-0 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={r.completed}
                    onChange={() => void onToggleReminder({ ...r, completed: !r.completed })}
                    className="w-4 h-4 accent-[#1479D1]"
                  />
                  <span className={r.completed ? 'line-through text-[#5B7183]' : 'font-semibold text-[#0B2A4A]'}>
                    {r.title}
                  </span>
                </label>
                <div className="flex items-center gap-2 shrink-0">
                  <span className="text-[11px] text-[#5B7183]">{formatCivilDateBR(r.date)}</span>
                  <button type="button" onClick={() => void onDeleteReminder(r.id)} className="text-[#D92D20]">
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Pre-trip checklist */}
      <div className="zm-card p-4 space-y-2">
        <h2 className="font-display font-bold text-sm text-[#0B2A4A] flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-[#159947]" />
          Checklist antes de viajar
        </h2>
        {[
          'CNH dentro da validade (física ou baixada na CDT para uso offline)',
          'Licenciamento (CRLV-e) do ano vigente em dia',
          'Pneus calibrados (incluindo estepe) e sulcos dentro do limite (TWI)',
          'Faróis, lanternas, setas, luz de freio e luz de placa funcionando',
          'Triângulo, macaco, chave de roda e limpadores de para-brisa em ordem',
          'Nível de óleo, água do radiador e combustível conferidos',
        ].map((item) => (
          <label key={item} className="flex items-start gap-2 text-xs text-[#172B3A] cursor-pointer">
            <input type="checkbox" className="w-4 h-4 mt-0.5 accent-[#1479D1] shrink-0" />
            <span>{item}</span>
          </label>
        ))}
      </div>
    </div>
  );
};

// BÔNUS 3 — Economia Blindada
export const BonusEconomiaScreen: React.FC<{
  settings: AppSettings;
  onSaveSettings: (s: AppSettings) => Promise<void>;
  onBack: () => void;
}> = ({ settings, onSaveSettings, onBack }) => {
  const [type, setType] = useState<EconomyItem['type']>('ipva');
  const [label, setLabel] = useState('');
  const [uf, setUf] = useState('SP');
  const [dueDate, setDueDate] = useState('');
  const [amount, setAmount] = useState('');

  const handleAddItem = async () => {
    if (!label.trim() || !dueDate) return;
    const item: EconomyItem = {
      id: generateId('eco'),
      type,
      label: label.trim(),
      uf,
      plateOrDoc: '',
      dueDate,
      estimatedAmount: amount.trim(),
      paid: false,
    };
    await onSaveSettings({
      ...settings,
      economyItems: [...settings.economyItems, item],
    });
    setLabel('');
    setDueDate('');
    setAmount('');
  };

  const togglePaid = async (id: string) => {
    await onSaveSettings({
      ...settings,
      economyItems: settings.economyItems.map((i) => (i.id === id ? { ...i, paid: !i.paid } : i)),
    });
  };

  const removeItem = async (id: string) => {
    await onSaveSettings({
      ...settings,
      economyItems: settings.economyItems.filter((i) => i.id !== id),
    });
  };

  const ufDetran = STATE_DETRAN_LINKS.find((l) => l.uf === uf && l.organType === 'DETRAN');

  return (
    <div className="space-y-4 animate-fade-in">
      <button
        type="button"
        onClick={onBack}
        className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#0B2A4A] px-2.5 py-1.5 -ml-2 rounded-xl hover:bg-white"
      >
        <ArrowLeft className="w-4 h-4" />
        Voltar aos Bônus
      </button>

      <div className="zm-card p-5 bg-gradient-to-br from-[#0B2A4A] to-[#159947] text-white border-0">
        <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-200">
          Bônus 3 — Proteção financeira
        </span>
        <h1 className="font-display font-extrabold text-xl mt-1">Economia Blindada</h1>
        <p className="text-xs text-emerald-50/90 mt-1 leading-relaxed">
          Organize datas de IPVA, licenciamento e CNH, entenda os descontos legais e proteja-se contra boletos falsos.
        </p>
      </div>

      {/* Anti-scam alert */}
      <div className="p-4 rounded-2xl bg-red-50 border border-red-200 text-xs text-red-950 space-y-1.5">
        <p className="font-bold flex items-center gap-1.5 text-[#D92D20]">
          <ShieldAlert className="w-4 h-4" />
          Alerta contra golpe do boleto falso (IPVA, Licenciamento e Multas)
        </p>
        <ul className="list-disc pl-4 space-y-1">
          <li>Nunca pague guias recebidas por SMS, WhatsApp ou anúncios patrocinados no topo do buscador.</li>
          <li>Confira sempre o <strong>beneficiário</strong> (Secretaria da Fazenda do seu Estado / órgão oficial), a <strong>placa</strong>, o <strong>Renavam</strong> e o <strong>número do AIT</strong> antes de confirmar o PIX ou boleto.</li>
          <li>Emita guias somente pelo portal oficial do seu estado (`.gov.br`) ou pelo app CDT.</li>
        </ul>
      </div>

      {/* Editable Calendar */}
      <div className="zm-card p-4 space-y-3">
        <h2 className="font-display font-bold text-sm text-[#0B2A4A]">
          Calendário editável (IPVA, Licenciamento e CNH)
        </h2>
        <div className="grid grid-cols-3 gap-2">
          <select
            value={type}
            onChange={(e) => setType(e.target.value as EconomyItem['type'])}
            className="zm-input text-xs !min-h-[42px]"
          >
            <option value="ipva">IPVA</option>
            <option value="licenciamento">Licenciamento</option>
            <option value="cnh">CNH</option>
          </select>
          <select
            value={uf}
            onChange={(e) => setUf(e.target.value)}
            className="zm-input text-xs !min-h-[42px]"
          >
            {BRAZIL_UFS.map((u) => (
              <option key={u} value={u}>{u}</option>
            ))}
          </select>
          <input
            type="date"
            value={dueDate}
            onChange={(e) => setDueDate(e.target.value)}
            className="zm-input text-xs !min-h-[42px]"
          />
        </div>
        <div className="grid grid-cols-3 gap-2">
          <input
            type="text"
            placeholder="Descrição (ex.: Cota única IPVA)"
            value={label}
            onChange={(e) => setLabel(e.target.value)}
            className="zm-input text-xs !min-h-[42px] col-span-2"
          />
          <input
            type="text"
            placeholder="Valor aprox."
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            className="zm-input text-xs !min-h-[42px]"
          />
        </div>
        <button
          type="button"
          onClick={() => void handleAddItem()}
          className="w-full zm-btn-secondary !min-h-[44px] text-xs"
        >
          <Plus className="w-4 h-4" /> Adicionar ao calendário
        </button>

        {settings.economyItems.length > 0 && (
          <div className="space-y-2 pt-2 border-t border-[#E6EFF7]">
            {settings.economyItems.map((item) => (
              <div
                key={item.id}
                className="flex items-center justify-between gap-2 p-2.5 rounded-xl bg-[#F7FBFF] border border-[#D6E4F0] text-xs"
              >
                <label className="flex items-center gap-2 min-w-0 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={item.paid}
                    onChange={() => void togglePaid(item.id)}
                    className="w-4 h-4 accent-[#159947]"
                  />
                  <div className="min-w-0">
                    <p className={item.paid ? 'line-through text-[#5B7183]' : 'font-bold text-[#0B2A4A]'}>
                      [{item.type.toUpperCase()} - {item.uf}] {item.label}
                    </p>
                    <p className="text-[11px] text-[#5B7183]">
                      Venc.: {formatCivilDateBR(item.dueDate)} {item.estimatedAmount ? `• R$ ${item.estimatedAmount}` : ''}
                    </p>
                  </div>
                </label>
                <button type="button" onClick={() => void removeItem(item.id)} className="text-[#D92D20] p-1">
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Official link for selected UF */}
      {ufDetran && (
        <ExternalOfficialLink
          href={ufDetran.url}
          label={`Portal oficial ${ufDetran.name}`}
          sublabel="Consulte calendário oficial de licenciamento e serviços do seu estado."
        />
      )}

      {/* Discounts & SNE explanation */}
      <div className="zm-card p-4 space-y-2.5 text-xs text-[#172B3A]">
        <h2 className="font-display font-bold text-sm text-[#0B2A4A]">
          Entenda os descontos legais sem cair em pegadinha
        </h2>
        <p className="leading-relaxed">
          • <strong>Pagamento até o vencimento (art. 284 do CTB):</strong> a lei prevê desconto para pagamento da multa até a data de vencimento impressa na Notificação da Penalidade.
        </p>
        <p className="leading-relaxed">
          • <strong>Desconto pelo SNE (Sistema de Notificação Eletrônica):</strong> quando o órgão autuador tiver aderido ao SNE e o motorista optar por <strong>não apresentar defesa nem recurso</strong> reconhecendo o cometimento da infração, pode haver desconto maior conforme regra vigente do art. 284, § 1º, do CTB. Confira sempre na CDT se o órgão aderiu antes de decidir.
        </p>
        <p className="leading-relaxed">
          • <strong>IPVA em cota única:</strong> cada estado define anualmente se há desconto para pagamento à vista e o calendário por final de placa. Confira na Secretaria da Fazenda (SEFAZ) do seu estado.
        </p>
      </div>
    </div>
  );
};
