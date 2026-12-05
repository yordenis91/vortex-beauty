import axios from 'axios';

// Cliente HTTP para las páginas públicas (reserva sin cuenta): no envía token ni
// reacciona a 401, porque no hay sesión.
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'https://deploy-vortex-backend.wgteoi.easypanel.host/api';

// Sin límite de espera, en una conexión muy lenta la página se queda cargando para siempre: pasado este tiempo
// la petición falla y la clienta puede reintentar. Lo que escribe datos espera más, para no cortar uno que ya está en camino.
export const READ_TIMEOUT_MS = 25_000;
export const WRITE_TIMEOUT_MS = 45_000;

export const publicApi = axios.create({
  baseURL: `${API_BASE_URL}/public/booking`,
  headers: { 'Content-Type': 'application/json' },
  timeout: READ_TIMEOUT_MS,
});
publicApi.interceptors.request.use((config) => {
  if (config.method && config.method !== 'get' && config.timeout === READ_TIMEOUT_MS) config.timeout = WRITE_TIMEOUT_MS;
  return config;
});

export const CONNECTION_MESSAGE = 'No hay conexión o es muy lenta. Revisa tu internet e inténtalo de nuevo.';

export function apiErrorMessage(error: unknown, fallback = 'Algo salió mal. Inténtalo de nuevo.'): string {
  if (axios.isAxiosError(error) && !error.response) return CONNECTION_MESSAGE;
  const data = (error as { response?: { data?: { error?: string; details?: Array<{ message?: string }> } } })?.response?.data;
  return data?.details?.[0]?.message || data?.error || fallback;
}

export interface PublicCatalog {
  name: string;
  slug: string;
  timezone: string;
  currency: string;
  bookingEnabled: boolean;
  labels: Record<string, string>;
  logoUrl: string | null;
  brandColor: string | null;
  minNoticeHours: number;
  maxAdvanceDays: number;
  cancelWindowHrs: number;
  captchaSiteKey: string | null;
  services: Array<{
    id: string;
    name: string;
    description?: string | null;
    price: number | string;
    currency: string;
    durationMinutes: number;
    category?: { id: string; name: string } | null;
  }>;
  professionals: Array<{ id: string; name: string; color?: string | null; serviceIds: string[] }>;
}

export interface PublicSlot {
  startTime: string;
  professionalIds?: string[];
  /** Hueco que existe solo por un cupo extra de esa fecha. */
  extra?: boolean;
}

/** Enlace al bot del salón para recibir avisos; null si el salón no tiene bot. */
export interface TelegramOptIn {
  botUsername: string;
  linked: boolean;
  deepLink: string;
}

export interface PublicAppointment {
  id: string;
  status: 'PENDING' | 'SCHEDULED' | 'COMPLETED' | 'CANCELLED' | 'NO_SHOW';
  serviceName: string;
  professionalName: string | null;
  date: string;
  startTime: string;
  endTime: string;
  startsAt: string;
  endsAt: string;
  priceAmount: number | string;
  currency: string;
  manageUrl: string | null;
  telegram?: TelegramOptIn | null;
}

export interface ManageView {
  salonName: string;
  logoUrl: string | null;
  brandColor: string | null;
  appointment: PublicAppointment & { serviceId: string; professionalId: string | null };
  telegram: TelegramOptIn | null;
  cancelWindowHrs: number;
  canCancel: boolean;
  canReschedule: boolean;
}

declare global {
  interface Window {
    /** Catálogo pedido por index.html antes de que cargara el JS (solo en /<slug>/reservar). */
    __catalog?: { slug: string; promise: Promise<PublicCatalog> };
  }
}

/** Devuelve (una sola vez) el catálogo adelantado si es del salón pedido; `null` si no hay o falló. */
export async function takePrefetchedCatalog(slug: string): Promise<PublicCatalog | null> {
  const early = window.__catalog;
  window.__catalog = undefined;
  if (!early || early.slug !== slug) return null;
  return early.promise.catch(() => null);
}
