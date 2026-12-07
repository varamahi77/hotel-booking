export function formatCurrency(amount: number | undefined | null): string {
  if (amount === undefined || amount === null || Number.isNaN(amount)) {
    return '$0.00';
  }
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 2,
  }).format(amount);
}

export function formatDate(dateStr?: string | null): string {
  if (!dateStr) return '—';
  const parsed = new Date(dateStr.includes('T') ? dateStr : `${dateStr}T00:00:00`);
  if (Number.isNaN(parsed.getTime())) return dateStr;
  return parsed.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

export function calculateNights(checkIn: string, checkOut: string): number {
  if (!checkIn || !checkOut) return 0;
  const start = new Date(`${checkIn}T00:00:00`);
  const end = new Date(`${checkOut}T00:00:00`);
  const diff = end.getTime() - start.getTime();
  return diff > 0 ? Math.round(diff / (1000 * 60 * 60 * 24)) : 0;
}

export function getTodayISO(): string {
  return new Date().toISOString().split('T')[0];
}

export function getOffsetDateISO(daysFromToday: number): string {
  const date = new Date();
  date.setDate(date.getDate() + daysFromToday);
  return date.toISOString().split('T')[0];
}

export function extractApiError(error: unknown, fallback = 'An unexpected error occurred.'): string {
  if (typeof error === 'object' && error !== null) {
    const maybeAxios = error as {
      response?: { data?: { message?: string; data?: Record<string, string> } };
      message?: string;
    };
    const apiMessage = maybeAxios.response?.data?.message;
    const fieldErrors = maybeAxios.response?.data?.data;
    if (fieldErrors && typeof fieldErrors === 'object' && !Array.isArray(fieldErrors)) {
      const details = Object.values(fieldErrors).join(' · ');
      if (details) return `${apiMessage ?? 'Validation error'}: ${details}`;
    }
    if (apiMessage) return apiMessage;
    if (maybeAxios.message?.includes('Network Error')) {
      return 'Unable to reach the Spring Boot backend API. Ensure PostgreSQL and the backend server are running.';
    }
    if (maybeAxios.message) return maybeAxios.message;
  }
  return fallback;
}
