# Consolidated repository structure

```
mayport-group/
  frontend/
    src/
      app/
      features/
      components/
      lib/
    public/
    tests/
    package.json
    pnpm-lock.yaml
  backend/
    accounts/
    business/
    mayport_backend/
    manage.py
    requirements.txt
  docs/architecture/
  .github/workflows/
```

The apps have independent dependencies, build roots and environment configuration. Existing corporate feature folders and assets are preserved without flattening. Django owns all runtime business persistence. Legacy schema evidence remains until formal migration acceptance.
