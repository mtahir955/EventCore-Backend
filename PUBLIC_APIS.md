# Public APIs - EventCore Backend

## 📋 Overview

This document lists all **public APIs** (endpoints that don't require authentication) in the EventCore Backend system.

**Note**: Even though these endpoints are public, they still require the `X-Tenant-ID` header (which defaults to Super Admin Tenant ID if not provided).

---

## 🔐 Auth Service (Port 8081)

### Base URL: `http://localhost:8081/auth`

| Method | Endpoint | Description | Payload |
|--------|----------|-------------|---------|
| `POST` | `/auth/login` | User login | `{ email, password }` |
| `POST` | `/auth/signup` | Signup new BUYER user | `{ email, password, firstName, lastName, ... }` |
| `POST` | `/auth/oauth-signup` | Signup via OAuth (Google/Apple) | `{ provider, oauthId, email, ... }` |

**Protected Endpoints** (require authentication):
- `PUT /auth/change-password` - Requires JWT token
- `POST /auth/logout` - Requires JWT token
- `POST /auth/logout-all` - Requires JWT token

---

## 👥 User Service (Port 8083)

### Base URL: `http://localhost:8083/users`

| Method | Endpoint | Description | Payload |
|--------|----------|-------------|---------|
| `GET` | `/users/email/:email` | Get user by email (used by auth-service) | Path parameter: `email` |
| `POST` | `/users/signup` | Signup new BUYER user (alternative to auth signup) | `{ email, password, firstName, lastName, ... }` |
| `POST` | `/users/oauth-signup` | Signup via OAuth (alternative to auth oauth-signup) | `{ provider, oauthId, email, ... }` |

**Protected Endpoints** (require authentication + permissions):
- All other `/users/*` endpoints require JWT token and specific permissions
- `/users` - Requires `VIEW_USERS` permission
- `/users/:id` - Requires `VIEW_USERS` permission
- `/users` (POST) - Requires `MANAGE_USERS` permission
- `/users/staff` (POST) - Requires `MANAGE_USERS` permission
- `/users/:id` (PUT/DELETE) - Requires `MANAGE_USERS` permission
- Role/Permission linking - Requires `MANAGE_USERS` permission

---

## 🔧 Admin Service (Port 8082)

### Base URL: `http://localhost:8082/tenants`

**All endpoints are PROTECTED** - Require:
- JWT token (authentication)
- `SUPER_ADMIN` role or `ALL` permission

| Method | Endpoint | Access Level |
|--------|----------|--------------|
| `POST` | `/tenants` | Super Admin only |
| `GET` | `/tenants` | Super Admin only |
| `GET` | `/tenants/:id` | Super Admin only |
| `PUT` | `/tenants/:id` | Super Admin only |
| `DELETE` | `/tenants/:id` | Super Admin only |
| `POST` | `/tenants/:id/suspend` | Super Admin only |
| `POST` | `/tenants/:id/inactivate` | Super Admin only |
| `POST` | `/tenants/:id/activate` | Super Admin only |

---

## 📚 Gateway Service (Port 8080)

### Base URL: `http://localhost:8080`

| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/docs` | Documentation index page (HTML) |
| `GET` | `/docs/admin` | Admin Service Swagger UI (proxied) |
| `GET` | `/docs/auth` | Auth Service Swagger UI (proxied) |
| `GET` | `/docs/users` | User Service Swagger UI (proxied) |
| `GET` | `/docs/all` | Unified Swagger UI (all services) |
| `GET` | `/docs/all-json` | Aggregated Swagger JSON |

**Note**: Gateway routes all other requests to appropriate services based on path prefixes.

---

## 📊 Summary Table

| Service | Public Endpoints | Protected Endpoints |
|---------|-----------------|---------------------|
| **Auth Service** | 3 (login, signup, oauth-signup) | 3 (change-password, logout, logout-all) |
| **User Service** | 3 (email lookup, signup, oauth-signup) | ~15+ (all CRUD operations) |
| **Admin Service** | 0 | 8 (all tenant operations) |
| **Gateway Service** | 5 (docs routes) | All proxied routes |

---

## 🔒 Security Notes

### Public Endpoints Still Require:
1. **X-Tenant-ID Header** (optional, defaults to Super Admin Tenant ID)
2. **Valid Request Format** (proper JSON, validation rules)
3. **Rate Limiting** (should be implemented in production)

### Why These Are Public:
- **Login/Signup**: Users need to authenticate before getting tokens
- **Email Lookup**: Used internally by auth-service for login validation
- **Docs Routes**: Documentation should be accessible

### Production Recommendations:
1. **Add Rate Limiting** to public endpoints
2. **Add CAPTCHA** to signup endpoints
3. **Add IP Whitelisting** for admin endpoints
4. **Monitor** for brute force attacks on login
5. **Add Request Validation** and sanitization

---

## 🧪 Testing Public APIs

### Test Login (Public)
```bash
curl -X POST "http://localhost:8081/auth/login" \
  -H "Content-Type: application/json" \
  -H "X-Tenant-ID: 9923a60e-1049-412c-a67c-386157b63ed8" \
  -d '{
    "email": "superadmin@eventcore.com",
    "password": "SuperAdmin@123"
  }'
```

### Test Signup (Public)
```bash
curl -X POST "http://localhost:8081/auth/signup" \
  -H "Content-Type: application/json" \
  -H "X-Tenant-ID: 9923a60e-1049-412c-a67c-386157b63ed8" \
  -d '{
    "email": "buyer@example.com",
    "password": "BuyerPassword123!",
    "firstName": "John",
    "lastName": "Doe",
    "userName": "johndoe",
    "mobileNumber": "1234567890"
  }'
```

### Test Get User by Email (Public)
```bash
curl -X GET "http://localhost:8083/users/email/buyer@example.com" \
  -H "X-Tenant-ID: 9923a60e-1049-412c-a67c-386157b63ed8"
```

---

## 📝 Complete List

### ✅ Public APIs (No Authentication Required)

1. **POST** `/auth/login` - User login
2. **POST** `/auth/signup` - User signup (email/password)
3. **POST** `/auth/oauth-signup` - User signup (OAuth)
4. **GET** `/users/email/:email` - Get user by email
5. **POST** `/users/signup` - User signup (alternative)
6. **POST** `/users/oauth-signup` - OAuth signup (alternative)
7. **GET** `/docs` - Documentation index
8. **GET** `/docs/admin` - Admin Service docs
9. **GET** `/docs/auth` - Auth Service docs
10. **GET** `/docs/users` - User Service docs
11. **GET** `/docs/all` - Unified docs
12. **GET** `/docs/all-json` - Unified docs JSON

**Total: 12 Public Endpoints**

---

## 🔐 Protected APIs Summary

All other endpoints require:
- **JWT Token** in `Authorization: Bearer <token>` header
- **X-Tenant-ID** header (optional, has default)
- **Specific Permissions** (for user-service endpoints)

**Examples of Protected Endpoints:**
- `PUT /auth/change-password` - Requires JWT
- `GET /users` - Requires JWT + `VIEW_USERS` permission
- `POST /tenants` - Requires JWT + `SUPER_ADMIN` role
- All role/permission management endpoints

