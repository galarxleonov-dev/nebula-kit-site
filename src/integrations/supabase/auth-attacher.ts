import { createMiddleware } from "@tanstack/react-start";

// No backend auth is connected in this build, so the middleware passes requests through.
export const attachSupabaseAuth = createMiddleware({ type: "function" }).server(({ next }) =>
  next(),
);
