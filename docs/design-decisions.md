# Design decisions and trade-offs

- PostgreSQL is used as both transactional storage and a simple durable work queue. `FOR UPDATE SKIP LOCKED` allows multiple workers to claim different jobs safely.
- A single repository and umbrella chart make the capstone reproducible; a larger organization might split service ownership and charts.
- kind keeps infrastructure free and local, but does not represent managed-cloud storage, load balancers, or multi-zone availability.
- Envoy Gateway and Gateway API provide portable routing primitives; controller-specific behavior still needs validation.
- Prometheus metrics, OTEL traces, and Loki logs are separate signals linked operationally through Grafana.
- A production system would add managed PostgreSQL or a database operator, backups/PITR, secret management, image signing/SBOM, policy admission, SLO-based progressive delivery, and a durable external queue if workload complexity required it.
