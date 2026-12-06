# Testing report

**Status at ZIP creation: source-level tests have not been executed in this environment. Cluster-dependent tests are NOT RUN.**

| Test | Command / evidence | Status |
|---|---|---|
| API unit/smoke tests | `cd api; npm install; npm test` | Not run here |
| Docker builds | `docker build ...` | Not run |
| Helm lint/render | `helm lint`, `helm template` | Not run |
| Helm test | `helm test cloudnative-shop -n app` | Not run |
| PostgreSQL persistence | Delete DB Pod; verify known order remains | Not run |
| HPA scale out/in | k6 + `kubectl get hpa -w` | Not run |
| Canary weights | Send requests and inspect backend distribution | Not run |
| Node drain | `kubectl drain` / `uncordon` | Not run |
| NetworkPolicy deny | Attempt forbidden connection | Not run |
| Grafana trace/alert | Query Tempo and induce 5xx | Not run |
| Helm rollback | Deploy broken image then rollback | Not run |

Append date, environment, exact command, output, and screenshot path for each executed test. Only change status to PASS with evidence.
