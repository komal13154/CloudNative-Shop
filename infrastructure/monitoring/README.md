# Monitoring installation

Install the community kube-prometheus-stack and Loki/Tempo charts in `monitoring` using their upstream Helm repositories. Chart versions should be pinned by the operator at install time and checked against the Kubernetes version. Then apply the configuration in `observability/`.

Example starting point:
```powershell
helm repo add prometheus-community https://prometheus-community.github.io/helm-charts
helm repo update
helm upgrade --install kube-prometheus-stack prometheus-community/kube-prometheus-stack -n monitoring --create-namespace
```

Tempo and Loki deployment values are intentionally kept as separately managed upstream charts: their storage and retention settings depend on available local disk. Configure Prometheus scrape discovery for the API Service before expecting metrics.
