/** Solo se aceptan destinos internos ("/algo"), nunca otro sitio. */
export function safeReturnPath(value: string | null, fallback = "/mi-cuenta") {
  return value && value.startsWith("/") && !value.startsWith("//") ? value : fallback;
}
