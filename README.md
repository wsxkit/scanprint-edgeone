# ScanPrint EdgeOne 签名服务

这是从 `scanprint-backend` 迁移出来的腾讯云 EO Pages 版本，运行时不再依赖 Cloudflare Workers，而是使用 EO Pages 官方支持的 `cloud-functions` Node Functions。

## API

- `POST /sign/tencent/convert/v1`
  - 鉴权：`Authorization: Bearer <SIGN_API_KEY>`
  - 请求体：无
  - 响应：`{ authorization, xDate, xSource }`
- `GET /docs`
  - 鉴权：HTTP Basic Auth
  - 默认用户名：`docs`，可用 `DOCS_USERNAME` 覆盖
- `GET /openapi.json`
  - OpenAPI 3.1 文档 JSON

## 环境变量

- `SIGN_API_KEY`：API Bearer Token，必填
- `TENCENT_SECRET_ID`：腾讯云 SecretId，必填
- `TENCENT_SECRET_KEY`：腾讯云 SecretKey，必填
- `TENCENT_SOURCE`：`X-Source` 值，默认 `market`
- `DOCS_USERNAME`：文档 Basic Auth 用户名，默认 `docs`
- `DOCS_PASSWORD`：文档 Basic Auth 密码，必填

## 本地开发

1. 安装依赖：`npm install`
2. 类型检查：`npm run typecheck`
3. 测试：`npm test`
4. 如需使用 EO 本地预览，可安装 EdgeOne CLI 后执行：`edgeone pages dev`

## 部署到 EO Pages

1. 在腾讯云 EO Pages 中连接 `scanprint-edgeone` 仓库。
2. 保持根目录部署，平台会读取项目根目录下的 `cloud-functions`。
3. `edgeone.json` 已指定：
   - `installCommand`: `npm install`
   - `buildCommand`: `npm run build`
   - `nodeVersion`: `20.18.0`
4. 在项目环境变量中配置上面的 6 个变量。
5. 部署完成后访问：
   - `/sign/tencent/convert/v1`
   - `/docs`
   - `/openapi.json`

## 目录结构

- `cloud-functions/[[default]].ts`：EO Pages 函数入口
- `src/app.ts`：路由分发
- `src/tencent-apigw-signing.ts`：腾讯 API 网关签名逻辑
- `src/auth.ts`：Bearer / Basic 鉴权
- `src/openapi.ts`：OpenAPI 文档和 Swagger UI 页面
- `tests/integration/app.test.ts`：集成测试
