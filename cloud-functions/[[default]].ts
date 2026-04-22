import { handleRequest } from "../src/app.js";
import type { EnvBindings, EventContext } from "../src/types.js";

export function onRequest(context: EventContext<EnvBindings>) {
  return handleRequest(context.request, context.env);
}
