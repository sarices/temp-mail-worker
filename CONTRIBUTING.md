# Contributing

感谢你关注 `temp-mail-worker`。

本项目当前聚焦于 **Cloudflare Workers + Email Routing + D1** 的轻量入站邮件接收能力。为保证范围稳定、实现简单且便于验证，提交前请先阅读以下规则。

## Before You Start

请先阅读：

- `README.md` / `README.en.md`
- `SECURITY.md`
- `.agentdocs/index.md`（仅 AI 代理使用）
- `.agentdocs/prd/cloudflare-mail-worker.md`（仅 AI 代理使用）
- `.agentdocs/backend/architecture.md`（仅 AI 代理使用）

如果你的修改会影响接口、数据模型、鉴权、数据库 schema 或运行时边界，请先确认它仍然符合当前 V1 范围。

## Scope Expectations

当前欢迎的贡献方向：

- Bug 修复
- 文档改进
- 测试补充与稳定性增强
- 在既有 V1 范围内的小幅可维护性改进

当前不建议直接提交的大范围变更：

- 出站邮件能力
- 附件存储 / 下载
- 全文搜索 / 模糊搜索
- 多收件人检索
- KV / R2 / Queues / Durable Objects 重构
- 未经讨论的大规模架构改造

如需推进超出当前范围的功能，请先发起 issue 或讨论，避免实现方向偏离。

## Development Setup

```bash
npm install
npm run d1:migrate:local
npm run dev
```

默认本地地址：

```text
http://localhost:8787
```

## Validation Requirements

提交前至少执行：

```bash
npm run format
npm run lint
npm run typecheck
npm run test
```

如果改动涉及邮件接收、D1、HTTP API、鉴权或去重逻辑，请确保相关测试一并更新。

## Code Guidelines

请保持以下原则：

- 只修改完成当前目标所必需的内容
- 保持实现简单直接，避免过度设计
- 入口层只做协议适配，不把鉴权、SQL、解析或响应拼装重新堆回入口文件
- 复用现有模块边界：`worker / modules / types / constants`
- 列表接口只返回摘要字段，完整正文只在详情接口返回
- 附件只统计，不保存附件内容

## Database Changes

如果需要修改 D1 结构：

- 不要直接假设线上结构可手改
- 必须通过 `migrations/` 新增 migration
- 保持本地 / staging / production 使用同一套 migration 目录

## Security

- 不要提交任何真实 secret、SMTP 密码、API Token 或 app password
- 不要把正式凭据写进 `wrangler.toml`、测试脚本或示例命令
- 运行时 secret 应通过 `wrangler secret put` 注入
- 如发现安全问题，请按 `SECURITY.md` 中的流程私下披露，不要先公开提交 issue

## Pull Requests

建议在 PR 描述中至少说明：

- 改动目的
- 影响范围
- 是否涉及 API / schema / 配置变更
- 本地验证方式
- 是否补充或更新测试

如果改动会影响 README、API 示例或安全说明，请同步更新对应文档。

## Commit Style

本仓库当前未强制要求特定 commit convention，但建议使用清晰、简短、可检索的英文标题。

## License

提交代码即表示你同意该贡献在仓库当前许可下发布。当前项目使用 MIT License。
