
# day_04_to

A **Node.js + Express + TypeScript** server connected to **MongoDB** and **Redis**, fully run with **Docker Compose**.

---

## 1. Tech Stack

| Part          | Tool                      | Used for                               |
| ------------- | ------------------------- | -------------------------------------- |
| Runtime       | Node.js 22 (alpine image) | Runs the server                        |
| Language      | TypeScript                | Type-safe code, compiled to JavaScript |
| Web framework | Express 5                 | Routes and HTTP server                 |
| Database      | MongoDB 9 + Mongoose      | Storing data                           |
| Cache         | Redis 8 + ioredis         | Fast caching                           |
| Logger        | Morgan                    | Logs every request                     |
| Env loader    | dotenv                    | Reads environment variables            |
| Dev runner    | tsx                       | Runs TypeScript with auto-reload       |
| Containers    | Docker + Docker Compose   | Runs server, mongo, redis together     |

---

## 2. Project Structure

```
day_04_to/
├── src/
│   ├── app/
│   │   └── app.ts          # Express app, routes (/ and /health)
│   ├── config/
│   │   ├── db.ts           # MongoDB connection
│   │   ├── env.ts          # Environment variables (PORT, MONGO_URL, REDIS_URL)
│   │   └── redis.ts        # Redis connection
│   └── server.ts           # Entry point: connects DB + Redis, then starts server
├── compose.yml             # Docker Compose: server + mongo + redis
├── Dockerfile              # Multi-stage build for the server image
├── package.json            # Dependencies and npm scripts
├── package-lock.json       # Exact dependency versions
└── tsconfig.json           # TypeScript settings
```

---

## 3. What Each File Does

### `src/server.ts` (entry point)

- Calls `connectDB()` then `connectRedis()`.
- Starts the Express server on `env.PORT` (default `3000`).
- If MongoDB or Redis fails to connect, the process exits.

### `src/app/app.ts` (Express app)

- Adds `express.json()` (reads JSON request bodies) and `morgan("dev")` (request logs).
- Routes:

| Method | URL         | Response                                                                    |
| ------ | ----------- | --------------------------------------------------------------------------- |
| GET    | `/`       | `Hello World!`                                                            |
| GET    | `/health` | JSON with MongoDB and Redis status (`200` if both are up, `503` if not) |

### `src/config/env.ts`

Reads environment variables, with defaults for local use:

| Variable      | Default                           | Meaning                    |
| ------------- | --------------------------------- | -------------------------- |
| `PORT`      | `3000`                          | Port the server listens on |
| `MONGO_URL` | `mongodb://localhost:27017/app` | MongoDB connection string  |
| `REDIS_URL` | `redis://localhost:6379`        | Redis connection string    |

Inside Docker, `compose.yml` overrides `MONGO_URL` and `REDIS_URL` to use the service names `mongo` and `redis`.

### `src/config/db.ts`

- `connectDB()` connects Mongoose to MongoDB and logs the host.
- Exits the process on failure.

### `src/config/redis.ts`

- Creates the Redis client with `lazyConnect: true` (it only connects when asked).
- `connectRedis()` connects and checks with `PING`.
- Logs Redis errors.

### `Dockerfile` (two stages)

1. **builder**: installs all packages and runs `npm run build` (TypeScript to JavaScript in `dist/`).
2. **runner**: installs only production packages (`npm ci --omit=dev`), copies `dist/`, exposes port `3000`, runs `node dist/server.js`.

This keeps the final image small and clean.

### `compose.yml`

| Service    | Image / Build               | Notes                                                                                          |
| ---------- | --------------------------- | ---------------------------------------------------------------------------------------------- |
| `server` | Built from `./Dockerfile` | Port `8080` (your PC) maps to `3000` (container). Waits for mongo and redis to be healthy. |
| `mongo`  | `mongo:9`                 | Data saved in volume `mongo-data`. Has a healthcheck.                                        |
| `redis`  | `redis:8`                 | Data saved in volume `redis-data`. Has a healthcheck.                                        |

All three share the private network `production`.

### `tsconfig.json`

- `rootDir: ./src` is where the TypeScript source is.
- `outDir: ./dist` is where compiled JavaScript goes.
- `module: nodenext` is for ES modules (`"type": "module"` in `package.json`).

---

## 4. Requirements

- [Docker Desktop](https://www.docker.com/products/docker-desktop/) (includes Docker Compose)
- That's it for running with Docker. Node.js is **not** needed on your PC.

Check it is installed:

```bash
docker --version
docker compose version
```

---

## 5. How to Start

Run all commands in the folder that contains `compose.yml`.

### First time (build + start everything)

```bash
docker compose up --build
```

### Start in the background (detached)

```bash
docker compose up --build -d
```

### Start again later (no code changes)

```bash
docker compose up -d
```

### Open the app

- App: http://localhost:8080
- Health check: http://localhost:8080/health

Or from the terminal:

```bash
curl http://localhost:8080/health
```

Expected response:

```json
{
  "success": true,
  "message": "Server is healthy",
  "services": {
    "mongo": "connected",
    "redis": "connected"
  }
}
```

---

## 6. How to Stop

### Stop and remove containers (data is kept)

```bash
docker compose down
```

### Stop without removing containers

```bash
docker compose stop
```

### Start them again after `stop`

```bash
docker compose start
```

### Stop and delete everything including the data

```bash
docker compose down -v
```

> Warning: `-v` deletes the volumes `mongo-data` and `redis-data`, so **all database data is lost**.

If you started in the foreground (without `-d`), press `Ctrl + C` to stop.

---

## 7. Daily Commands

| What you want                                    | Command                                 |
| ------------------------------------------------ | --------------------------------------- |
| Start all (background)                           | `docker compose up -d`                |
| Rebuild after code changes                       | `docker compose up --build -d`        |
| Stop all and remove containers                   | `docker compose down`                 |
| See running containers and health                | `docker compose ps`                   |
| See logs of everything                           | `docker compose logs`                 |
| Follow logs live                                 | `docker compose logs -f`              |
| Follow only the server logs                      | `docker compose logs -f server`       |
| Restart only the server                          | `docker compose restart server`       |
| Rebuild only the server                          | `docker compose up --build -d server` |
| Open a shell in the server                       | `docker compose exec server sh`       |
| Open the MongoDB shell                           | `docker compose exec mongo mongosh`   |
| Open the Redis CLI                               | `docker compose exec redis redis-cli` |
| Delete everything (containers, network, volumes) | `docker compose down -v`              |

---

## 8. Useful Checks

### Are all containers healthy?

```bash
docker compose ps
```

`mongo` and `redis` should show `healthy`.

### Test Redis manually

```bash
docker compose exec redis redis-cli ping
```

Expected: `PONG`

### Test MongoDB manually

```bash
docker compose exec mongo mongosh --eval "db.adminCommand('ping')"
```

Expected: `{ ok: 1 }`

### List the volumes (saved data)

```bash
docker volume ls
```

---

## 9. Run Without Docker (local development)

Needs Node.js 20+ and MongoDB and Redis running on your PC.

```bash
npm install          # install packages
npm run dev          # development with auto-reload (tsx watch)
npm run build        # compile TypeScript to dist/
npm start            # run the compiled build
```

The server then runs on http://localhost:3000 and uses the default `MONGO_URL` and `REDIS_URL` from `src/config/env.ts`.

---

## 10. npm Scripts

| Script            | Command                       | What it does                                 |
| ----------------- | ----------------------------- | -------------------------------------------- |
| `npm run dev`   | `tsx watch ./src/server.ts` | Runs TypeScript directly, restarts on change |
| `npm run build` | `tsc`                       | Compiles `src/` into `dist/`             |
| `npm start`     | `node ./dist/server.js`     | Runs the compiled server                     |

---

## 11. How It All Connects

```
Your browser / curl
        |
   localhost:8080
        |
        v
 +----------------+   mongodb://mongo:27017/app   +-----------+
 |  server        | ----------------------------> |  mongo    |
 |  (port 3000)   |                               +-----------+
 |                |   redis://redis:6379          +-----------+
 |                | ----------------------------> |  redis    |
 +----------------+                               +-----------+
          all inside the Docker network "production"
```

- Containers find each other by **service name** (`mongo`, `redis`), not `localhost`.
- `depends_on` with `service_healthy` makes the server wait until mongo and redis pass their healthchecks.

---

## 12. Troubleshooting

| Problem                          | Fix                                                                             |
| -------------------------------- | ------------------------------------------------------------------------------- |
| Port `8080` already in use     | Change `"8080:3000"` in `compose.yml` to another port, e.g. `"8081:3000"` |
| `/health` shows `503`        | Check `docker compose ps` and `docker compose logs server`                  |
| Server exits right after start   | Read `docker compose logs server`, usually a DB or Redis connection error     |
| Code changes not showing         | Rebuild with `docker compose up --build -d`                                   |
| Build fails at `npm run build` | Run `npm run build` locally to see the TypeScript error                       |
| Want a clean start               | `docker compose down -v` then `docker compose up --build -d`                |
| Image is slow to build           | Add a `.dockerignore` file (see below)                                        |

### Recommended `.dockerignore`

Create a file named `.dockerignore` in the project root (same folder as `Dockerfile`) so `node_modules` and old builds are not copied into the image:

```
node_modules
dist
.git
.env
```

---

## 13. Quick Start (copy and paste)

```bash
# start
docker compose up --build -d

# check
docker compose ps
curl http://localhost:8080/health

# logs
docker compose logs -f server

# stop (keep data)
docker compose down

# stop (delete data)
docker compose down -v
```
