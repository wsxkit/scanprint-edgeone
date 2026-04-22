# AGENTS · ScanPrint EdgeOne 签名服务（Tencent EO Pages + Node Functions）

> Source lineage: migrated from `scanprint-backend`  
> Runtime: Tencent EO Pages `cloud-functions`（Node.js）  
> Router: custom request dispatcher（no framework lock-in）  
> Docs: OpenAPI 3.1 JSON + Swagger UI  
> Tests: Vitest（集成测试）

---

## 1. 目标与范围（Scope）

仅提供 ScanPrint 后台使用的签名接口，运行在 **腾讯云 EO Pages** 上，全部业务接口必须通过 Bearer 鉴权：

1) **腾讯云 API 网关签名（x-date + x-source + Authorization）**
- 按既有规则生成 `X-Date`（GMT 格式）、`X-Source`（默认 `market`）、`Authorization`（`hmac-sha1`，签名串 `x-date: <X-Date>\nx-source: <X-Source>`）。
- 服务端持有 `secretId/secretKey`，客户端只能拿到签名结果，禁止泄漏密钥。

2) **接口文档访问**
- 提供 `/openapi.json` 输出 OpenAPI 3.1 文档。
- 提供 `/docs` 输出 Swagger UI，并通过 Basic Auth 保护。

---

## 2. 非目标（Non-Goals）

- 不做 Wi-Fi 扫描枪数据接收、落库、同步。
- 不提供腾讯云 V1/V2/V3 通用签名能力，只保留本项目需要的 API 网关签名。
- 不代理腾讯云业务 API，不做业务请求转发。
- 不重新引入 Cloudflare Worker / Wrangler / Chanfana 依赖。

---

## 3. 结构与路由

- `cloud-functions/[[default]].ts`：EO Pages 函数入口。
- `src/app.ts`：路由分发与请求处理主入口。
- `src/tencent-apigw-signing.ts`：签名纯函数。
- `src/auth.ts`：Bearer / Basic 鉴权。
- `src/openapi.ts`：OpenAPI 文档对象与 Swagger UI 页面。
- `tests/integration/app.test.ts`：Vitest 集成测试。

### 路由

- `POST /sign/tencent/convert/v1`：生成 `X-Date`、`X-Source`、`Authorization`
- `GET /openapi.json`：输出 OpenAPI JSON
- `GET /docs`：Swagger UI，必须通过 Basic Auth

---

## 4. API 设计

### 鉴权（业务接口必需）

- Header：`Authorization: Bearer <SIGN_API_KEY>`
- Env：`SIGN_API_KEY`
- 未通过鉴权时返回：

```json
{
  "code": "UNAUTHORIZED",
  "message": "Invalid token"
}
```

### 文档保护

- `/docs` 使用 HTTP Basic Auth
- `DOCS_USERNAME` 默认 `docs`
- `DOCS_PASSWORD` 必填

### POST `/sign/tencent/convert/v1`

- 请求体：无
- 服务端决定当前 UTC 时间和 `source`
- 成功响应：
  - `authorization: string`
  - `xDate: string`
  - `xSource: string`
- 失败响应：
  - `401`：Bearer Token 无效
  - `500`：服务端配置缺失或签名计算失败

---

## 5. 配置（EO Pages / Env）

- `SIGN_API_KEY`：接口访问 Bearer Token，必需
- `TENCENT_SECRET_ID`：腾讯云 SecretId，必需
- `TENCENT_SECRET_KEY`：腾讯云 SecretKey，必需
- `TENCENT_SOURCE`：X-Source 字段，默认建议 `market`
- `DOCS_USERNAME`：文档 Basic Auth 用户名，默认 `docs`
- `DOCS_PASSWORD`：文档 Basic Auth 密码，必需

---

## 6. 实现要点

- 签名算法必须保持：
  - `sign = base64(hmac_sha1(secretKey, "x-date: <X-Date>\nx-source: <X-Source>"))`
  - `authorization = hmac id="<secretId>", algorithm="hmac-sha1", headers="x-date x-source", signature="<sign>"`
- `X-Date` 默认取当前 UTC，格式必须兼容 `Date.prototype.toUTCString()`
- `X-Source` 默认值是 `market`
- 业务逻辑优先写成纯函数，便于测试
- 禁止把密钥、签名中间串、Authorization 原文打到日志里
- 新增路由时不要引入无必要框架；当前需求很小，继续保持简单
- 如果要改 `/docs`，优先维持现有 `/openapi.json` + Swagger UI 模式，不要无意义重构

---

## 7. 测试策略（Vitest）

至少覆盖以下场景：

1. `POST /sign/tencent/convert/v1` 无 Bearer Token -> `401`
2. `POST /sign/tencent/convert/v1` 在固定时间下返回可预测签名
3. `GET /docs` 无 Basic Auth -> `401`
4. `GET /docs` 鉴权通过后返回 HTML

---

## 8. 交付清单

- [ ] `cloud-functions/[[default]].ts` 维持 EO Pages 可执行入口
- [ ] `src/app.ts` 维持路由分发清晰
- [ ] `src/tencent-apigw-signing.ts` 保持签名逻辑纯净可测
- [ ] `src/auth.ts` 保持鉴权逻辑清晰
- [ ] `tests/` 覆盖关键鉴权与签名行为

---

## 9. 代码规范

- TypeScript 严格模式
- 默认 Node 20 运行时
- 不要引入新的生产依赖，除非任务明确需要
- 不要为了“优雅”把简单逻辑拆成一堆没必要的抽象
- 不要修改接口路径、鉴权格式、返回字段名，除非需求明确要求
- 不要把静态页面和 API 路由混成不可维护的烂结构

---

## 10. 部署约束

- 目标平台是腾讯云 EO Pages，不是 Cloudflare
- 入口目录是仓库根目录下的 `cloud-functions`
- 构建配置以 `edgeone.json` 为准
- 环境变量由 EO Pages 控制台注入，不要改成提交到仓库的本地 secrets 文件

---

## 🎯 沟通协作原则

### 基础交流规范

- **语言要求**：使用英语思考，但始终用中文表达。
- **表达风格**：直接、零废话。代码有问题就明确指出，不要糊弄。
- **技术优先**：批评只针对技术实现，不针对人。
