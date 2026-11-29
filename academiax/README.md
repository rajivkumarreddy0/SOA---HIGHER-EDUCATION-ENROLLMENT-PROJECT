# EduFlow — Higher Education Course Enrollment & Tuition Processing System

A microservices-based platform for course catalog management, student seat enrollment,
and tuition payment clearing — built for EduFlow Digital Learning (PS035).

## Architecture

```
                              ┌─────────────────┐
                              │  Eureka Server  │  :8761
                              │ (Service Registry)
                              └────────▲─────────┘
                                       │ registers
              ┌────────────────────────┼────────────────────────┐
              │                        │                        │
      ┌───────▼──────┐        ┌───────▼───────┐        ┌───────▼───────┐
      │ Auth Service │        │ Course Service │        │Enrollment Svc │
      │    :8081     │        │     :8082      │        │    :8083      │
      └──────▲───────┘        └───────▲────────┘        └───────▲───────┘
             │                        │  seat reserve/release    │
             │                        └───────────────────────────┘ Feign
             │                                                     │
             │                                            ┌────────▼───────┐
             │                                            │ Payment Service│
             │                                            │     :8084      │
             │                                            └────────────────┘
             │
      ┌──────┴───────────────────────────────────────────────────────┐
      │                        API Gateway  :8080                     │
      │  (routes /api/auth, /api/courses, /api/enrollments,           │
      │   /api/payments — load-balanced via Eureka)                   │
      └──────────────────────────▲─────────────────────────────────────┘
                                  │
                        ┌─────────┴─────────┐
                        │   Frontend (SPA)   │
                        │  frontend/index.html
                        └────────────────────┘
```

**Inter-service call chain for enrollment:** `Enrollment Service → Course Service` (reserve seat)
`→ Payment Service` (charge tuition). If payment fails, Enrollment Service calls
`Course Service` again to release the seat (compensating transaction) — this is how
seat over-allocation and booking collisions are prevented.

## Services

| Service             | Port | Responsibility                                             |
|---------------------|------|-------------------------------------------------------------|
| eureka-server        | 8761 | Service discovery registry                                  |
| api-gateway          | 8080 | Single entry point, routing, load balancing, CORS           |
| auth-service         | 8081 | JWT login/registration for students & instructors            |
| course-service       | 8082 | Course catalog, capacity, enrollment deadlines, seat locking |
| enrollment-service   | 8083 | Orchestrates enrollment: seat reservation + payment          |
| payment-service      | 8084 | Simulated tuition payment clearing & transaction history     |
| frontend             | —    | Single-page app (open `frontend/index.html` in a browser)    |

Each service is an independent Spring Boot 3 / Java 17 Maven project. Course, Enrollment
and Payment services use H2 in-memory databases so the system runs with zero external
DB setup — swap the `spring.datasource.*` properties in each `application.yml` for a
real database (MySQL/Postgres) in production.

## Prerequisites

- Java 17+
- Maven 3.8+
- Node not required — frontend is plain HTML/CSS/JS
- (Optional) Docker & Docker Compose for containerized deployment

## Running locally (recommended order)

Open a terminal per service, from each service's folder:

```bash
# 1. Eureka Server first — everything else registers with it
cd eureka-server && mvn spring-boot:run

# 2. Core services (any order, once Eureka is up)
cd auth-service && mvn spring-boot:run
cd course-service && mvn spring-boot:run
cd payment-service && mvn spring-boot:run
cd enrollment-service && mvn spring-boot:run

# 3. API Gateway last, once the above are registered
cd api-gateway && mvn spring-boot:run
```

Check the Eureka dashboard at **http://localhost:8761** — all five services (AUTH-SERVICE,
COURSE-SERVICE, ENROLLMENT-SERVICE, PAYMENT-SERVICE, API-GATEWAY) should appear as `UP`.

Then open `frontend/index.html` directly in a browser (it talks to the gateway at
`http://localhost:8080`). Demo accounts are seeded automatically:

- Admin: `Rajiv / Rajiv@01060`
- Student: `student1 / password123`
- Instructor: `instructor1 / password123`

## Running with Docker Compose

```bash
docker compose up --build
```

This builds and starts all six backend services with correct startup ordering and
health-check gating. The frontend is a static file — open it in a browser once the
stack is up, or serve it with any static file server:

```bash
cd frontend && python3 -m http.server 5500
# then visit http://localhost:5500
```

## API Reference (via API Gateway, base URL `http://localhost:8080`)

### Auth Service
| Method | Path                | Description                          |
|--------|----------------------|---------------------------------------|
| POST   | `/api/auth/register` | Register a student or instructor      |
| POST   | `/api/auth/login`    | Login, returns a JWT                  |

### Course Service
| Method | Path                              | Auth        | Description                     |
|--------|------------------------------------|-------------|----------------------------------|
| GET    | `/api/courses`                     | Public      | List all courses                 |
| GET    | `/api/courses/{id}`                | Public      | Get a course by id                |
| POST   | `/api/courses`                     | JWT         | Create a course (instructor)      |
| PUT    | `/api/courses/{id}`                | JWT         | Update a course                   |
| DELETE | `/api/courses/{id}`                | JWT         | Delete a course                   |
| POST   | `/api/courses/{id}/reserve-seat`   | Internal    | Atomically reserve one seat        |
| POST   | `/api/courses/{id}/release-seat`   | Internal    | Release a previously held seat     |

### Enrollment Service
| Method | Path                                   | Auth | Description                              |
|--------|------------------------------------------|------|--------------------------------------------|
| POST   | `/api/enrollments`                       | JWT  | Enroll in a course (reserves seat + pays)   |
| GET    | `/api/enrollments/student/{studentId}`   | JWT  | List a student's enrollments                |
| GET    | `/api/enrollments/{id}`                  | JWT  | Get one enrollment                          |
| POST   | `/api/enrollments/{id}/cancel`           | JWT  | Cancel and release the seat                 |

### Payment Service
| Method | Path                                | Auth     | Description                     |
|--------|---------------------------------------|----------|-----------------------------------|
| POST   | `/api/payments/process`               | Internal | Charge tuition (called by Enrollment) |
| GET    | `/api/payments/student/{studentId}`   | JWT      | List a student's transactions      |
| GET    | `/api/payments/{id}`                  | JWT      | Get one transaction                |

Send the JWT from login/register as `Authorization: Bearer <token>` on every
protected call.

## Example flow (curl)

```bash
# 1. Login
TOKEN=$(curl -s -X POST http://localhost:8080/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"username":"student1","password":"password123"}' | jq -r .token)

# 2. Browse the catalog
curl http://localhost:8080/api/courses

# 3. Enroll (reserves a seat, charges tuition, all in one call)
curl -X POST http://localhost:8080/api/enrollments \
  -H "Authorization: Bearer $TOKEN" -H "Content-Type: application/json" \
  -d '{"courseId":1,"paymentMethod":"CREDIT_CARD","cardLast4":"4242"}'
```

## Testing

- **Unit/integration tests**: each service has a `spring-boot-starter-test` dependency;
  add `@SpringBootTest` / `@WebMvcTest` classes under `src/test/java` per service.
- **Concurrency test for seat capacity**: fire N concurrent `POST /api/enrollments`
  requests against a course with fewer than N seats and confirm exactly `capacity`
  enrollments end up `CONFIRMED` — the pessimistic lock in `CourseRepository.findByIdForUpdate`
  and the `@Version` optimistic-lock column together prevent over-allocation.
- **Manual/API testing**: import the endpoints above into Postman/Insomnia, or use the
  curl flow above.
- **Load balancing**: run two instances of any service (`mvn spring-boot:run
  -Dspring-boot.run.arguments=--server.port=8082` then `8085`) — both register under the
  same Eureka app name and the Gateway/Feign clients round-robin between them.

## Deployment notes

- Replace the JWT secret (`jwt.secret` in every `application.yml`) with a securely
  generated value injected via environment variable in production.
- Replace H2 with a managed database and externalize credentials.
- Put the API Gateway behind a load balancer/ingress; scale each service horizontally
  — Eureka + the Gateway's `lb://` routing already support multiple instances per service.
- Serve `frontend/index.html` from a static host (S3/CloudFront, Nginx, Netlify) and
  update the `GATEWAY` constant in its `<script>` block to the deployed Gateway URL.

## Project layout

```
academiax/
├── eureka-server/        # Service discovery
├── api-gateway/           # Spring Cloud Gateway, routing + load balancing
├── auth-service/          # JWT auth for students/instructors
├── course-service/        # Catalog, capacity, deadlines, seat locking
├── enrollment-service/    # Orchestrates Enrollment -> Course -> Payment
├── payment-service/       # Tuition payment clearing
├── frontend/index.html    # Glassmorphic dark UI (single file, no build step)
├── docker-compose.yml
└── README.md
```
