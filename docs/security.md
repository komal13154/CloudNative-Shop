# Security design

- Application Pods are configured to run non-root, drop all Linux capabilities, disable privilege escalation, and use RuntimeDefault seccomp.
- Frontend uses a read-only root filesystem. API and worker may need writable temporary storage depending on runtime libraries; add an explicit `emptyDir` mount and keep root read-only before enabling it.
- The app namespace should be created with Pod Security Admission `restricted` labels.
- NetworkPolicies implement a default-deny ingress/egress baseline plus narrow ingress paths. NetworkPolicy behavior requires a CNI that enforces policies (kind's default networking alone may not enforce all policies).
- Database password in `values.yaml` is a local demonstration default only. Override it and move to External Secrets Operator or Sealed Secrets for a shared environment.
- CI runs Trivy filesystem scanning. The image workflow scans images after publishing only if the workflow is extended with an image scan step; add that gate before production release.
- Use pinned image digests for production. The starter chart uses tags for local build convenience; replace tags with verified SHA256 digests before production.
- The self-signed local certificate is not a public trust chain.
