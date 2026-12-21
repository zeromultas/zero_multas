import { useCallback, useEffect, useState } from 'react';
import type {
  ActiveScreen,
  AppSettings,
  AppTab,
  CasePhase,
  CaseRecord,
  ClientMode,
  Person,
  ReminderRecord,
  Vehicle,
} from './types';
import { dbService } from './db/database';
import { createDefaultSettings, createNewCase } from './utils/defaults';
import { generateId } from './utils/validators';
import { LESSONS_LIST } from './data/lessons';

import { BottomNav } from './components/BottomNav';
import { SplashOverlay } from './components/SplashInstall';
import { HomeScreen } from './screens/HomeScreen';
import { WizardScreen } from './screens/WizardScreen';
import { CasesScreen } from './screens/CasesScreen';
import { CaseDetailScreen } from './screens/CaseDetailScreen';
import { ProtocolGuideScreen } from './screens/ProtocolGuideScreen';
import { LearnListScreen, LessonDetailScreen } from './screens/LearnScreen';
import {
  IndicarCondutorScreen,
  PointsShieldScreen,
  PpdStrategyScreen,
} from './screens/ModulesScreen';
import { IpvaMenorScreen } from './screens/IpvaMenorScreen';
import { FinanciamentoScreen } from './screens/FinanciamentoScreen';
import {
  BonusDespachanteScreen,
  BonusEconomiaScreen,
  BonusHubScreen,
  BonusMestreScreen,
} from './screens/BonusesScreen';
import {
  BackupScreen,
  MoreHubScreen,
  PeopleVehiclesScreen,
  PrivacyScreen,
  SupportScreen,
  TermsOrAboutScreen,
} from './screens/MoreAndSettingsScreens';

export default function App() {
  const [showSplash, setShowSplash] = useState(true);
  const [screen, setScreen] = useState<ActiveScreen>({ kind: 'tab', tab: 'inicio' });
  const [cases, setCases] = useState<CaseRecord[]>([]);
  const [people, setPeople] = useState<Person[]>([]);
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [reminders, setReminders] = useState<ReminderRecord[]>([]);
  const [settings, setSettings] = useState<AppSettings>(createDefaultSettings());
  const [activeWizardCaseId, setActiveWizardCaseId] = useState<string | null>(null);

  const loadAll = useCallback(async () => {
    const [c, p, v, r, s] = await Promise.all([
      dbService.listCases(),
      dbService.listPeople(),
      dbService.listVehicles(),
      dbService.listReminders(),
      dbService.getSettings(),
    ]);
    setCases(c);
    setPeople(p);
    setVehicles(v);
    setReminders(r);
    setSettings(s);
  }, []);

  useEffect(() => {
    void loadAll();
  }, [loadAll]);

  const handleSaveCase = async (updated: CaseRecord) => {
    await dbService.saveCase(updated);
    setCases((prev) => {
      const idx = prev.findIndex((c) => c.id === updated.id);
      if (idx === -1) return [updated, ...prev];
      const next = [...prev];
      next[idx] = updated;
      return next.sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
    });
  };

  const startNewAnalysis = async (mode: ClientMode = 'self', phase: CasePhase = 'autuacao') => {
    const created = createNewCase(mode, phase);
    await handleSaveCase(created);
    setActiveWizardCaseId(created.id);
    setScreen({ kind: 'tab', tab: 'nova_analise' });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const openCaseInWizard = async (caseId: string, step?: number) => {
    const found = cases.find((c) => c.id === caseId);
    if (!found) return;
    if (typeof step === 'number' && found.currentStep !== step) {
      await handleSaveCase({ ...found, currentStep: step, updatedAt: new Date().toISOString() });
    }
    setActiveWizardCaseId(caseId);
    setScreen({ kind: 'tab', tab: 'nova_analise' });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleDuplicateCase = async (caseId: string) => {
    const orig = cases.find((c) => c.id === caseId);
    if (!orig) return;
    const now = new Date().toISOString();
    const copy: CaseRecord = {
      ...orig,
      id: generateId('case'),
      status: 'rascunho',
      protocol: { protocolNumber: '', protocolDate: '', channelUsed: '', notes: '' },
      lastDocumentGeneratedAt: undefined,
      dataEditedAfterDocument: false,
      createdAt: now,
      updatedAt: now,
    };
    await handleSaveCase(copy);
    setScreen({ kind: 'case_detail', caseId: copy.id });
  };

  const handleDeleteCase = async (caseId: string) => {
    await dbService.deleteCase(caseId);
    setCases((prev) => prev.filter((c) => c.id !== caseId));
    if (activeWizardCaseId === caseId) setActiveWizardCaseId(null);
    setScreen({ kind: 'tab', tab: 'meus_casos' });
  };

  const handleSaveSettings = async (next: AppSettings) => {
    await dbService.saveSettings(next);
    setSettings(next);
  };

  const handleAddReminder = async (r: ReminderRecord) => {
    await dbService.saveReminder(r);
    setReminders((prev) => [...prev, r].sort((a, b) => a.date.localeCompare(b.date)));
  };

  const handleToggleReminder = async (r: ReminderRecord) => {
    await dbService.saveReminder(r);
    setReminders((prev) => prev.map((x) => (x.id === r.id ? r : x)));
  };

  const handleDeleteReminder = async (id: string) => {
    await dbService.deleteReminder(id);
    setReminders((prev) => prev.filter((x) => x.id !== id));
  };

  const handleSelectTab = (tab: AppTab) => {
    if (tab === 'nova_analise') {
      const existing = activeWizardCaseId ? cases.find((c) => c.id === activeWizardCaseId) : null;
      const latestDraft = existing || cases.find((c) => c.status === 'rascunho');
      if (latestDraft) {
        setActiveWizardCaseId(latestDraft.id);
        setScreen({ kind: 'tab', tab: 'nova_analise' });
      } else {
        void startNewAnalysis('self');
      }
    } else {
      setScreen({ kind: 'tab', tab });
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const activeTab: AppTab =
    screen.kind === 'tab'
      ? screen.tab
      : screen.kind === 'case_detail'
        ? 'meus_casos'
        : screen.kind === 'lesson_detail'
          ? 'aprenda'
          : screen.kind === 'onde_protocolar' ||
              screen.kind === 'indicar_condutor' ||
              screen.kind === 'ppd' ||
              screen.kind === 'blindagem_pontos' ||
              screen.kind === 'ipva_menor' ||
              screen.kind === 'financiamento'
            ? 'inicio'
            : 'mais';

  const activeWizardCase = activeWizardCaseId
    ? cases.find((c) => c.id === activeWizardCaseId)
    : cases.find((c) => c.status === 'rascunho');

  const renderScreen = () => {
    if (screen.kind === 'tab') {
      switch (screen.tab) {
        case 'inicio':
          return (
            <HomeScreen
              cases={cases}
              onStartNewAnalysis={(mode) => void startNewAnalysis(mode || 'self')}
              onContinueDraft={(id) => void openCaseInWizard(id)}
              onOpenCase={(id) => setScreen({ kind: 'case_detail', caseId: id })}
              onNavigate={(next) => {
                setScreen(next);
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
            />
          );
        case 'nova_analise':
          if (!activeWizardCase) {
            return (
              <div className="zm-card p-6 text-center space-y-3">
                <p className="text-sm text-[#5B7183]">Preparando nova análise...</p>
                <button
                  type="button"
                  onClick={() => void startNewAnalysis('self')}
                  className="zm-btn-primary w-full"
                >
                  Iniciar nova análise
                </button>
              </div>
            );
          }
          return (
            <WizardScreen
              key={activeWizardCase.id}
              record={activeWizardCase}
              people={people}
              vehicles={vehicles}
              onSaveCase={handleSaveCase}
              onRefreshProfiles={loadAll}
              onExit={() => setScreen({ kind: 'tab', tab: 'inicio' })}
              onGoToCases={() => setScreen({ kind: 'tab', tab: 'meus_casos' })}
            />
          );
        case 'meus_casos':
          return (
            <CasesScreen
              cases={cases}
              onStartNew={() => void startNewAnalysis('self')}
              onOpenDetail={(caseId) => setScreen({ kind: 'case_detail', caseId })}
              onEditCase={(caseId, step) => void openCaseInWizard(caseId, step)}
              onDuplicateCase={handleDuplicateCase}
              onDeleteCase={handleDeleteCase}
              onOpenBackup={() => setScreen({ kind: 'backup' })}
            />
          );
        case 'aprenda':
          return (
            <LearnListScreen
              onOpenLesson={(lessonId) => {
                setScreen({ kind: 'lesson_detail', lessonId });
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
            />
          );
        case 'mais':
          return (
            <MoreHubScreen
              peopleCount={people.length}
              vehiclesCount={vehicles.length}
              onNavigate={(next) => {
                setScreen(next);
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
            />
          );
      }
    }

    switch (screen.kind) {
      case 'case_detail': {
        const rec = cases.find((c) => c.id === screen.caseId);
        if (!rec) {
          return (
            <div className="zm-card p-5 text-center space-y-3">
              <p className="text-sm text-[#5B7183]">Caso não encontrado.</p>
              <button
                type="button"
                onClick={() => setScreen({ kind: 'tab', tab: 'meus_casos' })}
                className="zm-btn-primary w-full"
              >
                Voltar para Meus Casos
              </button>
            </div>
          );
        }
        return (
          <CaseDetailScreen
            record={rec}
            onBack={() => setScreen({ kind: 'tab', tab: 'meus_casos' })}
            onUpdateCase={handleSaveCase}
            onEditWizard={(id, step) => void openCaseInWizard(id, step)}
            onOpenProtocol={(id) => setScreen({ kind: 'onde_protocolar', caseId: id })}
            onDuplicate={handleDuplicateCase}
            onDelete={handleDeleteCase}
          />
        );
      }
      case 'onde_protocolar': {
        const rec = screen.caseId ? cases.find((c) => c.id === screen.caseId) : undefined;
        return (
          <ProtocolGuideScreen
            caseRecord={rec}
            settings={settings}
            onSaveSettings={handleSaveSettings}
            onBack={() =>
              setScreen(
                screen.caseId
                  ? { kind: 'case_detail', caseId: screen.caseId }
                  : { kind: 'tab', tab: 'inicio' }
              )
            }
          />
        );
      }
      case 'indicar_condutor':
        return (
          <IndicarCondutorScreen
            onBack={() => setScreen({ kind: 'tab', tab: 'inicio' })}
            onStartAnalysis={() => void startNewAnalysis('self', 'autuacao')}
          />
        );
      case 'ppd':
        return (
          <PpdStrategyScreen
            onBack={() => setScreen({ kind: 'tab', tab: 'inicio' })}
            onStartPpdCase={(phase) => void startNewAnalysis('self', phase)}
          />
        );
      case 'blindagem_pontos':
        return (
          <PointsShieldScreen
            reminders={reminders}
            onAddReminder={handleAddReminder}
            onToggleReminder={handleToggleReminder}
            onBack={() => setScreen({ kind: 'tab', tab: 'inicio' })}
            onStartAnalysis={() => void startNewAnalysis('self')}
          />
        );
      case 'ipva_menor':
        return (
          <IpvaMenorScreen
            settings={settings}
            onSaveSettings={handleSaveSettings}
            onAddReminder={handleAddReminder}
            onBack={() => setScreen({ kind: 'tab', tab: 'inicio' })}
            onStartNewAnalysis={() => void startNewAnalysis('self')}
          />
        );
      case 'financiamento':
        return (
          <FinanciamentoScreen
            settings={settings}
            onSaveSettings={handleSaveSettings}
            onBack={() => setScreen({ kind: 'tab', tab: 'inicio' })}
          />
        );
      case 'lesson_detail': {
        const lesson = LESSONS_LIST.find((l) => l.id === screen.lessonId) || LESSONS_LIST[0];
        return (
          <LessonDetailScreen
            lesson={lesson}
            onBack={() => setScreen({ kind: 'tab', tab: 'aprenda' })}
            onSelectLesson={(lessonId) => {
              setScreen({ kind: 'lesson_detail', lessonId });
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
          />
        );
      }
      case 'pessoas_veiculos':
        return (
          <PeopleVehiclesScreen
            people={people}
            vehicles={vehicles}
            onRefresh={loadAll}
            onBack={() => setScreen({ kind: 'tab', tab: 'mais' })}
          />
        );
      case 'bonus_hub':
        return (
          <BonusHubScreen
            onBack={() => setScreen({ kind: 'tab', tab: 'mais' })}
            onOpenBonus={(kind) => {
              setScreen({ kind });
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
          />
        );
      case 'bonus_despachante':
        return (
          <BonusDespachanteScreen
            cases={cases}
            onBack={() => setScreen({ kind: 'bonus_hub' })}
            onStartClientCase={() => void startNewAnalysis('client', 'autuacao')}
            onOpenCase={(caseId) => setScreen({ kind: 'case_detail', caseId })}
          />
        );
      case 'bonus_mestre':
        return (
          <BonusMestreScreen
            settings={settings}
            reminders={reminders}
            onSaveSettings={handleSaveSettings}
            onAddReminder={handleAddReminder}
            onToggleReminder={handleToggleReminder}
            onDeleteReminder={handleDeleteReminder}
            onBack={() => setScreen({ kind: 'bonus_hub' })}
          />
        );
      case 'bonus_economia':
        return (
          <BonusEconomiaScreen
            settings={settings}
            onSaveSettings={handleSaveSettings}
            onBack={() => setScreen({ kind: 'bonus_hub' })}
          />
        );
      case 'backup':
        return (
          <BackupScreen
            settings={settings}
            onSaveSettings={handleSaveSettings}
            onRefreshAll={loadAll}
            onBack={() => setScreen({ kind: 'tab', tab: 'mais' })}
          />
        );
      case 'privacidade':
        return (
          <PrivacyScreen
            onCleared={loadAll}
            onBack={() => setScreen({ kind: 'tab', tab: 'mais' })}
          />
        );
      case 'suporte':
        return <SupportScreen onBack={() => setScreen({ kind: 'tab', tab: 'mais' })} />;
      case 'termos':
        return <TermsOrAboutScreen mode="termos" onBack={() => setScreen({ kind: 'tab', tab: 'mais' })} />;
      case 'sobre':
        return <TermsOrAboutScreen mode="sobre" onBack={() => setScreen({ kind: 'tab', tab: 'mais' })} />;
    }
  };

  return (
    <div className="min-h-dvh bg-[#EEF6FF] text-[#172B3A]">
      {showSplash && <SplashOverlay onDone={() => setShowSplash(false)} />}

      <main className="max-w-xl mx-auto px-4 pt-4 pb-28">
        {renderScreen()}
      </main>

      <BottomNav activeTab={activeTab} onSelectTab={handleSelectTab} casesCount={cases.length} />
    </div>
  );
}
