# Project Status

## Implemented in this repository
- React/Vite storefront source and API integration.
- Express API with PostgreSQL schema, health/readiness/metrics endpoints, orders and products routes.
- PostgreSQL polling worker with retry behavior.
- Dockerfiles and local Docker Compose stack.
- Helm chart with frontend/API/worker Deployments, PostgreSQL StatefulSet/PVC, Services, HPA, PDBs, CronJob, Gateway API HTTPRoute, NetworkPolicies, ServiceAccounts and Helm test.
- Gateway API and cert-manager example manifests.
- Prometheus alert rules, Grafana provisioning/dashboard, OpenTelemetry Collector and Tempo/Loki example configuration.
- GitHub Actions workflows, k6 load test, docs and runbook.

## Not verified in this environment
- Docker image builds or container runtime behavior.
- kind cluster installation and scheduling.
- Envoy Gateway controller compatibility and actual weighted routing.
- TLS issuance and browser trust.
- HPA scale-out/scale-in under load.
- node drain and database persistence under node failure.
- NetworkPolicy enforcement (requires a policy-capable CNI).
- Grafana alert firing, log ingestion and trace lookup.
- Helm test and rollback against a live cluster.

## Next action
Follow `docs/deployment-guide.md` on Windows 11. Append actual command output and evidence to `docs/testing-report.md`.
