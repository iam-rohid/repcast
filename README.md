# AI Fitness Tracker

## Supabase

### Initial setup

Pull schema from linked prod into local instance:

```bash
supabase db pull
supabase db reset
```

### Making schema changes

**Option A — Make changes in Studio, then diff:**

```bash
supabase db diff -f your_migration_name  # generates migration file from local changes
supabase db push                          # push to prod when ready
```

**Option B — Write migrations by hand:**

```bash
supabase migration new your_migration_name  # creates an empty migration file
# edit the generated file in supabase/migrations/
supabase migration up                       # apply new migrations locally
supabase db push                            # push to prod when ready
```

> Use `supabase db reset` instead of `migration up` to replay all migrations from scratch.
