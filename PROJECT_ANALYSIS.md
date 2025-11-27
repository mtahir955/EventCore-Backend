# EventCore Backend - Project Analysis

## 📋 Project Structure

This is a **NestJS Monorepo** with 4 microservices:

### Services Overview

| Service | Port | Purpose | Database Schema |
|---------|------|---------|----------------|
| **gateway-service** | 8080 | API Gateway - routes requests | N/A |
| **auth-service** | 8081 | Authentication (login, signup, JWT) | `auth` schema |
| **admin-service** | 8082 | Tenant management, Super Admin | `admin` schema |
| **user-service** | 8083 | Users, Roles, Permissions (RBAC) | `user` schema |

### Architecture

- **Multi-tenant**: Each tenant has its own database
- **Master Database**: `eventra_main` (stores tenant metadata)
- **Schemas**: `admin`, `auth`, `user` in each database
- **Shared Library**: `libs/commons` (guards, middleware, config)

---

## 🔧 Required Environment Variables

Create a `.env` file in the root directory with:

```env
# Database Configuration
DB_TYPE=postgres
DB_HOST=localhost
DB_PORT=5432
DB_USERNAME=postgres
DB_PASSWORD=abcd1234
DB_NAME=eventra_main

# Database Schemas
DB_SCHEMA_ADMIN=admin
DB_SCHEMA_AUTH=auth
DB_SCHEMA_USER=user

# JWT Configuration
JWT_SECRET=your-super-secret-jwt-key-change-in-production
JWT_EXPIRES_IN=1h

# Service Ports
GATEWAY_SERVICE_PORT=8080
AUTH_SERVICE_PORT=8081
ADMIN_SERVICE_PORT=8082
USER_SERVICE_PORT=8083

# Super Admin Configuration
SUPER_ADMIN_TENANT_ID=9923a60e-1049-412c-a67c-386157b63ed8
SUPER_ADMIN_EMAIL=superadmin@eventcore.com
SUPER_ADMIN_PASSWORD=SuperAdmin@123

# Default Tenant Database
DEFAULT_TENANT_DB_NAME=eventra_main
```

---

## 🚀 How to Run Services

### Prerequisites
1. **PostgreSQL** running on `localhost:5432`
2. **Database**: `eventra_main` (will be created automatically)
3. **Password**: `abcd1234` for user `postgres`

### Start Services (Development)

**Option 1: Run all services in separate terminals**

```bash
# Terminal 1
npm run start:dev:admin

# Terminal 2
npm run start:dev:auth

# Terminal 3
npm run start:dev:user

# Terminal 4
npm run start:dev:gateway
```

**Option 2: Run services one by one**

Start in this order:
1. **admin-service** (creates database, schemas, default tenant, super admin)
2. **auth-service** (depends on admin-service for tenant info)
3. **user-service** (depends on admin-service for tenant info)
4. **gateway-service** (routes to all services)

---

## 🔍 Common Issues & Solutions

### Issue 1: Database Connection Failed
**Error**: `Failed to initialize database: ...`

**Solutions**:
- ✅ Check PostgreSQL is running: `pg_isready` or check services
- ✅ Verify port 5432 is correct
- ✅ Check password is `abcd1234`
- ✅ Ensure user `postgres` exists

### Issue 2: Service Won't Start
**Error**: `Cannot find module` or `TypeScript errors`

**Solutions**:
- ✅ Run `npm install` to install dependencies
- ✅ Run `npm run build` to compile TypeScript
- ✅ Check `.env` file exists in root directory

### Issue 3: Port Already in Use
**Error**: `EADDRINUSE: address already in use :::8082`

**Solutions**:
- ✅ Stop the service using that port
- ✅ Change port in `.env` file
- ✅ Kill process: `netstat -ano | findstr :8082` then `taskkill /PID <pid> /F`

### Issue 4: TypeScript Compilation Errors
**Error**: Type errors in JWT module or other modules

**Solutions**:
- ✅ These are warnings, service should still run
- ✅ Check if service actually started (look for "✅ Service running" message)
- ✅ TypeScript errors don't prevent runtime execution

### Issue 5: Super Admin Already Exists
**Error**: `duplicate key value violates unique constraint`

**Solutions**:
- ✅ This is handled automatically - service will skip creation if exists
- ✅ Check logs for "Super admin user already exists" message

---

## 📝 Service Dependencies

```
admin-service (must start first)
    ↓
    ├─→ Creates database: eventra_main
    ├─→ Creates schemas: admin, auth, user
    ├─→ Creates default tenant
    └─→ Creates super admin user

auth-service
    ↓
    └─→ Depends on: admin-service (for tenant info)

user-service
    ↓
    └─→ Depends on: admin-service (for tenant info)

gateway-service
    ↓
    └─→ Routes to: auth-service, admin-service, user-service
```

---

## 🧪 Testing the Services

### 1. Check Admin Service
```bash
curl http://localhost:8082/docs
# Should show Swagger UI
```

### 2. Check Auth Service
```bash
curl http://localhost:8081/docs
# Should show Swagger UI
```

### 3. Test Login
```bash
POST http://localhost:8081/auth/login
{
  "email": "superadmin@eventcore.com",
  "password": "SuperAdmin@123"
}
```

### 4. Test Change Password
```bash
PUT http://localhost:8081/auth/change-password
Authorization: Bearer <token>
{
  "currentPassword": "SuperAdmin@123",
  "newPassword": "NewPassword456!",
  "confirmPassword": "NewPassword456!"
}
```

---

## 📚 API Documentation

Each service has Swagger documentation:

- **Admin Service**: http://localhost:8082/docs
- **Auth Service**: http://localhost:8081/docs
- **User Service**: http://localhost:8083/docs
- **Gateway**: http://localhost:8080/docs

---

## 🔐 Change Password Feature

**Endpoint**: `PUT /auth/change-password`

**Features**:
- ✅ Current password verification
- ✅ Password strength validation (8+ chars, uppercase, lowercase, number, special char)
- ✅ Password confirmation matching
- ✅ Prevents reusing current password
- ✅ **Revokes all previous sessions** after password change

**Request**:
```json
{
  "currentPassword": "OldPassword123!",
  "newPassword": "NewPassword456!",
  "confirmPassword": "NewPassword456!"
}
```

---

## 🐛 Debugging Steps

1. **Check if PostgreSQL is running**
   ```bash
   # Windows
   Get-Service postgresql*
   
   # Or check port
   netstat -an | findstr 5432
   ```

2. **Check if .env file exists and has correct values**
   ```bash
   # Windows PowerShell
   Get-Content .env
   ```

3. **Check service logs**
   - Look for "✅ Service running" message
   - Check for database connection errors
   - Verify schemas are created

4. **Verify database exists**
   ```sql
   -- Connect to PostgreSQL
   psql -U postgres
   
   -- List databases
   \l
   
   -- Should see: eventra_main
   ```

5. **Check if ports are available**
   ```bash
   netstat -an | findstr "8080 8081 8082 8083"
   ```

---

## ✅ Success Indicators

When services start successfully, you should see:

```
✅ Admin service running on http://localhost:8082
📚 Swagger UI available at http://localhost:8082/docs
✅ Admin DB connected successfully to "eventra_main"
✅ RBAC tables and default roles/permissions initialized successfully
✅ Default tenant already exists: eventra_main
✅ Super admin user already exists: superadmin@eventcore.com
✅ Application bootstrap completed successfully
```

---

## 📞 Next Steps

If you're still getting errors:
1. Share the **exact error message** from the console
2. Share the **service** that's failing (admin/auth/user/gateway)
3. Verify **PostgreSQL is running** and accessible
4. Check if **.env file** exists and has correct values

