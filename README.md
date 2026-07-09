# 🚀 FlowSense AI
### Customer Journey Analytics & Drop-off Intelligence for Digital Loan Onboarding

> **Hackathon 2026 — Problem 5: "Customers Are Leaving Midway"**

---

## 📖 Overview

Only **48% of loan applicants complete digital onboarding** — and product teams can see where customers *start*, but not **where they abandon the journey or why**.

**FlowSense AI** turns raw onboarding telemetry into **actionable insights, not just another dashboard**:

- 📉 Pinpoints **where** customers drop off (step-by-step funnel)
- 🧠 Explains **why** they abandon (AI reasoning + drop-off cluster detection)
- 🎯 Tells the business **what to do** (Action Center)
- 💸 Enables recovery to **improve conversion** (Re-engagement list + Excel export)

It also includes a working loan-application flow with an AI decision engine and an ML approval-probability model, so the analytics run on a real journey.

---

## ✨ Features

**Customer side**
- Multi-step loan application (Personal → Profile → Employment → Loan → Review)
- Real-time journey-event tracking (per-step, email-identified)
- Loan decision (AI engine) + approval probability (ML model)

**Admin dashboard**
- **Action Center** — prioritized "what to do next"
- **Journey Funnel** — distinct-customer, monotonic drop-off funnel
- **Drop-Off Analysis** — highest-drop step, drop rate, best segment
- **Re-engagement List** — abandoned customers with contact details + **Excel export**
- **Live Customer Funnel & Cluster Monitor** — per-customer telemetry + abandonment-cluster alerts
- KPIs (Started / Submitted / Dropped / Conversion), decision distribution, income/loan stats, approval gauge, executive insights
- Filters (employment / decision / search), pagination, PDF/Excel/CSV export

---

## 🏗 Architecture

```
                 React (Vite) Frontend  :5173
                          │  JWT
        ┌─────────────────┴──────────────────┐
        ▼                                     ▼
  Spring Boot Backend  :8080          FastAPI ML Service  :8000
        │                                     ▲
        ├── MongoDB Atlas (cloud)             │ approval probability
        └── Google Gemini API ────────────────┘  loan decision + insights
```

> **Note:** Persistence is **MongoDB (Atlas)** — not MySQL. There is no relational DB.

---

## 🛠 Tech Stack

| Layer | Technology |
|-------|-----------|
| **Frontend** | React 19, Vite, Tailwind CSS 4, Recharts, Axios, SweetAlert2, lucide-react, xlsx, jsPDF |
| **Backend** | Spring Boot 3.5, Java 21, Spring Security + JWT, Spring Data MongoDB |
| **Database** | MongoDB Atlas |
| **ML Service** | Python, FastAPI, scikit-learn (RandomForest), pandas, joblib |
| **AI** | Google Gemini (`gemini-2.5-flash`) for loan decisions & executive insights |

---

## 🚀 Run on Any PC — Step by Step

> Works on **Windows, macOS, or Linux**. Requires **Java 17+**, **Node 18+**, **Python 3.11/3.12**, and a **MongoDB Atlas** cluster (free tier is fine). Use **three terminals**.

### Step 1 — Clone the repo
```bash
git clone <your-repo-url>
cd acen2
```

### Step 2 — Configure secrets (one file)
Open **`backend/src/main/resources/application.properties`** and fill in **three** values:
```properties
spring.data.mongodb.uri=<your MongoDB Atlas connection URI>
jwt.secret=<any long random string, 32+ characters>
gemini.api.key=<your free key from https://aistudio.google.com/apikey>
```
> The Gemini key is read at startup — if you change it later, restart the backend.

### Step 3 — Start the ML service  → Terminal 1  (`:8000`)
```bash
cd ml-service
python -m venv venv
# Windows:  venv\Scripts\activate     |     macOS/Linux:  source venv/bin/activate
pip install -r requirements.txt
python train.py                 # rebuilds model.pkl for your scikit-learn version
uvicorn main:app --reload --port 8000
```
✅ Verify: open `http://127.0.0.1:8000/metrics` → you should see JSON.

### Step 4 — Start the backend  → Terminal 2  (`:8080`)
```bash
cd backend
./mvnw spring-boot:run           # Windows:  .\mvnw.cmd spring-boot:run
```
✅ Wait for the log line: `Started BackendApplication`.

### Step 5 — Start the frontend  → Terminal 3  (`:5173`)
```bash
cd frontend
npm install
npm run dev
```
✅ Open: `http://localhost:5173`

### Step 6 — Get admin access
1. **Register** an account in the app.
2. In your MongoDB cluster → database `flowsense` → collection `users`, set your user's **`role`** to **`ADMIN`**.
3. **Log out and back in**, then open **`/dashboard`**.

🎉 The app is now fully running: customer loan flow + admin analytics dashboard.

---

## 📂 Project Structure

```
acen2/
├── frontend/            # React + Vite app
│   └── src/{components, pages, services, utils}
├── backend/             # Spring Boot API
│   └── src/main/java/com/flowsense/backend/{controller, service, entity, dto, config, repository, ml}
│   └── src/main/resources/application.properties
├── ml-service/          # FastAPI ML microservice
│   ├── main.py  train.py  dataset.csv  model.pkl  requirements.txt
└── README.md
```

---

## ✅ Prerequisites

| Tool | Version |
|------|---------|
| Java JDK | 17+ (built on 21) |
| Node.js | 18+ |
| Python | 3.11 or 3.12 (avoid 3.14 — sklearn wheels may fail) |
| MongoDB | A MongoDB Atlas cluster (or any MongoDB URI) |
| Internet | required (MongoDB Atlas + Gemini) |

---

## 🔐 Configuration (read this first)

All configuration lives in **`backend/src/main/resources/application.properties`**.

> ⚠️ **This repository does NOT ship real secrets.** You must supply your own. Never commit real keys to a public repo.

### 1. 🔑 Gemini API Key (required)

The AI loan decisions and executive insights need a Google Gemini key.

1. Get a **free** key from **[Google AI Studio](https://aistudio.google.com/apikey)**.
2. Set it in `application.properties`:

   ```properties
   gemini.api.key=YOUR_GEMINI_API_KEY_HERE
   gemini.api.url=https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent
   ```

   > 💡 Free tier = **20 requests/day**. Each loan submission and each dashboard insight load uses 1 request. If you hit a `429 RESOURCE_EXHAUSTED`, the quota is spent — wait for the daily reset or use a key from another Google project. The dashboard's core analytics still work without Gemini; only the AI-insight cards fall back.

### 2. 🍃 MongoDB URI (required)

```properties
spring.data.mongodb.uri=mongodb+srv://<user>:<password>@<cluster>.mongodb.net/flowsense?retryWrites=true&w=majority
```

### 3. 🔒 JWT Secret

```properties
jwt.secret=<a-long-random-secret-string>
jwt.expiration=86400000
server.port=8080
```

> **Tip:** For real deployments, load these from environment variables instead of hardcoding. `application.properties` supports `${GEMINI_API_KEY:}` style placeholders.

---

## ⚙️ Installation & Running

Start the services in this order: **ML → Backend → Frontend**. Use three terminals.

### 1) ML Service (`:8000`)

```bash
cd ml-service
python -m venv venv
# Windows: venv\Scripts\activate    |    macOS/Linux: source venv/bin/activate
pip install -r requirements.txt
python train.py          # regenerates model.pkl for YOUR sklearn version (fixes version mismatch)
uvicorn main:app --reload --port 8000
```
Verify: open `http://127.0.0.1:8000/metrics` → JSON.

### 2) Backend (`:8080`)

```bash
cd backend
./mvnw spring-boot:run       # Windows: .\mvnw.cmd spring-boot:run
```
Wait for `Started BackendApplication`. It connects to MongoDB Atlas on startup.

> The Gemini key is read at **startup** — after changing it, restart the backend.

### 3) Frontend (`:5173`)

```bash
cd frontend
npm install
npm run dev
```
Open `http://localhost:5173`.

---

## 👤 Admin Access

New registrations are created with role `USER`. The admin dashboard (`/dashboard`) requires role `ADMIN`.

To promote yourself after registering:
1. Open your MongoDB cluster → database `flowsense` → collection `users`.
2. Find your user → change `role` from `"USER"` to `"ADMIN"` → save.
3. Log out and back in (to get a fresh token), then open `/dashboard`.

---

## 🔗 API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/register` | Register (returns JWT) |
| POST | `/api/auth/login` | Login (returns JWT) |
| GET / POST | `/api/applications` | List / submit loan applications |
| GET / POST | `/api/events` | List / record journey events |
| GET | `/api/analytics` | Funnel KPIs (started, submitted, dropped, conversion, steps) — ADMIN |
| GET | `/api/dashboard/summary` | Business + drop-off summary — ADMIN |
| POST | `/api/ai-insights` | AI executive insight from funnel metrics — ADMIN |
| POST | `/predict` (ML :8000) | Loan approval probability |
| GET | `/metrics` (ML :8000) | Model metrics |

---

## 🧪 Demo Data

Journey/portfolio data can be synthetic for demos. Analytics identify a customer by their **authenticated email** (stamped server-side from the JWT), reconciling journey events with completed applications. "Drop-off" = a customer who started a journey but never submitted a completed application.

---

## 🩹 Troubleshooting

| Symptom | Fix |
|--------|-----|
| ML service fails to load `model.pkl` (`InconsistentVersionWarning` / `NotImplementedError`) | Run `python train.py` to rebuild the model for your installed scikit-learn version |
| AI insight shows "unavailable" | Gemini key missing/invalid or `429` daily quota exhausted — set a valid key and restart backend |
| Dashboard blocked ("Access Denied") | Promote your user to `ADMIN` (see Admin Access) |
| Backend won't start | Check the MongoDB URI and that your IP is allowed in Atlas Network Access |

---

## 📌 Assumptions

- Single loan product / single onboarding flow.
- Portfolio and journey data may be synthetic for demonstration.
- Loan approve/reject decisions come from the AI decision engine; approval probability from the ML model.
- Baseline completion rate (~48%) is the metric the solution aims to improve.
