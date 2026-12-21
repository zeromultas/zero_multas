import React from 'react';
import {
  ArrowRight,
  ScanSearch,
  FileText,
  UserCheck,
  ShieldCheck,
  Award,
  Send,
  Clock,
  PlayCircle,
  Info,
  Percent,
  TrendingDown,
} from 'lucide-react';
import type { ActiveScreen, CaseRecord } from '../types';
import { BrandLogo, DeadlineBadge } from '../components/BrandLogo';
import { InstallBanner } from '../components/SplashInstall';
import { formatCivilDateBR, getDeadlineInfo } from '../utils/dates';
import { PHASE_LABELS } from '../utils/defaults';

interface HomeScreenProps {
  cases: CaseRecord[];
  onStartNewAnalysis: (mode?: 'self' | 'client', startStep?: number) => void;
  onContinueDraft: (caseId: string) => void;
  onOpenCase: (caseId: string) => void;
  onNavigate: (screen: ActiveScreen) => void;
}

export const HomeScreen: React.FC<HomeScreenProps> = ({
  cases,
  onStartNewAnalysis,
  onContinueDraft,
  onOpenCase,
  onNavigate,
}) => {
  const latestDraft = cases.find((c) => c.status === 'rascunho');

  const upcomingCases = cases
    .filter((c) => c.fine.deadlineDate && c.status !== 'encerrado' && c.status !== 'deferido')
    .sort((a, b) => a.fine.deadlineDate.localeCompare(b.fine.deadlineDate))
    .slice(0, 3);

  const shortcuts = [
    {
      title: 'Scanner de Nulidades',
      desc: 'Checar erros formais',
      icon: ScanSearch,
      color: 'bg-[#DCEEFF] text-[#1479D1]',
      onClick: () => onStartNewAnalysis('self'),
    },
    {
      title: 'Gerador de Defesas',
      desc: 'Montar PDF A4 editável',
      icon: FileText,
      color: 'bg-indigo-50 text-indigo-700',
      onClick: () => (latestDraft ? onContinueDraft(latestDraft.id) : onStartNewAnalysis('self')),
    },
    {
      title: 'Indicar condutor',
      desc: 'Quem realmente dirigia',
      icon: UserCheck,
      color: 'bg-sky-50 text-sky-700',
      onClick: () => onNavigate({ kind: 'indicar_condutor' }),
    },
    {
      title: 'Proteger minha PPD',
      desc: 'CNH provisória em foco',
      icon: ShieldCheck,
      color: 'bg-emerald-50 text-[#159947]',
      onClick: () => onNavigate({ kind: 'ppd' }),
    },
    {
      title: 'Blindagem de Pontos',
      desc: 'Pontos, clonagem e prazos',
      icon: Award,
      color: 'bg-amber-50 text-[#D97706]',
      onClick: () => onNavigate({ kind: 'blindagem_pontos' }),
    },
    {
      title: 'Onde protocolar',
      desc: 'Órgão certo e anexos',
      icon: Send,
      color: 'bg-blue-50 text-[#0B2A4A]',
      onClick: () => onNavigate({ kind: 'onde_protocolar' }),
    },
  ];

  return (
    <div className="space-y-5 animate-fade-in">
      {/* Header */}
      <header className="flex items-center justify-between pt-1">
        <BrandLogo />
        <button
          type="button"
          onClick={() => onNavigate({ kind: 'tab', tab: 'aprenda' })}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#1479D1] bg-white border border-[#D6E4F0] px-3 py-2 rounded-full shadow-xs hover:bg-[#F5FAFF]"
        >
          <PlayCircle className="w-4 h-4" />
          Guia rápido
        </button>
      </header>

      <InstallBanner />

      {/* Hero Greeting + Main CTA */}
      <section className="zm-card p-5 bg-gradient-to-br from-[#0B2A4A] via-[#0F4A84] to-[#1479D1] text-white border-0 shadow-md">
        <p className="text-xs font-semibold uppercase tracking-wider text-sky-200">
          Análise guiada passo a passo
        </p>
        <h1 className="font-display font-extrabold text-2xl mt-1 leading-tight">
          Vamos analisar sua multa?
        </h1>
        <p className="text-sm text-sky-100/90 mt-2 leading-relaxed">
          Cadastre os dados da notificação, confira possíveis inconsistências formais e gere sua defesa ou recurso em PDF pronto para assinar e protocolar.
        </p>
        <button
          type="button"
          onClick={() => onStartNewAnalysis('self')}
          className="mt-4 w-full min-h-[54px] rounded-2xl bg-white text-[#0B2A4A] font-display font-bold text-base flex items-center justify-center gap-2 shadow-sm hover:bg-[#EEF6FF] active:scale-[0.99] transition"
        >
          <span>Começar nova análise</span>
          <ArrowRight className="w-5 h-5 text-[#1479D1]" />
        </button>
      </section>

      {/* Continue draft card */}
      {latestDraft && (
        <section className="zm-card p-4 border-l-4 border-l-[#1479D1]">
          <div className="flex items-center justify-between gap-2">
            <div>
              <span className="text-[11px] font-bold uppercase tracking-wider text-[#1479D1]">
                Continue de onde parou
              </span>
              <h2 className="font-display font-bold text-base text-[#0B2A4A] mt-0.5">
                {latestDraft.vehicleSnapshot.plate || 'Rascunho sem placa'}{' '}
                {latestDraft.fine.aitNumber ? `• AIT ${latestDraft.fine.aitNumber}` : ''}
              </h2>
              <p className="text-xs text-[#5B7183] mt-0.5">
                Etapa {latestDraft.currentStep} de 10 • {PHASE_LABELS[latestDraft.phase]}
              </p>
            </div>
            <button
              type="button"
              onClick={() => onContinueDraft(latestDraft.id)}
              className="px-4 py-2.5 rounded-xl bg-[#1479D1] text-white text-xs font-bold shrink-0 hover:bg-[#0F63AD]"
            >
              Continuar
            </button>
          </div>
        </section>
      )}

      {/* Upcoming deadlines (only if saved cases exist) */}
      {cases.length > 0 && (
        <section className="zm-card p-4 space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="font-display font-bold text-base text-[#0B2A4A] flex items-center gap-2">
              <Clock className="w-4 h-4 text-[#1479D1]" />
              Prazos próximos
            </h2>
            <button
              type="button"
              onClick={() => onNavigate({ kind: 'tab', tab: 'meus_casos' })}
              className="text-xs font-semibold text-[#1479D1]"
            >
              Ver todos ({cases.length})
            </button>
          </div>

          {upcomingCases.length === 0 ? (
            <p className="text-xs text-[#5B7183]">
              Você tem {cases.length} {cases.length === 1 ? 'caso salvo' : 'casos salvos'}, mas nenhum com data limite pendente cadastrada.
            </p>
          ) : (
            <div className="space-y-2.5">
              {upcomingCases.map((c) => {
                const info = getDeadlineInfo(c.fine.deadlineDate);
                return (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => onOpenCase(c.id)}
                    className="w-full text-left p-3 rounded-2xl bg-[#F7FBFF] border border-[#D6E4F0] hover:border-[#1479D1] transition flex items-center justify-between gap-3"
                  >
                    <div className="min-w-0">
                      <div className="font-semibold text-sm text-[#0B2A4A] truncate">
                        {c.vehicleSnapshot.plate || 'Sem placa'} — {c.fine.organName || 'Órgão não informado'}
                      </div>
                      <div className="text-xs text-[#5B7183] mt-0.5">
                        Prazo impresso: {formatCivilDateBR(c.fine.deadlineDate)}
                      </div>
                    </div>
                    <DeadlineBadge info={info} />
                  </button>
                );
              })}
            </div>
          )}
        </section>
      )}

      {/* Visual Shortcuts Grid */}
      <section className="space-y-3">
        <h2 className="font-display font-bold text-base text-[#0B2A4A] px-0.5">
          Ferramentas e módulos
        </h2>
        <div className="grid grid-cols-2 gap-3">
          {shortcuts.map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.title}
                type="button"
                onClick={item.onClick}
                className="zm-card p-4 text-left hover:border-[#1479D1] active:scale-[0.99] transition flex flex-col justify-between gap-3"
              >
                <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${item.color}`}>
                  <Icon className="w-5 h-5" />
                </div>
                <div>
                  <div className="font-display font-bold text-sm text-[#0B2A4A] leading-snug">
                    {item.title}
                  </div>
                  <div className="text-xs text-[#5B7183] mt-0.5 leading-snug">{item.desc}</div>
                </div>
              </button>
            );
          })}
        </div>

        {/* Módulo IPVA Menor Todo Ano (destaque largura total) */}
        <button
          type="button"
          onClick={() => onNavigate({ kind: 'ipva_menor' })}
          className="w-full zm-card p-4 text-left border-emerald-200 bg-gradient-to-r from-emerald-50/90 to-[#F2F9FF] hover:border-[#159947] active:scale-[0.99] transition flex items-center justify-between gap-3"
        >
          <div className="flex items-center gap-3.5 min-w-0">
            <div className="w-11 h-11 rounded-2xl bg-[#159947] text-white flex items-center justify-center shrink-0 shadow-xs">
              <Percent className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <span className="inline-block text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-emerald-100 text-[#159947]">
                Novo módulo • 20% a 40% menor
              </span>
              <div className="font-display font-bold text-sm text-[#0B2A4A] mt-0.5">
                IPVA Menor Todo Ano
              </div>
              <div className="text-xs text-[#5B7183] mt-0.5 leading-snug">
                Calculadora, passo a passo por estado e 3 aulas práticas.
              </div>
            </div>
          </div>
          <ArrowRight className="w-5 h-5 text-[#159947] shrink-0" />
        </button>

        {/* Módulo Redução de Financiamento em Casa */}
        <button
          type="button"
          onClick={() => onNavigate({ kind: 'financiamento' })}
          className="w-full zm-card p-4 text-left border-[#B8DAFA] bg-gradient-to-r from-[#EEF6FF] to-[#F7FBFF] hover:border-[#1479D1] active:scale-[0.99] transition flex items-center justify-between gap-3"
        >
          <div className="flex items-center gap-3.5 min-w-0">
            <div className="w-11 h-11 rounded-2xl bg-[#1479D1] text-white flex items-center justify-center shrink-0 shadow-xs">
              <TrendingDown className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <span className="inline-block text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-[#DCEEFF] text-[#1479D1]">
                Novo módulo • Corte juros e meses
              </span>
              <div className="font-display font-bold text-sm text-[#0B2A4A] mt-0.5">
                Redução de Financiamento em Casa
              </div>
              <div className="text-xs text-[#5B7183] mt-0.5 leading-snug">
                Calculadora de amortização, comprovantes e 3 aulas práticas.
              </div>
            </div>
          </div>
          <ArrowRight className="w-5 h-5 text-[#1479D1] shrink-0" />
        </button>
      </section>

      {/* Discreet deadline reminder */}
      <div className="flex items-start gap-2.5 p-3.5 rounded-2xl bg-white/80 border border-[#D6E4F0] text-xs text-[#5B7183]">
        <Info className="w-4 h-4 text-[#1479D1] shrink-0 mt-0.5" />
        <p>
          <strong>Lembrete importante:</strong> Confira sempre a data limite impressa na sua notificação. O Protocolo Zero Multas organiza, analisa com regras e gera seu documento, mas o protocolo deve ser feito por você no canal oficial do órgão autuador.
        </p>
      </div>
    </div>
  );
};
