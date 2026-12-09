/**
 * Código corto de una reserva para que la clienta lo cite al escribir al salón («mi reserva A1B2C3»).
 * Son los 6 primeros caracteres del id (hexadecimal, en mayúsculas): no hace falta guardarlo en la base de datos.
 */
export function bookingRef(id: string): string {
  return id.replace(/-/g, '').slice(0, 6).toUpperCase();
}
