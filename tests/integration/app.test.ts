import { describe, expect, it } from "vitest";
import { handleRequest } from "../../src/app.js";
import type { EnvBindings } from "../../src/types.js";

const env: EnvBindings = {
  SIGN_API_KEY: "test-sign-key",
  TENCENT_SECRET_ID: "test-secret-id",
  TENCENT_SECRET_KEY: "test-secret-key",
  TENCENT_SOURCE: "market",
  DOCS_USERNAME: "docs",
  DOCS_PASSWORD: "docs-pass"
};

describe("EO Pages request handler", () => {
  it("returns 401 when bearer token is missing", async () => {
    const response = handleRequest(
      new Request("https://example.com/sign/tencent/convert/v1", {
        method: "POST"
      }),
      env
    );

    expect(response.status).toBe(401);
    expect(await response.json()).toEqual({
      code: "UNAUTHORIZED",
      message: "Invalid token"
    });
  });

  it("returns deterministic signature payload", async () => {
    const response = handleRequest(
      new Request("https://example.com/sign/tencent/convert/v1", {
        method: "POST",
        headers: {
          Authorization: "Bearer test-sign-key"
        }
      }),
      env,
      {
        now: () => new Date("Tue, 12 Nov 2024 12:34:56 GMT")
      }
    );

    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({
      authorization:
        'hmac id="test-secret-id", algorithm="hmac-sha1", headers="x-date x-source", signature="HvlCJYzoP45uKAbEkwrEUKYigM4="',
      xDate: "Tue, 12 Nov 2024 12:34:56 GMT",
      xSource: "market"
    });
  });

  it("protects /docs with basic auth", async () => {
    const response = handleRequest(
      new Request("https://example.com/docs"),
      env
    );

    expect(response.status).toBe(401);
    expect(response.headers.get("WWW-Authenticate")).toBe('Basic realm="Docs"');
  });

  it("serves swagger html after docs auth passes", async () => {
    const authorization = `Basic ${Buffer.from("docs:docs-pass").toString("base64")}`;
    const response = handleRequest(
      new Request("https://example.com/docs", {
        headers: {
          Authorization: authorization
        }
      }),
      env
    );

    expect(response.status).toBe(200);
    expect(response.headers.get("Content-Type")).toContain("text/html");
    expect(await response.text()).toContain('url: "/openapi.json"');
  });
});
