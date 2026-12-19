import React, { useEffect, useMemo, useState } from 'react';
import { ArrowLeft, ArrowRight, AlertTriangle, CheckCircle2 } from 'lucide-react';
import type {
  AttachmentRecord,
  CaseRecord,
  GeneratedDocument,
  Person,
  Vehicle,
} from '../types';
import { runScannerAnalysis } from '../engine/scannerEngine';
import { WizardSteps1to5 } from './wizard/WizardSteps1to5';
import { WizardSteps6to10 } from './wizard/WizardSteps6to10';
import { dbService } from '../db/database';
import { generateId } from '../utils/validators';

const STEP_TITLES = [
  'Para quem é?',
  'Documento e fase',
  'Foto ou PDF (opcional)',
  'Dados da multa',
  'Veículo e requerente',
  'Scanner guiado',
  'Resultado da análise',
  'Fundamentos e provas',
  'Revisar e baixar PDF',
  'Protocolar e acompanhar',
];

interface WizardScreenProps {
  record: CaseRecord;
  people: Person[];
  vehicles: Vehicle[];
  onSaveCase: (updated: CaseRecord) => Promise<void>;
  onRefreshProfiles: () => Promise<void>;
  onExit: () => void;
  onGoToCases: () => void;
}

export const WizardScreen: React.FC<WizardScreenProps> = ({
  record: initialRecord,
  people,
  vehicles,
  onSaveCase,
  onRefreshProfiles,
  onExit,
  onGoToCases,
}) => {
  const [record, setRecord] = useState<CaseRecord>(initialRecord);
  const [attachments, setAttachments] = useState<AttachmentRecord[]>([]);
  const [documents, setDocuments] = useState<GeneratedDocument[]>([]);
  const [autoSavedLabel, setAutoSavedLabel] = useState('Rascunho salvo');

  useEffect(() => {
    setRecord(initialRecord);
    let active = true;
    Promise.all([
      dbService.listAttachmentsByCase(initialRecord.id),
      dbService.listDocumentsByCase(initialRecord.id),
    ]).then(([atts, docs]) => {
      if (!active) return;
      setAttachments(atts);
      setDocuments(docs);
    });
    return () => {
      active = false;
    };
  }, [initialRecord.id]);

  const analysis = useMemo(() => runScannerAnalysis(record), [record]);

  const persistCase = async (next: CaseRecord) => {
    const stamped: CaseRecord = { ...next, updatedAt: new Date().toISOString() };
    await onSaveCase(stamped);
    setAutoSavedLabel('Salvo automaticamente');
  };

  const handleChange = (updater: (prev: CaseRecord) => CaseRecord) => {
    setAutoSavedLabel('Salvando...');
    setRecord((prev) => {
      const next = updater(prev);
      void persistCase(next);
      return next;
    });
  };

  const handleAddAttachment = async (att: AttachmentRecord) => {
    await dbService.saveAttachment(att);
    setAttachments((prev) => [att, ...prev]);
  };

  const handleDeleteAttachment = async (id: string) => {
    await dbService.deleteAttachment(id);
    setAttachments((prev) => prev.filter((a) => a.id !== id));
  };

  const handleSaveDocument = async (doc: GeneratedDocument) => {
    await dbService.saveDocument(doc);
    setDocuments((prev) => [doc, ...prev]);
  };

  const goToStep = async (nextStep: number) => {
    const clamped = Math.max(1, Math.min(10, nextStep));
    let updated = { ...record, currentStep: clamped };

    // Save optional person/vehicle profiles when leaving step 5
    if (record.currentStep === 5 && clamped > 5) {
      const now = new Date().toISOString();
      let profilesChanged = false;
      if (record.savePersonToProfile && record.personSnapshot.name.trim()) {
        const personId = record.personId || generateId('per');
        await dbService.savePerson({
          id: personId,
          ...record.personSnapshot,
          createdAt: now,
          updatedAt: now,
        });
        updated.personId = personId;
        profilesChanged = true;
      }
      if (record.saveVehicleToProfile && record.vehicleSnapshot.plate.trim()) {
        const vehicleId = record.vehicleId || generateId('veh');
        await dbService.saveVehicle({
          id: vehicleId,
          ...record.vehicleSnapshot,
          createdAt: now,
          updatedAt: now,
        });
        updated.vehicleId = vehicleId;
        profilesChanged = true;
      }
      if (profilesChanged) await onRefreshProfiles();
    }

    // Pre-populate foundations & recommended request when moving 7 -> 8
    if (record.currentStep === 7 && clamped === 8 && record.selectedFoundationIds.length === 0) {
      const suggested = [
        ...analysis.strong.map((m) => m.foundation.id),
        ...analysis.possible.slice(0, 2).map((m) => m.foundation.id),
      ];
      updated = {
        ...updated,
        selectedFoundationIds: Array.from(new Set(suggested)),
        mainRequest: analysis.recommendedRequest,
        selectedProofs:
          updated.selectedProofs.length > 0
            ? updated.selectedProofs
            : [
                'Cópia da Notificação recebida (Autuação / Penalidade / Decisão)',
                'Cópia da CNH ou RG/CPF do requerente',
                'Cópia do CRLV-e (documento do veículo)',
              ],
      };
    }

    setRecord(updated);
    await persistCase(updated);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const progressPct = Math.round((record.currentStep / 10) * 100);

  return (
    <div className="space-y-4 pb-6">
      {/* Sticky Wizard Header */}
      <div className="sticky top-0 z-20 -mx-4 px-4 pt-3 pb-3 bg-[#EEF6FF]/95 backdrop-blur-md border-b border-[#D6E4F0]">
        <div className="flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => (record.currentStep === 1 ? onExit() : void goToStep(record.currentStep - 1))}
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#0B2A4A] px-2.5 py-1.5 -ml-2 rounded-xl hover:bg-white"
          >
            <ArrowLeft className="w-4 h-4" />
            {record.currentStep === 1 ? 'Início' : 'Voltar'}
          </button>
          <div className="text-right">
            <p className="text-xs font-bold text-[#1479D1]">
              Etapa {record.currentStep} de 10 • {STEP_TITLES[record.currentStep - 1]}
            </p>
            <p className="text-[11px] text-[#5B7183] inline-flex items-center gap-1">
              <CheckCircle2 className="w-3 h-3 text-[#159947]" />
              {autoSavedLabel}
            </p>
          </div>
        </div>
        <div className="mt-2.5 h-2 rounded-full bg-[#DCEEFF] overflow-hidden">
          <div
            className="h-full bg-[#1479D1] rounded-full transition-all duration-300"
            style={{ width: `${progressPct}%` }}
          />
        </div>
      </div>

      {/* Alert if data was edited after PDF generation */}
      {record.dataEditedAfterDocument && record.currentStep !== 9 && (
        <div className="p-3.5 rounded-2xl bg-amber-50 border border-amber-200 flex items-start justify-between gap-3 text-xs text-amber-950">
          <div className="flex items-start gap-2">
            <AlertTriangle className="w-4 h-4 text-[#D97706] shrink-0 mt-0.5" />
            <span>
              Você alterou dados importantes depois de gerar o PDF anterior. O documento antigo pode estar desatualizado.
            </span>
          </div>
          <button
            type="button"
            onClick={() => void goToStep(9)}
            className="px-3 py-1.5 rounded-xl bg-[#D97706] text-white font-bold shrink-0"
          >
            Nova versão
          </button>
        </div>
      )}

      {/* Active Step Content */}
      {record.currentStep <= 5 ? (
        <WizardSteps1to5
          step={record.currentStep}
          record={record}
          people={people}
          vehicles={vehicles}
          attachments={attachments}
          onChange={handleChange}
          onAddAttachment={handleAddAttachment}
          onDeleteAttachment={handleDeleteAttachment}
        />
      ) : (
        <WizardSteps6to10
          step={record.currentStep}
          record={record}
          analysis={analysis}
          documents={documents}
          attachments={attachments}
          onChange={handleChange}
          onSaveDocument={handleSaveDocument}
          onAddAttachment={handleAddAttachment}
          onDeleteAttachment={handleDeleteAttachment}
          onGoToCases={onGoToCases}
        />
      )}

      {/* Footer Next / Back buttons */}
      {record.currentStep < 10 && (
        <div className="pt-2 flex items-center gap-3">
          {record.currentStep > 1 && (
            <button
              type="button"
              onClick={() => void goToStep(record.currentStep - 1)}
              className="zm-btn-outline flex-1"
            >
              <ArrowLeft className="w-4 h-4" />
              Voltar
            </button>
          )}
          <button
            type="button"
            onClick={() => void goToStep(record.currentStep + 1)}
            className="zm-btn-primary flex-[2]"
          >
            <span>
              {record.currentStep === 3
                ? 'Continuar para dados da multa'
                : record.currentStep === 6
                  ? 'Ver resultado da análise'
                  : record.currentStep === 8
                    ? 'Gerar prévia da defesa'
                    : record.currentStep === 9
                      ? 'Ir para Onde Protocolar'
                      : 'Continuar'}
            </span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      )}
    </div>
  );
};
