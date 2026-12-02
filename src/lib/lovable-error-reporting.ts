// Error reporting hook used by the root error boundary. Intentionally a no-op here;
// the visible error page is rendered by __root.tsx regardless.
export function reportLovableError(_error: unknown, _context?: Record<string, unknown>) {}
