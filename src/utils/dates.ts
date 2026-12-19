/**
 * Civil date helpers (YYYY-MM-DD) without UTC timezone shift.
 */

export function getTodayCivil(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function parseCivilDate(dateStr?: string): { y: number; m: number; d: number } | null {
  if (!dateStr) return null;
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(dateStr.trim());
  if (!match) return null;
  const y = Number(match[1]);
  const m = Number(match[2]);
  const d = Number(match[3]);
  if (m < 1 || m > 12 || d < 1 || d > 31) return null;
  return { y, m, d };
}

export function formatCivilDateBR(dateStr?: string): string {
  const parsed = parseCivilDate(dateStr);
  if (!parsed) return 'Não informada';
  return `${String(parsed.d).padStart(2, '0')}/${String(parsed.m).padStart(2, '0')}/${parsed.y}`;
}

export function formatCivilDateLongBR(dateStr?: string): string {
  const parsed = parseCivilDate(dateStr);
  if (!parsed) return formatCivilDateLongBR(getTodayCivil());
  const months = [
    'janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho',
    'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro',
  ];
  return `${parsed.d} de ${months[parsed.m - 1]} de ${parsed.y}`;
}

export function diffCivilDays(fromDate: string, toDate: string): number | null {
  const a = parseCivilDate(fromDate);
  const b = parseCivilDate(toDate);
  if (!a || !b) return null;
  // Use UTC noon for both civil dates to eliminate DST/local timezone shifts
  const msA = Date.UTC(a.y, a.m - 1, a.d, 12, 0, 0);
  const msB = Date.UTC(b.y, b.m - 1, b.d, 12, 0, 0);
  return Math.round((msB - msA) / 86400000);
}

export interface DeadlineInfo {
  daysRemaining: number | null;
  label: string;
  urgency: 'expired' | 'urgent' | 'warning' | 'ok' | 'none';
  badgeText: string;
}

export function getDeadlineInfo(deadlineDate?: string): DeadlineInfo {
  if (!deadlineDate || !parseCivilDate(deadlineDate)) {
    return {
      daysRemaining: null,
      label: 'Sem data limite informada',
      urgency: 'none',
      badgeText: 'Sem prazo',
    };
  }
  const today = getTodayCivil();
  const diff = diffCivilDays(today, deadlineDate);
  if (diff === null) {
    return {
      daysRemaining: null,
      label: 'Data inválida',
      urgency: 'none',
      badgeText: 'Conferir data',
    };
  }
  if (diff < 0) {
    const abs = Math.abs(diff);
    return {
      daysRemaining: diff,
      label: abs === 1 ? 'Venceu ontem' : `Vencido há ${abs} dias`,
      urgency: 'expired',
      badgeText: 'Prazo vencido',
    };
  }
  if (diff === 0) {
    return {
      daysRemaining: 0,
      label: 'Vence HOJE',
      urgency: 'urgent',
      badgeText: 'Vence hoje',
    };
  }
  if (diff === 1) {
    return {
      daysRemaining: 1,
      label: 'Vence AMANHÃ',
      urgency: 'urgent',
      badgeText: 'Vence amanhã',
    };
  }
  if (diff <= 5) {
    return {
      daysRemaining: diff,
      label: `Faltam ${diff} dias`,
      urgency: 'urgent',
      badgeText: `${diff} dias`,
    };
  }
  if (diff <= 12) {
    return {
      daysRemaining: diff,
      label: `Faltam ${diff} dias`,
      urgency: 'warning',
      badgeText: `${diff} dias`,
    };
  }
  return {
    daysRemaining: diff,
    label: `Faltam ${diff} dias`,
    urgency: 'ok',
    badgeText: `${diff} dias`,
  };
}
