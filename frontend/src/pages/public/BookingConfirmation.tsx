import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { format } from 'date-fns';
import { es } from 'date-fns/locale/es';
import { CalendarCheck, CalendarDays, Check, Clock, Copy, Mail, Sparkles, TriangleAlert, User, Wallet } from 'lucide-react';
import type { PublicAppointment } from '../../lib/publicApi';
import { bookingRef } from '../../lib/bookingRef';
import { durationText } from '../../lib/agenda';
import AddToCalendar from '../../components/AddToCalendar';
import TelegramOptIn from './TelegramOptIn';
import { money } from './format';

const cap = (value: string) => value.charAt(0).toUpperCase() + value.slice(1);
const COPIED_MS = 2500;

interface Props {
  booked: PublicAppointment;
  salonName: string;
  /** Correo que dio la clienta, si lo dio. */
  email?: string;
  /** Vocabulario del salón: «cita», «turno»… */
  appointmentWord: string;
}

function Row({ icon: Icon, children }: { icon: React.ElementType; children: React.ReactNode }) {
  return (
    <li className="flex items-start gap-3">
      <Icon className="mt-0.5 h-5 w-5 shrink-0 text-muted-foreground" aria-hidden="true" />
      <span className="min-w-0 text-foreground">{children}</span>
    </li>
  );
}

/** Pantalla de «reserva hecha»: resumen, cómo gestionarla sin cuenta, y calendario y avisos. */
const BookingConfirmation: React.FC<Props> = ({ booked, salonName, email, appointmentWord }) => {
  const [copied, setCopied] = useState(false);
  const [manualLink, setManualLink] = useState(false);
  const timer = useRef<number | undefined>(undefined);
  useEffect(() => () => window.clearTimeout(timer.current), []);

  const link = booked.manageUrl ? `${window.location.origin}${booked.manageUrl}` : '';
  const minutes = Math.round((new Date(booked.endsAt).getTime() - new Date(booked.startsAt).getTime()) / 60000);
  const day = cap(format(new Date(`${booked.date.split('T')[0]}T00:00:00`), "EEEE d 'de' MMMM", { locale: es }));

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(link);
      setManualLink(false);
      setCopied(true);
      window.clearTimeout(timer.current);
      timer.current = window.setTimeout(() => setCopied(false), COPIED_MS);
    } catch {
      // Sin permiso para el portapapeles (o navegador antiguo): se muestra el enlace para copiarlo a mano.
      setManualLink(true);
    }
  };

  return (
    <section className="space-y-5">
      <div className="space-y-2 rounded-2xl border border-border bg-card p-6 text-center">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-green-100 text-green-700 dark:bg-green-900/40 dark:text-green-300">
          <Check className="h-7 w-7" aria-hidden="true" />
        </div>
        <h2 className="text-xl font-bold text-foreground">¡Listo! Ya tienes tu {appointmentWord}</h2>
        <p className="text-sm text-muted-foreground">
          Referencia <span className="ml-1 rounded-md bg-muted px-2 py-0.5 font-mono text-sm font-semibold tracking-widest text-foreground select-all">{bookingRef(booked.id)}</span>
        </p>
        {email && (
          <p className="text-sm text-muted-foreground">
            <Mail className="mr-1.5 inline h-4 w-4 align-[-3px]" aria-hidden="true" />
            Te enviamos la confirmación a {email}
          </p>
        )}
      </div>

      <div className="rounded-2xl border border-border bg-card p-5">
        <h3 className="sr-only">Resumen de tu {appointmentWord}</h3>
        <ul className="space-y-3 text-[15px]">
          <Row icon={Sparkles}><span className="font-semibold">{booked.serviceName}</span></Row>
          <Row icon={CalendarDays}>{day}</Row>
          <Row icon={Clock}>
            {booked.startTime}–{booked.endTime}
            {minutes > 0 && <span className="text-muted-foreground"> · {durationText(minutes)}</span>}
          </Row>
          {booked.professionalName && <Row icon={User}>Con {booked.professionalName}</Row>}
          <Row icon={Wallet}><span className="text-lg font-bold">{money(booked.priceAmount, booked.currency)}</span></Row>
        </ul>
      </div>

      {booked.manageUrl && (
        <div className="space-y-3">
          <p role="note" className="flex items-start gap-2 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900 dark:border-amber-900/60 dark:bg-amber-950/40 dark:text-amber-100">
            <TriangleAlert className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
            <span>Guarda este enlace: sin cuenta, es la única forma de cambiar o cancelar tu {appointmentWord}.</span>
          </p>
          <Link
            to={booked.manageUrl}
            className="flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 font-semibold text-white shadow-sm transition hover:bg-blue-700 active:scale-[0.99] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2"
          >
            <CalendarCheck className="h-5 w-5" aria-hidden="true" /> Cambiar o cancelar mi {appointmentWord}
          </Link>
          <button
            type="button"
            onClick={() => void copy()}
            className={`flex min-h-12 w-full items-center justify-center gap-2 rounded-xl border px-4 text-sm font-medium transition-colors ${copied ? 'border-green-300 bg-green-50 text-green-800 dark:border-green-800 dark:bg-green-950/40 dark:text-green-200' : 'border-border bg-card text-foreground hover:bg-muted'}`}
          >
            {copied ? <Check className="h-4 w-4" aria-hidden="true" /> : <Copy className="h-4 w-4" aria-hidden="true" />}
            {copied ? '¡Enlace copiado!' : `Copiar enlace de mi ${appointmentWord}`}
          </button>
          <span role="status" aria-live="polite" className="sr-only">{copied ? 'Enlace copiado' : ''}</span>
          {manualLink && (
            <div className="space-y-1">
              <label htmlFor="manage-link" className="block text-xs text-muted-foreground">No pudimos copiarlo solo. Mantén pulsado el enlace para copiarlo:</label>
              <input id="manage-link" readOnly value={link} onFocus={(e) => e.currentTarget.select()} className="w-full rounded-lg border border-border bg-muted px-3 py-2 text-sm text-foreground" />
            </div>
          )}
        </div>
      )}

      <div className="space-y-3 rounded-2xl border border-border bg-muted/50 p-4">
        <h3 className="text-sm font-semibold text-foreground">Recibe tus recordatorios</h3>
        <AddToCalendar
          compact
          event={{ title: `${booked.serviceName} en ${salonName}`, startsAt: booked.startsAt, endsAt: booked.endsAt, location: salonName, details: booked.professionalName ? `Con ${booked.professionalName}` : undefined, uid: booked.id }}
        />
        <TelegramOptIn telegram={booked.telegram} compact />
      </div>
    </section>
  );
};

export default BookingConfirmation;
