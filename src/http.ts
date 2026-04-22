const JSON_HEADERS = {
  "Content-Type": "application/json; charset=UTF-8"
} as const;

export const json = (
  body: unknown,
  init: ResponseInit = {}
): Response => {
  return new Response(JSON.stringify(body), {
    ...init,
    headers: {
      ...JSON_HEADERS,
      ...init.headers
    }
  });
};

export const html = (body: string, init: ResponseInit = {}): Response => {
  return new Response(body, {
    ...init,
    headers: {
      "Content-Type": "text/html; charset=UTF-8",
      ...init.headers
    }
  });
};

export const text = (body: string, init: ResponseInit = {}): Response => {
  return new Response(body, {
    ...init,
    headers: {
      "Content-Type": "text/plain; charset=UTF-8",
      ...init.headers
    }
  });
};

export const notFound = (): Response => {
  return json(
    {
      code: "NOT_FOUND",
      message: "Route not found"
    },
    { status: 404 }
  );
};

export const methodNotAllowed = (methods: string[]): Response => {
  return json(
    {
      code: "METHOD_NOT_ALLOWED",
      message: "Method not allowed"
    },
    {
      status: 405,
      headers: {
        Allow: methods.join(", ")
      }
    }
  );
};
