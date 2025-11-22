# Gateway Routing Guide

## URL Structure for Tenant CRUD Operations

### Recommended Approach (RESTful with Versioning)

**Gateway URL:** `http://localhost:8080/api/v1/tenants`

This routes to: **Admin Service** → `http://localhost:8082/tenants`

### All Tenant CRUD Endpoints

| Operation | Gateway URL | Admin Service URL |
|-----------|-------------|-------------------|
| Create | `POST /api/v1/tenants` | `POST /tenants` |
| Get All | `GET /api/v1/tenants?page=1&limit=10` | `GET /tenants?page=1&limit=10` |
| Get One | `GET /api/v1/tenants/:id` | `GET /tenants/:id` |
| Update | `PUT /api/v1/tenants/:id` | `PUT /tenants/:id` |
| Delete | `DELETE /api/v1/tenants/:id` | `DELETE /tenants/:id` |
| Suspend | `POST /api/v1/tenants/:id/suspend` | `POST /tenants/:id/suspend` |
| Inactivate | `POST /api/v1/tenants/:id/inactivate` | `POST /tenants/:id/inactivate` |
| Activate | `POST /api/v1/tenants/:id/activate` | `POST /tenants/:id/activate` |

### Alternative Pattern (Service-Based Routing)

**Gateway URL:** `http://localhost:8080/admin/tenants`

This also routes to: **Admin Service** → `http://localhost:8082/tenants`

## Service Routing Map

| Gateway Path | Target Service | Service URL |
|--------------|----------------|-------------|
| `/api/v1/tenants` | Admin Service | `http://localhost:8082/tenants` |
| `/api/v1/auth/*` | Auth Service | `http://localhost:8081/*` |
| `/api/v1/users/*` | User Service | `http://localhost:8083/*` |
| `/api/v1/roles/*` | User Service | `http://localhost:8083/roles/*` |
| `/api/v1/permissions/*` | User Service | `http://localhost:8083/permissions/*` |
| `/admin/*` | Admin Service | `http://localhost:8082/*` |
| `/auth/*` | Auth Service | `http://localhost:8081/*` |
| `/users/*` | User Service | `http://localhost:8083/*` |

## Best Practices

1. **Use `/api/v1/` prefix** for versioning and future API versions
2. **Resource-based routing** - `/api/v1/tenants` is cleaner than `/api/v1/admin/tenants`
3. **Consistent naming** - Use plural nouns for resources
4. **Gateway as single entry point** - All client requests go through gateway

