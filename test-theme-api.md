# Testing Theme API

## Prerequisites
1. Start the user-service: `npm run start:dev:user`
2. Start the auth-service: `npm run start:dev:auth`
3. Start the gateway-service: `npm run start:dev:gateway` (if using gateway)

## Test Steps

### 1. Login to get a token
```bash
POST http://localhost:8081/auth/login
Content-Type: application/json
X-Tenant-ID: <your-tenant-id>

{
  "email": "user@example.com",
  "password": "password123"
}
```

Response should include `theme: "light"` (default value)

### 2. Update Current User Theme
```bash
PUT http://localhost:8083/users/me/theme
Content-Type: application/json
Authorization: Bearer <your-token>
X-Tenant-ID: <your-tenant-id>

{
  "theme": "dark"
}
```

Expected Response:
```json
{
  "id": "user-uuid",
  "theme": "dark",
  "message": "Theme updated successfully",
  ...
}
```

### 3. Verify Theme in Login Response
Login again and verify the theme is now "dark":
```bash
POST http://localhost:8081/auth/login
```

Response should include `theme: "dark"`

### 4. Test Invalid Theme Value
```bash
PUT http://localhost:8083/users/me/theme
Content-Type: application/json
Authorization: Bearer <your-token>
X-Tenant-ID: <your-tenant-id>

{
  "theme": "invalid"
}
```

Expected: 400 Bad Request with validation error

## Swagger UI
Access Swagger documentation at:
- User Service: http://localhost:8083/api/docs
- Auth Service: http://localhost:8081/api/docs

The `PUT /users/me/theme` endpoint should be visible in the Swagger UI.

