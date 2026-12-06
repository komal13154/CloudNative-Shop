# Troubleshooting

- **ImagePullBackOff:** confirm image repository/tag and `kind load docker-image`; check `imagePullPolicy`.
- **API readiness fails:** verify `DATABASE_URL`, PostgreSQL Pod, Secret, and DB service DNS.
- **HPA shows unknown:** install Metrics Server and check `kubectl top pods -n app`.
- **HTTPRoute not accepted:** confirm Gateway API CRDs, GatewayClass, controller status and cross-namespace reference permissions.
- **Certificate not ready:** inspect `kubectl describe certificate -n infra` and Issuer events.
- **NetworkPolicy blocks required traffic:** verify CNI policy enforcement and labels/ports.
- **Pod rejected by restricted PSA:** inspect events; do not weaken namespace policy without understanding the violation.
