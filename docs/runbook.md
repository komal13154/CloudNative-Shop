# Operations runbook

## API not ready
1. `kubectl get pods -n app`
2. `kubectl describe pod <pod> -n app`
3. `kubectl logs deployment/cloudnative-shop-api -n app`
4. Check PostgreSQL: `kubectl get pod -l app=cloudnative-shop-postgres -n app`
5. Check secret and endpoint: `kubectl get secret cloudnative-shop-database -n app`

## Worker backlog
- Inspect pending/processing orders in PostgreSQL.
- Check worker logs and DB connectivity.
- Avoid manually changing order state unless the incident procedure authorizes it.

## Roll back
```powershell
helm history cloudnative-shop -n app
helm rollback cloudnative-shop <REVISION> -n app
kubectl rollout status deployment/cloudnative-shop-api -n app
```

## Database recovery
- Confirm PVC is Bound and attached.
- Do not delete the PVC during Pod recovery.
- Verify order rows after the PostgreSQL Pod is recreated.
- Take a backup before destructive maintenance.
