# Windows 11 deployment guide

## 1. Install/check prerequisites

Use Docker Desktop (Linux containers), Git, Node.js 20+, kubectl, kind and Helm 3.

```powershell
docker version
kubectl version --client
kind version
helm version
node --version
npm --version
```

## 2. Build local images

From repository root:
```powershell
docker build -t cloudnative-shop-api:1.0.0 ./api
docker build -t cloudnative-shop-worker:1.0.0 ./worker
docker build -t cloudnative-shop-frontend:1.0.0 ./frontend
```

Create cluster and load images:
```powershell
kind create cluster --config infrastructure/kind/kind-config.yaml
kind load docker-image cloudnative-shop-api:1.0.0 --name cloudnative-shop
kind load docker-image cloudnative-shop-worker:1.0.0 --name cloudnative-shop
kind load docker-image cloudnative-shop-frontend:1.0.0 --name cloudnative-shop
```

## 3. Install Gateway API CRDs and controllers

Install the Gateway API standard CRDs from the official Gateway API release that is compatible with your Envoy Gateway release. Install Envoy Gateway following its official Helm installation instructions. Do not assume the GatewayClass exists until `kubectl get gatewayclass` shows it.

Install cert-manager using its official Helm chart, then:
```powershell
kubectl apply -f infrastructure/security/app-namespace.yaml
kubectl create namespace infra --dry-run=client -o yaml | kubectl apply -f -
kubectl apply -f infrastructure/gateway/cert-manager.yaml
```

The self-signed issuer is for local testing only. Import/trust the generated certificate in your workstation browser if you need a warning-free HTTPS demo.

## 4. Deploy app

For a real deployment, override the example database password with a locally generated value. Do not commit it.

```powershell
$env:SHOP_DB_PASSWORD = [guid]::NewGuid().ToString("N")
helm upgrade --install cloudnative-shop ./charts/cloudnative-shop `
  --namespace app --create-namespace `
  -f ./charts/cloudnative-shop/values-dev.yaml `
  --set postgres.password=$env:SHOP_DB_PASSWORD
```

The sample chart uses local image names. If your image names differ, override each repository/tag in values. If using GHCR, configure imagePullSecrets for private images or make demo images public.

Check:
```powershell
kubectl get pods,svc,pvc -n app
kubectl rollout status deployment/cloudnative-shop-api -n app
kubectl logs deployment/cloudnative-shop-api -n app
```

## 5. Gateway and local DNS

Ensure the GatewayClass named `envoy` exists, then:
```powershell
kubectl apply -f infrastructure/gateway/cert-manager.yaml
kubectl get gateway,httproute -A
```

Map `shop.local` to `127.0.0.1` in `C:\Windows\System32\drivers\etc\hosts` using an elevated editor, and configure Envoy Gateway's service/NodePort or port-forward to reach the listener. The kind port mappings are prepared for 8080/8443, but the Envoy Gateway Service must be configured to use those ports. Verify with:
```powershell
curl.exe -k https://shop.local:8443/healthz
```

## 6. Tests and operational exercises

```powershell
helm lint ./charts/cloudnative-shop
helm template cloudnative-shop ./charts/cloudnative-shop -n app -f ./charts/cloudnative-shop/values-dev.yaml
helm test cloudnative-shop -n app
.\tests\smoke.ps1
kubectl get hpa -n app
kubectl top pods -n app
```

Install k6 locally and run:
```powershell
k6 run .\tests\k6\orders.js
```

For node drain, first confirm PostgreSQL storage is safe for the exercise and that another schedulable node is available:
```powershell
kubectl get nodes
kubectl drain <worker-node-name> --ignore-daemonsets --delete-emptydir-data
kubectl uncordon <worker-node-name>
```

Do not drain the only node hosting a single-replica stateful database without understanding the impact.

## 7. Evidence collection

Save terminal output and screenshots for:
- all Pods Ready
- PVC Bound
- health/readiness endpoints
- HPA before/during/after load
- weighted HTTPRoute and backend distribution
- database data surviving PostgreSQL Pod replacement
- node drain and recovery
- denied network connection
- Prometheus alert state
- trace visible in Grafana Tempo
- `helm history` before and after rollback

Update `docs/testing-report.md` with real outcomes. Never mark tests PASS based only on manifest creation.
