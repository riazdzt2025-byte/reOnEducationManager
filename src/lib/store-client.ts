// Client-safe helpers — mutations go through API routes (server store).
// Kept for import symmetry in client components.

export function mutate(_fn: unknown): void {
  // no-op on client: real mutation happens in /api routes
}
