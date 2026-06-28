# inf781-jwt-sessions

API de autenticación con JWT y gestión segura de sesiones implementada con **NestJS 11**, **PostgreSQL** y **TypeORM**, correspondiente a la Guía de Laboratorio N.º 8 de la asignatura **Seguridad de Software (INF-781)** de la **Universidad Autónoma Tomás Frías**.

---

## 🛠️ Tecnologías Utilizadas

- **NestJS 11** (Framework backend en Node.js sobre CommonJS)
- **PostgreSQL** (Motor de base de datos relacional)
- **TypeORM** (OR/M para persistencia y sincronización de entidades)
- **Passport.js & @nestjs/jwt** (Manejo de estrategias de autenticación y firma/verificación de tokens)
- **Argon2** (Algoritmo de hashing seguro para contraseñas y refresh tokens)
- **Class-validator & Class-transformer** (Validación estricta de DTOs de entrada)
- **Cookie-parser** (Lectura de cookies seguras `httpOnly`)

---

## 📂 Estructura del Proyecto

```text
src/
├── app.module.ts                              # Módulo raíz (Configuración de TypeORM + PostgreSQL)
├── main.ts                                    # Bootstrap (cookie-parser, CORS con credenciales, ValidationPipe)
├── users/
│   ├── user.entity.ts                         # Entidad de usuario (UUID, email, password hashed)
│   ├── users.module.ts                        # Módulo de usuarios
│   └── users.service.ts                       # Servicio para CRUD de usuarios
└── auth/
    ├── auth.module.ts                         # Módulo de autenticación (Passport, Jwt, Estrategias)
    ├── auth.service.ts                        # Lógica de negocio (login, registro, rotación, reúso, logout)
    ├── auth.controller.ts                     # Controlador de endpoints y configuración de cookies httpOnly
    ├── refresh-token.entity.ts                # Entidad de sesión (Fila por sesión activa, hashedToken, userAgent)
    ├── dto/
    │   ├── register.dto.ts                    # DTO de validación para registro
    │   └── login.dto.ts                       # DTO de validación para login
    ├── strategies/
    │   ├── access-token.strategy.ts           # Estrategia JWT para Access Token (desde Header Authorization)
    │   └── refresh-token.strategy.ts          # Estrategia JWT para Refresh Token (desde Cookie httpOnly)
    ├── guards/
    │   ├── access-token.guard.ts              # Guard de autenticación para rutas protegidas
    │   └── refresh-token.guard.ts             # Guard para renovación y logout
    └── decorators/
        └── get-current-user.decorator.ts      # Decorador para extraer claims de usuario de la petición
```

---

## 🚀 Requisitos Previos

1. **Node.js** v20 LTS o superior.
2. **PostgreSQL** en ejecución.
3. Base de datos creada en PostgreSQL (por defecto: `jwt_sessions_db`).
4. Usuario y contraseña configurados en PostgreSQL con privilegios sobre la base de datos.

---

## ⚙️ Configuración del Entorno (`.env`)

Cree un archivo `.env` en la raíz del proyecto (excluido en el control de versiones `.gitignore`) basándose en los siguientes valores:

```env
NODE_ENV=development
CLIENT_ORIGIN=http://localhost:5173
DATABASE_HOST=localhost
DATABASE_PORT=5432
DATABASE_USER=jwt_sessions_user
DATABASE_PASSWORD=jwt_sessions_password
DATABASE_NAME=jwt_sessions_db
JWT_ACCESS_SECRET=mi-mecreto
JWT_REFRESH_SECRET=mi-secreto-refresh
JWT_ACCESS_EXPIRES=15m
JWT_REFRESH_EXPIRES=7d
```

> [!WARNING]
> Recuerde ajustar las credenciales de la base de datos (`DATABASE_USER`, `DATABASE_PASSWORD`, `DATABASE_NAME`) según su entorno PostgreSQL local.

---

## 🏃 Ejecución del Proyecto

1. Instale las dependencias del proyecto:
   ```bash
   npm install
   ```

2. Compile y ejecute en modo desarrollo con recarga automática:
   ```bash
   npm run start:dev
   ```

3. El servidor iniciará en: [http://localhost:3000](http://localhost:3000)

---

## 🧪 Pruebas y Flujo de Autenticación (Paso 18)

Use un cliente HTTP (como Postman, Bruno o la extensión REST Client de VS Code) y pruebe los siguientes endpoints en orden:

### 1. Registrar un Usuario
* **Método/URL**: `POST /auth/register`
* **Cuerpo (JSON)**:
  ```json
  {
    "email": "usuario@test.com",
    "password": "mipassword123"
  }
  ```
* **Respuesta**: Retorna `{ "accessToken": "eyJ..." }` y setea la cookie `refreshToken` automáticamente como `httpOnly`, `Secure` (en producción), `SameSite=Strict`, `Path=/auth`.

### 2. Iniciar Sesión (Login)
* **Método/URL**: `POST /auth/login`
* **Cuerpo (JSON)**:
  ```json
  {
    "email": "usuario@test.com",
    "password": "mipassword123"
  }
  ```
* **Respuesta**: Retorna `{ "accessToken": "eyJ..." }` y la cookie `refreshToken`. Genera una nueva fila de sesión en la tabla `refresh_tokens`.

### 3. Obtener Datos del Usuario Autenticado (Ruta Protegida)
* **Método/URL**: `GET /auth/me`
* **Headers**: `Authorization: Bearer <accessToken>`
* **Respuesta**: `{ "sub": "<userId>", "email": "usuario@test.com", "sessionId": "<sessionId>" }`

### 4. Listar Sesiones Activas
* **Método/URL**: `GET /auth/sessions`
* **Headers**: `Authorization: Bearer <accessToken>`
* **Respuesta**: Devuelve la lista de dispositivos/sesiones activas no revocadas asociadas al usuario con detalles de User-Agent, fecha de creación y expiración.

### 5. Renovar el Access Token (Refresh)
* **Método/URL**: `POST /auth/refresh`
* **Condición**: No requiere cuerpo ni cabecera `Authorization`. El cliente debe enviar automáticamente la cookie `refreshToken` en la petición.
* **Respuesta**: Genera un par nuevo de tokens (rotación). Invalida el anterior hash y retorna `{ "accessToken": "eyJ..." }` actualizando la cookie `refreshToken`.
* **Detección de Reúso**: Si un atacante intenta reutilizar una cookie `refreshToken` antigua (ya rotada), el servidor lo detectará como reúso de token rotado, revocando inmediatamente todas las sesiones del usuario afectado para mayor seguridad.

### 6. Cerrar Sesión (Logout)
* **Método/URL**: `POST /auth/logout`
* **Condición**: Requiere la cookie `refreshToken`.
* **Respuesta**: `{ "message": "Sesión cerrada" }`. Marca la sesión actual en la base de datos como `revoked: true` y limpia la cookie `refreshToken` del navegador.
