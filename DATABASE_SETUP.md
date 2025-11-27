# Database Setup Guide

## Configuration Overview

### Local Development (IDE)
- **Host:** `localhost`
- **Port:** `5432`
- **Password:** `abcd1234`
- **Username:** `postgres`

### Docker Deployment
- **Container Name:** `postgres`
- **Internal Port:** `5432`
- **Host Port:** `5433` (to avoid conflict with local PostgreSQL)
- **Password:** `eventcore_secret_password` (Docker only)

---

## Setup Steps

### 1. Create `.env` File

```bash
copy env.example .env
```

### 2. For Local Development (IDE)

Your `.env` file should have:
```env
DB_HOST=localhost
DB_PORT=5432
DB_USERNAME=postgres
DB_PASSWORD=abcd1234
DB_NAME=eventra_main
```

**Make sure your local PostgreSQL is running on port 5432 with password `abcd1234`**

### 3. For Docker Deployment

When running `docker-compose up`, the services automatically use:
- `DB_HOST=postgres` (container name)
- `DB_PORT=5432` (internal container port)
- Password from `POSTGRES_PASSWORD` in docker-compose.yml

The PostgreSQL container is exposed on **host port 5433** to avoid conflicts.

---

## Quick Start

### Option A: Local Development (IDE)

1. **Start local PostgreSQL** (if not running)
   ```bash
   # Make sure PostgreSQL is running on port 5432
   ```

2. **Create .env file**
   ```bash
   copy env.example .env
   ```

3. **Start services from IDE**
   ```bash
   npm run start:dev:admin
   npm run start:dev:auth
   npm run start:dev:user
   npm run start:dev:gateway
   ```

### Option B: Docker Deployment

1. **Start only PostgreSQL** (for local development)
   ```bash
   docker-compose up -d postgres
   ```
   This starts PostgreSQL on `localhost:5433`

2. **Start all services in Docker**
   ```bash
   docker-compose up -d
   ```

---

## Troubleshooting

### Error: "Failed to initialize database"

**Check:**
1. PostgreSQL is running
2. `.env` file exists and has correct values
3. Password matches your PostgreSQL password
4. Port is correct (5432 for local, 5433 for Docker)

### Error: "Connection refused"

**Solutions:**
- Local: Check if PostgreSQL is running on port 5432
- Docker: Check if container is running: `docker ps`
- Verify port: `netstat -an | findstr 5432` (Windows)

### Port Conflict

If you have PostgreSQL running on 5432 and want to use Docker:
- Docker PostgreSQL uses port **5433** on host
- Update `.env` to use `DB_PORT=5433` if connecting to Docker from IDE

---

## Database Connection Summary

| Scenario | DB_HOST | DB_PORT | DB_PASSWORD |
|----------|---------|---------|-------------|
| **Local IDE** | `localhost` | `5432` | `abcd1234` |
| **Docker Services** | `postgres` | `5432` | `eventcore_secret_password` |
| **IDE → Docker DB** | `localhost` | `5433` | `eventcore_secret_password` |

