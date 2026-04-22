import { ensureBearerAuth, ensureDocsBasicAuth } from "./auth.js";
import { html, json, methodNotAllowed, notFound } from "./http.js";
import { openApiDocument, renderDocsHtml } from "./openapi.js";
import { buildTencentApigwSignature } from "./tencent-apigw-signing.js";
import type { EnvBindings, RequestHandlerOptions } from "./types.js";

const normalizePathname = (pathname: string): string => {
  if (pathname.length > 1 && pathname.endsWith("/")) {
    return pathname.slice(0, -1);
  }

  return pathname;
};

const noStoreHeaders = {
  "Cache-Control": "no-store"
} as const;

const handleSignRequest = (
  request: Request,
  env: EnvBindings,
  options: RequestHandlerOptions
): Response => {
  const unauthorized = ensureBearerAuth(
    request.headers.get("authorization"),
    env.SIGN_API_KEY
  );
  if (unauthorized) {
    return unauthorized;
  }

  if (!env.TENCENT_SECRET_ID || !env.TENCENT_SECRET_KEY) {
    return json(
      {
        code: "CONFIG_ERROR",
        message: "Tencent credentials are not configured"
      },
      {
        status: 500,
        headers: noStoreHeaders
      }
    );
  }

  const result = buildTencentApigwSignature({
    secretId: env.TENCENT_SECRET_ID,
    secretKey: env.TENCENT_SECRET_KEY,
    source: env.TENCENT_SOURCE ?? "market",
    datetime: options.now?.().toUTCString()
  });

  return json(result, {
    status: 200,
    headers: noStoreHeaders
  });
};

const handleDocsRequest = (request: Request, env: EnvBindings): Response => {
  const unauthorized = ensureDocsBasicAuth(
    request.headers.get("authorization"),
    env.DOCS_USERNAME ?? "docs",
    env.DOCS_PASSWORD
  );
  if (unauthorized) {
    return unauthorized;
  }

  return html(renderDocsHtml(env), {
    headers: noStoreHeaders
  });
};

export const handleRequest = (
  request: Request,
  env: EnvBindings,
  options: RequestHandlerOptions = {}
): Response => {
  const url = new URL(request.url);
  const pathname = normalizePathname(url.pathname);

  if (pathname === "/docs") {
    if (request.method !== "GET") {
      return methodNotAllowed(["GET"]);
    }

    return handleDocsRequest(request, env);
  }

  if (pathname === "/openapi.json") {
    if (request.method !== "GET") {
      return methodNotAllowed(["GET"]);
    }

    return json(openApiDocument, {
      status: 200,
      headers: noStoreHeaders
    });
  }

  if (pathname === "/sign/tencent/convert/v1") {
    if (request.method !== "POST") {
      return methodNotAllowed(["POST"]);
    }

    return handleSignRequest(request, env, options);
  }

  return notFound();
};
