# Sinachi Health Ecosystem 🏥

An enterprise-grade, **Domain-Driven Design (DDD)** microservices architecture tailored for scalable healthcare applications. This ecosystem embraces a **Polyglot** approach (leveraging NestJS, with future blueprints for Spring Boot and FastAPI) to manage separate logical domains like Identity, Clinical Data, Financials, and Intelligence.

Built to comply with strict European data privacy standards (GDPR/DiGA), this platform utilizes real-time signaling, strict separation of concerns, and advanced monorepo tooling to achieve high continuous delivery performance.

---

## 🏗 High-Level Architecture
This platform is organized into autonomous **Logical Domains** using a Turborepo monorepo structure. By modeling the software around how a real hospital/HMO operates, we prevent complex distributed transaction failures and ensure maximum system reliability.

### The Microservice Domains
| Domain | Service Name | Stack | Primary Responsibilities |
| :--- | :--- | :--- | :--- |
| **Edge / Gateway** | `api-gateway` | NestJS | Acts as the "Front Door". Routes external HTTP requests to internal microservices via secure transport layers. |
| **Identity** | `identity-service` | NestJS + PostgreSQL (Prisma) | The source of truth for users. Handles JWT Authentication, 2FA, password hashing, and Master User Profiles. |
| **Clinical** | `clinical-service` | NestJS + PostgreSQL | Orchestrates Core Medical Logic: Appointments, Prescriptions, and Medical Records. Handles pre-checks for video consultations. |
| **Community** | `community-service` | NestJS + MongoDB (Mongoose) | High-volume, unstructured text operations: Live Chat, Blog posts, and Social Forums. |
| **Communication** | `notification-service` | NestJS + Redis | Dedicated side-effect service. Manages centralized Email/SMS dispatch and acts as the **WebSocket Signaling Server** for WebRTC/Video handshakes. |
| *(Planned)* **Intelligence** | `ai-service` | FastAPI (Python) | High-speed processing for medical-record summarization, utilizing LLM capabilities. |
| *(Planned)* **Finance**| `finance-service` | Spring Boot (Java) | Immutable transactions, Wallet deductibles, E-shop, and Invoicing. Leveraging Java for strict financial consistency. |

### Inter-Service Communication strategy
1. **Synchronous (Commands):** Utilizing TCP/gRPC (e.g., The `api-gateway` asking `clinical-service` to immediately book an appointment).
2. **Asynchronous (Events):** Utilizing RabbitMQ/Kafka. When `finance-service` successfully bills a patient, it emits a `PaymentSuccessful` event. `clinical-service` listens independently to update the appointment status, ensuring "Loose Coupling".
3. **Real-Time Delivery:** WebSockets (Socket.io) deployed locally inside the `notification-service` pushing "Doctor has joined" events natively to the UI.

---

## 📁 Repository Structure

We utilize **Turborepo** and **pnpm** workspaces to seamlessly manage frontend apps, backend services, and shared libraries within a single repository.

```text
/Sinachi-Health (Root)
│
├── /apps/                          # Client-Facing Frontends
│   ├── /dashboard                  # Next.js 16 (Admin / Doctor Interface)
│   └── /portal                     # Next.js 16 (Patient Interface)
│
├── /services/                      # Backend Microservices (The Logic)
│   ├── /api-gateway                # NestJS Entry Point
│   ├── /identity-service           # Auth / Roles
│   ├── /clinical-service           # Medical Orchestration
│   ├── /community-service          # Social / Chat (NoSQL)
│   └── /notification-service       # Email / SMS / WebRTC Signaling
│
├── /packages/                      # Shared Internal Libraries
│   ├── /ui                         # Reusable React/Next UI Components
│   ├── /types                      # Shared TypeScript Interfaces / DTOs
│   └── /utils                      # Shared helper functions
│
├── pnpm-workspace.yaml             # Workspaces configuration
└── turbo.json                      # Turborepo Build & Cache Pipelines
```

---

## 🔒 Security & Medical Compliance (DiGA & GDPR)
To strictly adhere to German data privacy laws, the system implements the following:
* **No Video Recording:** The WebRTC feature is strictly **Peer-to-Peer (P2P)**. Video packets are negotiated securely via the `notification-service` signaling layer, but the media travels directly between the browser of the doctor and patient, *never* touching our servers.
* **Encryption Native:** All internal microservice transmissions reside on isolated networks, while external payloads rely on AES-256 equivalent encryptions over HTTPS.
* **Separation of Concerns:** Patient chat data (MongoDB) is structurally isolated from Clinical health records (PostgreSQL), drastically minimizing exposure vectors during audit procedures.

---

## 🚀 Getting Started Locally

### Prerequisites
- Node.js (v20+)
- pnpm (v10+)
- Docker (for standing up local databases like Postgres, Redis, MongoDB)

### Booting the Ecosystem
Because of the optimized `turbo.json` configurations, you can run the complex 10+ package ecosystem instantly without navigating multiple terminal tabs.

1. **Install all dependencies:**
   ```bash
   pnpm install
   ```

2. **Start the Entire Stack (All Apps + Services):**
   ```bash
   pnpm run dev
   ```

3. **Start Specific Services Only (Targeted Filter):**
   If you only want to work on backend auth without spinning up the dashboard:
   ```bash
   pnpm --filter identity-service run dev
   ```
   Or multiple targeted domains:
   ```bash
   turbo run dev --filter={clinical-service,api-gateway}
   ```

4. **Build the Environment for Production:**
   Artifacts are aggressively cached locally:
   ```bash
   pnpm run build
   ```
