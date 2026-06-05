# Prompt 01 — Authentication Module

## Pre-condition

Prompt 00 is complete. `GET /api/v1/health` returns 200.

---

## Objective

Implement register + login for two roles (`candidate` and `employer`).
Return a signed JWT on success. Protect all future mutating endpoints with
an `authenticate` middleware that attaches the decoded user to `req.user`.

---

## Files to Create

### `server/src/models/User.ts`

Mongoose schema + TypeScript interface:

```typescript
export interface IUser {
  _id: string;
  email: string;
  passwordHash: string;
  role: 'candidate' | 'employer';
  createdAt: Date;
  updatedAt: Date;
}
```

Schema requirements:
- `email`: String, required, unique, lowercase, trim
- `passwordHash`: String, required, select: false (never returned in queries by default)
- `role`: String, enum `['candidate', 'employer']`, required
- Timestamps: true

Add an instance method `comparePassword(plain: string): Promise<boolean>` using bcrypt.
Do NOT store the plain password anywhere.

### `server/src/validators/auth.validator.ts`

Zod schemas:
```typescript
export const RegisterSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8).max(72), // bcrypt max is 72 chars
  role: z.enum(['candidate', 'employer']),
});

export const LoginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
});
```

### `server/src/middleware/validate.ts`

Generic Zod validation middleware:
```typescript
export const validate = (schema: ZodSchema) =>
  (req: Request, res: Response, next: NextFunction) => {
    const result = schema.safeParse(req.body);
    if (!result.success) {
      return res.status(422).json({
        success: false,
        error: 'Validation error',
        details: result.error.flatten().fieldErrors,
      });
    }
    req.body = result.data; // replace with parsed + typed data
    next();
  };
```

### `server/src/middleware/authenticate.ts`

JWT middleware:
- Reads `Authorization: Bearer <token>` header
- Verifies with `JWT_SECRET`
- Attaches `{ userId, role }` to `req.user`
- Returns `401` if missing or invalid
- Returns `401` if token is expired

Extend Express `Request` type in `server/src/types/express.d.ts`:
```typescript
declare global {
  namespace Express {
    interface Request {
      user?: { userId: string; role: 'candidate' | 'employer' };
    }
  }
}
```

### `server/src/services/auth.service.ts`

Two functions:
- `register(email, password, role)`: check email uniqueness → hash password (bcrypt, 12 rounds) → save user → return JWT
- `login(email, password)`: find user → compare password → return JWT

JWT payload: `{ userId: user._id.toString(), role: user.role }`
JWT options: `{ expiresIn: process.env.JWT_EXPIRES_IN }`

### `server/src/controllers/auth.controller.ts`

- `registerController`: calls `auth.service.register`, returns `201 { success: true, data: { token, role } }`
- `loginController`: calls `auth.service.login`, returns `200 { success: true, data: { token, role } }`
- Both catch errors: duplicate email → `409`, invalid credentials → `401`

### `server/src/routes/auth.routes.ts`

```
POST /api/v1/auth/register   → validate(RegisterSchema) → registerController
POST /api/v1/auth/login      → validate(LoginSchema)    → loginController
GET  /api/v1/auth/me         → authenticate             → return req.user
```

Mount in `server/src/index.ts`.

---

## Tests to Write

### `server/src/services/auth.service.test.ts`

Use an in-memory MongoDB (use `mongodb-memory-server` package):

```typescript
// Install: npm install -D mongodb-memory-server
```

Test cases (all required):
- `register` creates a user with hashed password (not plain text)
- `register` throws if email already exists
- `register` returns a valid JWT that decodes to correct userId and role
- `login` returns a JWT for correct credentials
- `login` throws for wrong password
- `login` throws for non-existent email

### `server/src/routes/auth.routes.test.ts`

Using Supertest:
- `POST /register` with valid body → 201 + token
- `POST /register` with duplicate email → 409
- `POST /register` with invalid body (short password) → 422
- `POST /login` with correct credentials → 200 + token
- `POST /login` with wrong password → 401
- `GET /me` with valid token → 200 + user info
- `GET /me` with no token → 401
- `GET /me` with malformed token → 401

---

## Verification

```bash
# Register a candidate
curl -X POST http://localhost:5000/api/v1/auth/register \
  -H "Content-Type: application/json" \
  -d '{"email":"ben@test.com","password":"password123","role":"candidate"}'
# Expected: 201 { success: true, data: { token: "eyJ...", role: "candidate" } }

# Login
curl -X POST http://localhost:5000/api/v1/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"ben@test.com","password":"password123"}'
# Expected: 200 { success: true, data: { token: "eyJ..." } }

# Me endpoint
curl http://localhost:5000/api/v1/auth/me \
  -H "Authorization: Bearer <token_from_above>"
# Expected: 200 { success: true, data: { userId: "...", role: "candidate" } }

# Tests
cd server && npm test -- --coverage
# eligibility must show 100% branch, auth service ≥70%
```

Commit: `feat(auth): register, login, JWT middleware`
