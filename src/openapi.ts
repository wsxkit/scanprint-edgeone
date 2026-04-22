import type { EnvBindings } from "./types.js";

export const openApiDocument = {
  openapi: "3.1.0",
  info: {
    title: "ScanPrint Sign API",
    version: "1.0.0",
    description:
      "Generate Tencent API Gateway headers (X-Date, X-Source, Authorization)."
  },
  servers: [
    {
      url: "/"
    }
  ],
  components: {
    securitySchemes: {
      BearerAuth: {
        type: "http",
        scheme: "bearer",
        bearerFormat: "API Key"
      }
    }
  },
  paths: {
    "/sign/tencent/convert/v1": {
      post: {
        tags: ["Tencent Sign"],
        summary: "Generate Tencent API Gateway headers",
        operationId: "tencent-apigw-sign",
        security: [{ BearerAuth: [] }],
        responses: {
          "200": {
            description: "Generated signature",
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  required: ["authorization", "xDate", "xSource"],
                  properties: {
                    authorization: { type: "string" },
                    xDate: { type: "string" },
                    xSource: { type: "string" }
                  }
                }
              }
            }
          },
          "401": {
            description: "Invalid token"
          },
          "500": {
            description: "Server configuration error"
          }
        }
      }
    }
  }
} as const;

export const renderDocsHtml = (env: EnvBindings): string => {
  const username = env.DOCS_USERNAME ?? "docs";

  return `<!doctype html>
<html lang="zh-CN">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>ScanPrint Sign API Docs</title>
    <link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/swagger-ui-dist@5/swagger-ui.css" />
    <style>
      body {
        margin: 0;
        background: #f5f8fc;
      }

      .topbar {
        display: none;
      }

      .swagger-ui .information-container {
        padding-bottom: 0;
      }

      .docs-note {
        font-family: "PingFang SC", "Helvetica Neue", sans-serif;
        padding: 16px 24px 0;
        color: #29405e;
      }
    </style>
  </head>
  <body>
    <div class="docs-note">
      <p><strong>文档账号：</strong>${username}</p>
      <p><strong>接口鉴权：</strong>调用接口时仍需传入 Bearer Token。</p>
    </div>
    <div id="swagger-ui"></div>
    <script src="https://cdn.jsdelivr.net/npm/swagger-ui-dist@5/swagger-ui-bundle.js"></script>
    <script>
      window.ui = SwaggerUIBundle({
        url: "/openapi.json",
        dom_id: "#swagger-ui",
        deepLinking: true,
        docExpansion: "list",
        defaultModelsExpandDepth: 1,
        persistAuthorization: false
      });
    </script>
  </body>
</html>`;
};
