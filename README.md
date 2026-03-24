# temp-mail-worker

[![CI](https://github.com/sarices/temp-mail-worker/actions/workflows/ci.yml/badge.svg)](https://github.com/sarices/temp-mail-worker/actions/workflows/ci.yml)
[![MIT License](https://img.shields.io/badge/license-MIT-green.svg)](./LICENSE)
[![Cloudflare Workers](https://img.shields.io/badge/runtime-Cloudflare%20Workers-orange.svg)](https://workers.cloudflare.com/)
[![TypeScript](https://img.shields.io/badge/language-TypeScript-blue.svg)](https://www.typescriptlang.org/)

一个基于 **Cloudflare Workers + Email Routing + D1** 的临时邮件接收服务。

它负责接收入站邮件、解析关键信息、落库到 D1，并通过 HTTP API 提供邮件列表、详情和删除能力。当前实现重点放在**简单、可部署、可验证**，适合作为轻量邮件接收后端的起点。

> 适合用于验证码邮件捕获、通知邮件归档、自动化测试邮件收集等轻量场景。

| 能力 | 当前状态 |
| --- | --- |
| 入站邮件接收 | 已支持 |
| D1 持久化 | 已支持 |
| Bearer Token 鉴权 API | 已支持 |
| 列表 / 详情 / 删除接口 | 已支持 |
| 附件内容存储 | 不支持 |
| 出站邮件 | 不支持 |

## 为什么做这个项目

这个项目不是为了做一个“大而全”的邮件平台，而是为了提供一个**足够轻、足够清晰、足够容易验证**的入站邮件接收基线。

当前设计原则：

- **范围克制**：只做入站接收、存储、查询、详情、删除，不扩展到出站与复杂检索
- **部署简单**：围绕 Cloudflare Workers + D1，减少额外基础设施依赖
- **结果可验证**：优先保证本地联调、预发验证、真实链路测试都能闭环
- **边界明确**：列表只返回摘要，详情才返回完整正文；附件只统计，不保存内容
- **实现可维护**：保持 `worker / modules / types` 的职责分离，避免入口堆积业务逻辑

如果你需要的是一个轻量邮件捕获后端，这个项目适合作为起点；如果你需要的是完整邮件平台能力，那么它当前的目标范围会刻意偏小。

## 项目预览

当前仓库暂未补充正式截图。对外发布前，建议将截图放到 `docs/screenshots/` 后替换下列占位：

```md
![API List](docs/screenshots/api-list.png)
![API Detail](docs/screenshots/api-detail.png)
```

建议优先补充：

- Worker API 调试截图
- Cloudflare Dashboard / Email Routing 配置截图（注意打码）
- 邮件列表 / 详情接口调用结果截图

## 特性

- 入站邮件接收（Email Worker）
- 邮件正文与头信息解析
- D1 持久化存储
- Bearer Token 鉴权 API
- 邮件列表 / 详情 / 删除接口
- 重复 `message_id` 幂等忽略
- 附件仅统计，不保存附件内容
- 真实预发链路已验证

## 适用场景

- 临时邮箱 / 测试邮箱后端
- 验证码 / 通知邮件收集
- 自动化测试中的邮件捕获
- 轻量邮件归档与查询

## 当前范围

首版固定范围：
- 仅处理**入站邮件**
- 仅使用单表 `emails`
- 查询仅支持按 `from` 或 `to` **单一精确匹配**
- 删除语义为**物理删除**
- 列表接口只返回摘要字段
- 正文仅在详情接口返回
- 首版仅保留主收件人

当前不包含：
- 出站邮件
- 附件存储与下载
- 多收件人检索
- 全文搜索 / 模糊搜索
- KV / R2 / Queues / Durable Objects

## 架构概览

```text
Inbound Email
   ↓
Email Worker entry
   ↓
mail-parser / dedup / repository
   ↓
Cloudflare D1
   ↓
HTTP API (list / detail / delete)
```

统一入口位于 `src/index.ts`，同时导出：
- `fetch`：HTTP API 入口
- `email`：入站邮件入口

## 项目结构

```text
src/
  constants/
    errors.ts                # 错误码常量
  modules/
    auth.ts                  # Bearer 鉴权
    dedup.ts                 # message_id 去重决策
    email-repository.ts      # D1 仓储
    mail-parser.ts           # 邮件解析与归一化
    serializers.ts           # API 响应序列化
    validators.ts            # 参数校验
  types/
    api.ts                   # API 响应类型
    email.ts                 # 邮件实体类型
    env.ts                   # Worker 环境绑定类型
  worker/
    email-entry.ts           # 入站邮件入口
    http-entry.ts            # HTTP API 入口
  index.ts                   # Worker 统一入口
migrations/
  0001_init_emails.sql       # D1 初始化 migration
tests/
  email-worker/             # 邮件入口与解析测试
  http-api/                 # HTTP API 测试
  repository/               # 仓储测试
  helpers/                  # 测试辅助工具
wrangler.toml               # Cloudflare Worker 配置
package.json                # 脚本与依赖
README.md                   # 中文说明
README.en.md                # English documentation
```

## 快速开始

### 1. 安装依赖

```bash
npm install
```

### 2. 初始化本地 D1

```bash
npm run d1:migrate:local
```

### 3. 启动本地服务

```bash
npm run dev
```

默认本地地址：

```text
http://localhost:8787
```

## 环境配置

### 本地开发

当前默认绑定：
- D1：`DB`
- Secret：`API_AUTH_SECRET`

本地默认值位于 `wrangler.toml`：

```toml
[vars]
API_AUTH_SECRET = "change-me-in-dev"
```

### 预发 / 生产

- `staging` 已接入真实 D1 与 Cloudflare Secret
- `production` 仍需补真实数据库和 secret

建议使用：

```bash
wrangler secret put API_AUTH_SECRET --env <env>
```

> 不要把正式 secret 明文写入仓库。

## 安全说明

为了更适合公开仓库使用，请遵守以下规则：

- 不要提交任何真实 secret、SMTP 密码、API Token、应用专用密码
- 不要把生产环境凭据写入 `wrangler.toml`、示例命令或测试脚本
- 本仓库已忽略 `.dev.vars*`、`.env*`、本地 SQLite 文件、编辑器目录等常见敏感或本地状态文件
- 正式环境 secret 应通过 `wrangler secret put` 注入
- 如果你曾在本地测试中使用过真实邮箱或 SMTP 凭据，公开仓库前请先轮换密码与 token
- 若仓库历史中曾出现过明文凭据，公开前应重写历史或至少完成凭据失效处理

推荐做法：

```bash
wrangler secret put API_AUTH_SECRET --env staging
wrangler secret put API_AUTH_SECRET --env production
```

如需对外公开，建议额外补充：
- `.env.example`：仅保留占位字段，不放真实值
- Security Policy：说明漏洞反馈渠道
- 最小权限的 Cloudflare API Token 使用说明

## 常用命令

```bash
npm run dev
npm run d1:migrate:local
npm run d1:reset:local
npm run typecheck
npm run lint
npm run format
npm run format:write
npm run test
npm run test:watch
```

## API

所有接口都需要：

```http
Authorization: Bearer <secret>
```

### 查询邮件列表

按发件人查询：

```http
GET /emails?from=alice@example.com
```

按收件人查询：

```http
GET /emails?to=bob@example.com
```

规则：
- `from` 与 `to` 只能二选一
- `limit` 默认 `20`，最大 `100`
- `offset` 默认 `0`

示例：

```bash
curl "http://localhost:8787/emails?from=alice@example.com" \
  -H "Authorization: Bearer change-me-in-dev"
```

返回示例：

```json
{
  "items": [
    {
      "id": "ca5f5039-24b8-4869-8369-b8a1e2698423",
      "message_id": "<message-id@example.com>",
      "from_email": "alice@example.com",
      "to_email": "bob@example.com",
      "subject": "hello",
      "text_preview": "邮件摘要",
      "has_attachments": 0,
      "received_at": "2026-03-24T03:52:13.008Z"
    }
  ],
  "pagination": {
    "limit": 20,
    "offset": 0,
    "count": 1
  }
}
```

### 查询邮件详情

```http
GET /emails/{id}
```

示例：

```bash
curl "http://localhost:8787/emails/<EMAIL_ID>" \
  -H "Authorization: Bearer change-me-in-dev"
```

返回示例：

```json
{
  "id": "ca5f5039-24b8-4869-8369-b8a1e2698423",
  "message_id": "<message-id@example.com>",
  "from_email": "alice@example.com",
  "from_name": "Alice",
  "to_email": "bob@example.com",
  "subject": "hello",
  "text_content": "plain text body",
  "html_content": "<p>html body</p>",
  "has_attachments": 0,
  "attachment_count": 0,
  "received_at": "2026-03-24T03:52:13.008Z",
  "sent_at": "2026-03-24T03:51:55.000Z"
}
```

### 删除邮件

```http
DELETE /emails/{id}
```

示例：

```bash
curl -X DELETE "http://localhost:8787/emails/<EMAIL_ID>" \
  -H "Authorization: Bearer change-me-in-dev"
```

返回示例：

```json
{
  "success": true,
  "id": "ca5f5039-24b8-4869-8369-b8a1e2698423"
}
```

## 错误响应

统一结构：

```json
{
  "error": {
    "code": "INVALID_QUERY",
    "message": "错误说明"
  }
}
```

主要错误码：
- `UNAUTHORIZED`
- `INVALID_AUTH_HEADER`
- `INVALID_QUERY`
- `NOT_FOUND`
- `CONFLICT`
- `INTERNAL_ERROR`

## 测试覆盖

当前已覆盖：
- 鉴权成功 / 失败路径
- `from` / `to` 参数校验
- 列表 / 详情 / 删除接口
- 邮件解析与归一化
- 附件统计
- 仓储读写与删除
- 重复 `message_id` 幂等语义
- 邮件入口到 D1 的集成测试

## 预发验证状态

当前已完成真实预发验证：
- Catch-all 入站邮件成功进入 Worker
- 按 `from` / `to` 查询成功
- 详情接口成功
- 删除接口成功
- 附件统计成功
- 重复 `message_id` 真实投递幂等忽略成功

## 上线前检查

正式上线前建议至少完成：
- 配置 `production` 环境真实 D1
- 注入 `production` 环境 secret
- 执行生产 migration
- 完成生产 smoke test
- 检查 `workers_dev` / 自定义域名 / Preview URL 策略

## 贡献

欢迎提交 issue 和 PR。提交前请先阅读 [CONTRIBUTING.md](./CONTRIBUTING.md) 与 [SECURITY.md](./SECURITY.md)。

## Changelog

版本变更记录见 [CHANGELOG.md](./CHANGELOG.md)。

## License

本项目采用 [MIT License](./LICENSE) 开源许可。
