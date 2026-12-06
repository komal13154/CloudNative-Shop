# CloudNative Shop

A GitHub-ready cloud-native shopping demo with a React frontend, Express API, PostgreSQL-backed order queue, background worker, Helm deployment, Gateway API routing, observability examples, security policies, and CI workflows.

> **Verification boundary:** source files and local static checks can be created here. A real kind cluster, Docker daemon, Gateway controller, cert-manager, HPA behavior, node drain, NetworkPolicy enforcement, Grafana traces/alerts, and rollback have **not** been run in this environment. Follow `docs/deployment-guide.md` on Windows 11 and record real results in `docs/testing-report.md`.

## Architecture

```mermaid
flowchart LR
  U[Browser] -->|HTTPS /| GW[Envoy Gateway]
  GW --> FE[React Frontend]
  GW -->|/api| API[Express API]
  API --> DB[(PostgreSQL)]
  WK[Background Worker] --> DB
  CJ[CronJob: expire old pending orders] --> DB
  API --> OTEL[OpenTelemetry Collector]
  OTEL --> TMP[Tempo]
  PR[Prometheus] --> API
  PR --> GF[Grafana]
  LK[Loki] --> GF
  TMP --> GF
```

## Repository layout

- `frontend/` React + Vite storefront
- `api/` Express API, health/readiness/metrics, PostgreSQL access and OTEL instrumentation
- `worker/` PostgreSQL-backed background order processor
- `database/` schema and initialization SQL
- `charts/cloudnative-shop/` Helm chart for app and database resources
- `infrastructure/` kind, Gateway API, cert-manager, monitoring and security manifests
- `observability/` Prometheus rules and Grafana dashboard provisioning
- `tests/` API integration smoke test and k6 load script
- `.github/workflows/` CI validation and image build/scan
- `docs/` deployment guide, runbook, security and test report

## Quick start (Windows 11 / PowerShell)

Prerequisites: Docker Desktop with Linux containers, kubectl, kind, Helm 3, Git, Node.js 20+, and (for the full ingress path) Gateway API CRDs, Envoy Gateway and cert-manager. See `docs/deployment-guide.md`.

```powershell
kind create cluster --name cloudnative-shop --config infrastructure/kind/kind-config.yaml
kubectl cluster-info --context kind-cloudnative-shop
helm upgrade --install cloudnative-shop ./charts/cloudnative-shop --namespace app --create-namespace -f ./charts/cloudnative-shop/values-dev.yaml
kubectl get pods -A
```

The chart deploys the app and PostgreSQL. Gateway API and observability stacks are installed separately as documented. The chart expects images to be built locally and loaded into kind, or published to a registry.

## Local application development

```powershell
cd api
npm ci
npm test
npm start
```

The API requires `DATABASE_URL` for database-backed endpoints. For local development, start PostgreSQL with `docker compose up -d postgres`, then run API and worker in separate terminals. The root `docker-compose.yml` provides the full local stack.

## API

- `GET /healthz` — process liveness
- `GET /readyz` — checks PostgreSQL connectivity
- `GET /metrics` — Prometheus text exposition
- `GET /api/products` — list products
- `POST /api/orders` — create an order and enqueue it in PostgreSQL
- `GET /api/orders/:id` — get order status

Example:
```powershell
curl.exe http://localhost:3000/healthz
curl.exe http://localhost:3000/api/products
```

## Helm and operational commands

```powershell
helm lint ./charts/cloudnative-shop
helm template cloudnative-shop ./charts/cloudnative-shop -n app -f ./charts/cloudnative-shop/values-dev.yaml
helm test cloudnative-shop -n app
helm history cloudnative-shop -n app
helm rollback cloudnative-shop 1 -n app
```

`helm test` creates a test Pod that calls API health and readiness endpoints. Database connectivity is also checked by the API readiness endpoint.

## Security notes

The chart uses non-root containers, dropped capabilities, `RuntimeDefault` seccomp, read-only root filesystems where supported, restricted Pod Security labels on `app`, dedicated service accounts, and default-deny/explicit allow NetworkPolicies. Review `docs/security.md` before production use. Local development credentials are examples only; replace them and never commit real secrets.

## CI

GitHub Actions runs Node tests, Helm lint, kubeconform validation, and Trivy scans on built images. Image publishing requires GitHub Actions package permissions. Cluster-dependent checks are deliberately not claimed by CI.

## Project status

See `PROJECT_STATUS.md` for what is implemented and what still requires a real cluster. Do not mark cluster-dependent acceptance criteria as passed until you run them and save evidence.
