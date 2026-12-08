# Docker / 本地基础设施

## 依赖

- Docker Desktop（本机安装在 `F:\Docker\Docker`）
- Docker Compose v2

## 起 Postgres + Redis

```powershell
cd F:\myproject\babyCare_agent_new
Copy-Item .env.example .env
docker compose up -d postgres redis
docker compose ps
```

默认端口：

- Postgres `5432`，数据库 `babycare`，用户 `babycare`
- Redis `6379`

Postgres 使用 `pgvector/pgvector:pg16`，后续可直接：

```sql
CREATE EXTENSION IF NOT EXISTS vector;
```

## 起后端（可选，M4 后）

```powershell
docker compose --profile api up -d --build api
```

后端镜像使用 `eclipse-temurin:21-jdk` 构建、`21-jre` 运行，不依赖本机 Java 8。

## 注意

- 当前 agent 会话的沙箱无法访问 Docker Desktop 命名管道 / WSL；需要在宿主机手动启动 Docker Desktop，等 `docker info` 正常后再执行。
- `.env` 不要提交；生产环境请替换 `POSTGRES_PASSWORD`。
