import React from 'react';
import { CalendarPlus } from 'lucide-react';
import { downloadIcs, googleCalendarUrl, type CalendarEvent } from '../lib/calendarLinks';

/** «Añadir a mi calendario»: Google Calendar o archivo para Apple, Outlook y otros. */
const AddToCalendar: React.FC<{ event: CalendarEvent; /** Dos botones lado a lado, sin título propio (lo pone quien lo agrupa). */ compact?: boolean }> = ({ event, compact }) => {
  const button = 'inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-border px-4 text-sm font-medium text-foreground hover:bg-muted';
  if (compact) {
    return (
      <div className="grid grid-cols-1 gap-2 sm:grid-cols-2" role="group" aria-label="Añadir a mi calendario">
        <a href={googleCalendarUrl(event)} target="_blank" rel="noreferrer" className={button}>
          <CalendarPlus className="h-4 w-4 shrink-0" aria-hidden="true" /> Google Calendar
        </a>
        <button type="button" onClick={() => downloadIcs(event)} className={button}>
          <CalendarPlus className="h-4 w-4 shrink-0" aria-hidden="true" /> Apple / Outlook (.ics)
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-2" role="group" aria-label="Añadir a mi calendario">
      <p className="flex items-center justify-center gap-2 text-sm font-medium text-foreground">
        <CalendarPlus className="h-4 w-4" /> Añadir a mi calendario
      </p>
      <div className="flex flex-wrap justify-center gap-2">
        <a href={googleCalendarUrl(event)} target="_blank" rel="noreferrer" className={button}>
          Google Calendar
        </a>
        <button type="button" onClick={() => downloadIcs(event)} className={button}>
          Apple / Outlook (.ics)
        </button>
      </div>
    </div>
  );
};

export default AddToCalendar;
