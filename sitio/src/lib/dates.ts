/**
 * Fechas de subastas en hora argentina (UTC-3, sin horario de verano), para que
 * quien carga y quien mira vean la misma hora sin importar desde qué país entran.
 */

/** "2027-02-10T12:00" (campo datetime-local, hora argentina) → ISO en UTC. */
export function argInputToIso(value: string) {
  if (!value) return "";
  const d = new Date(value + ":00-03:00");
  return Number.isNaN(d.getTime()) ? "" : d.toISOString();
}

/** ISO en UTC → "2027-02-10T12:00" para un campo datetime-local en hora argentina. */
export function isoToArgInput(iso: string | null | undefined) {
  if (!iso) return "";
  const t = Date.parse(iso);
  return Number.isNaN(t) ? "" : new Date(t - 3 * 3600e3).toISOString().slice(0, 16);
}
