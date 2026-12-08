# M1 后端切片：门店导购只读 API

## Read

- PRD: `document/a-prd`
- Agent 架构: `document/a-agent-architecture`
- 技术方案: `document/a-tech-plan`

## Goal

用本机 JDK21 启动 Spring Boot，连接 Docker 中的 Postgres 16 + pgvector 和本机 Redis；先提供健康检查、商品、库存三类只读 API，为前端 M1 切换真实数据打基础。

## Scope

- Spring Boot 依赖：Web、Validation、JPA、PostgreSQL、Redis、Flyway
- `application.yml`：本地 dev 连接 Postgres `localhost:5432/babycare`、Redis `localhost:6379`
- Flyway 初始迁移：`product`、`inventory` 两张表 + 种子数据
- API：
  - `GET /api/health`：应用、数据库、Redis 状态
  - `GET /api/products`：按关键词/品类筛选，返回上架商品
  - `GET /api/inventory`：按门店/商品返回库存与 `as_of`
- 测试：Spring Boot 测试中验证健康检查、商品列表、库存列表；不在本切片接 Agent、鉴权、订单写入。

## Constraints

- 日常开发使用本机 JDK21 `F:\ayd\jdk-21`；Docker 只提供 Postgres/Redis。
- 数据库连接失败时 `/api/health` 返回 503，而不是让应用启动失败。
- API 返回 camelCase JSON；金额用 `BigDecimal`，库存时间用 ISO-8601。
- 不提交 `.env`、`node_modules`、`.artideck`。

## Acceptance

- `mvnw test` 在 JDK21 下通过。
- 应用启动后：
  - `GET /api/health` 返回 `status: UP`，`db: UP`，`redis: UP`
  - `GET /api/products?category=奶粉` 返回种子商品
  - `GET /api/inventory?storeId=store-001` 返回 3 条库存及 `asOf`
- `mvnw package` 成功。

## Out of scope

- 真实 Agent/LLM、SSE、鉴权、订单写入、退款、消息队列。
