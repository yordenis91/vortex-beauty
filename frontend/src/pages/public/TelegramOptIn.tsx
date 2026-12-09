import React from 'react';
import { Send, Check } from 'lucide-react';
import type { TelegramOptIn as TelegramInfo } from '../../lib/publicApi';

/**
 * Invita al cliente a recibir sus avisos por el bot de Telegram del salón. El
 * enlace lleva el token secreto de su cita, así que no hay que escribir nada.
 */
const TelegramOptIn: React.FC<{ telegram: TelegramInfo | null | undefined; /** Más corto, para agrupar con otros recordatorios. */ compact?: boolean }> = ({ telegram, compact }) => {
  if (!telegram) return null;

  if (telegram.linked) {
    return (
      <p className="inline-flex items-center gap-2 text-sm text-green-700 dark:text-green-300">
        <Check className="h-4 w-4" /> Recibirás tus avisos por Telegram
      </p>
    );
  }

  if (compact) {
    return (
      <div className="space-y-3 rounded-xl border border-border bg-card p-3 text-left">
        <div className="flex items-center gap-3">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-sky-100 text-sky-700 dark:bg-sky-950 dark:text-sky-300" aria-hidden="true">
            <Send className="h-4 w-4" />
          </span>
          <div className="min-w-0">
            <p className="text-sm font-medium text-foreground">Avisos por Telegram</p>
            <p className="text-xs text-muted-foreground">Te confirmamos y recordamos aquí, sin correo.</p>
          </div>
        </div>
        <a href={telegram.deepLink} target="_blank" rel="noreferrer" className="flex min-h-11 items-center justify-center gap-2 rounded-xl bg-sky-600 px-4 text-sm font-medium text-white hover:bg-sky-700">
          <Send className="h-4 w-4" aria-hidden="true" /> Recibir avisos por Telegram
        </a>
      </div>
    );
  }

  return (
    <div className="rounded-xl border border-border bg-muted p-4 space-y-2 text-left">
      <p className="text-sm font-medium text-foreground">¿Prefieres recibir los avisos por Telegram?</p>
      <p className="text-xs text-muted-foreground">Te confirmamos y te recordamos aquí, sin correo. Abre el bot y pulsa «Iniciar».</p>
      <a
        href={telegram.deepLink}
        target="_blank"
        rel="noreferrer"
        className="inline-flex items-center gap-2 px-4 py-2 rounded-md text-white bg-sky-600 hover:bg-sky-700 text-sm font-medium"
      >
        <Send className="h-4 w-4" /> Recibir avisos por Telegram
      </a>
    </div>
  );
};

export default TelegramOptIn;
