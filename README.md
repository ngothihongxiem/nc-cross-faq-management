# nc-cross-faq-management

The management app of 管理部横断FAQ: where the FAQs are edited and maintained and where people get
their roles. Nuxt 4 with server-side rendering, Japanese only. For now, locally: the FAQ list with
search, filters and paging, and each FAQ's page with its versions, read from the backend.

## Run it

Node 24.x from 24.22.1 (`.nvmrc`, `engines`) and pnpm 11.22.0 (`packageManager`); an older Node or
Node 25 is refused.

```bash
make install   # the dependencies (after make audit)
make dev       # http://localhost:8200 with hot reload
```

It reads the backend's admin API at `http://localhost:8100` (`NUXT_BACKEND_URL` to change it):
start the backend with `make api` there, which turns that API on. Only the app's server routes
call the backend, never the browser.

| Target | Does |
|---|---|
| `make install` | Install the dependencies |
| `make dev` | Start the app with hot reload on port 8200 |
| `make build` | Build for production into `.output/` |
| `make preview` | Serve that build on port 8200 |
| `make test` | Vitest |
| `make check` | Type check (`vue-tsc`) |
| `make lint` | oxlint |
| `make audit` | Check the locked dependencies for known vulnerabilities |
| `make api-types` | Regenerate `server/types/backend.d.ts` from the running local backend |

| `make image` | Build the Cloud Run image (`linux/amd64`), `IMAGE=…` to name it |
| `make image-run` | Run that image on port 8200, against the backend on the host's 8100 |

To add or upgrade a package: change only the lock (`pnpm add --lockfile-only …`), `make audit`,
then `make install`.

## Deploy to Cloud Run

The `Dockerfile` builds the app with the pinned Node and pnpm and serves `.output/` with Node on
`PORT` (8080), as the `node` user; the image holds no `node_modules`. The service sits behind
IAP, which is its sign-in.

| Setting | Is |
|---|---|
| `NUXT_BACKEND_URL` | The backend's Cloud Run URL |
| `NUXT_BACKEND_AUDIENCE` | An OAuth client id on the backend IAP's programmatic-access allowlist: the app's own client, or the extension's, which is already there (IAP's own Google-managed client does not work). With it, every backend call carries the app's ID token (from Cloud Run's metadata server, reused for 50 minutes) and forwards the user's IAP assertion as `x-faq-user-assertion`. Empty locally: neither is sent |
| `DOTENV_PATH` | A `.env` file (`KEY=value` lines) Node loads at start; it must exist. Unset: `/opt/neo/cross-faq/secrets/env`, read if it is there, so a Secret Manager secret mounted there needs no other setting. A variable set on the service wins over the file |

On Cloud Run the app stops at start, naming what is missing and the file it read, when
`NUXT_BACKEND_URL` or `NUXT_BACKEND_AUDIENCE` is not set. The settings can live in one secret,
mounted as the default file:

```bash
# Once: the file holds the two NUXT_ settings as KEY=value lines (not YAML)
gcloud secrets create management-env \
  --data-file "$NEO_ENV/cross-faq/ENV/management/management_env"
gcloud secrets add-iam-policy-binding management-env \
  --member serviceAccount:faq-management@PROJECT.iam.gserviceaccount.com \
  --role roles/secretmanager.secretAccessor
# A change later: gcloud secrets versions add management-env --data-file …, then a new revision
```

Then deploy with `--set-secrets=/opt/neo/cross-faq/secrets/env=management-env:latest` (below);
mounted elsewhere, also set `DOTENV_PATH` to that file. When the app gets no answer from the
backend, its log says `backend unreachable` with the host it called.

**Who opens the app:** behind IAP, each page and `/api` request is logged as
`access <email> <method> <path>` (IAP's `x-goog-authenticated-user-email`; never the query or a
static file; nothing locally). A page opened in the browser logs itself and the `/api` calls it
makes. To read them:
`gcloud logging read 'resource.labels.service_name="SERVICE" AND textPayload:"access "' --freshness 1d`.

The backend must itself be behind IAP; it needs `FAQ_ADMIN_API=on` and
`FAQ_MANAGEMENT_SERVICE_ACCOUNT` set to this app's service account, and then lets the admin API
answer only that account, for a signed-in user. Without IAP in front of the backend, every admin
call is refused (`403`).

Deployed by the owner, in the backend's project and region (`asia-northeast1`). `make audit`
first; replace `PROJECT`, `PROJECT_NUMBER`, `REPO`, `TAG`, `BACKEND_URL`, `BACKEND_SERVICE`,
`CLIENT_ID` and `GROUP`:

```bash
# Once: the app's own service account, with no roles
gcloud iam service-accounts create faq-management --display-name "nc-cross-faq-management"

# Build and push (or: gcloud builds submit --tag …)
make image IMAGE=asia-northeast1-docker.pkg.dev/PROJECT/REPO/nc-cross-faq-management:TAG
docker push asia-northeast1-docker.pkg.dev/PROJECT/REPO/nc-cross-faq-management:TAG

# Deploy behind IAP
gcloud run deploy nc-cross-faq-management \
  --image asia-northeast1-docker.pkg.dev/PROJECT/REPO/nc-cross-faq-management:TAG \
  --region asia-northeast1 \
  --service-account faq-management@PROJECT.iam.gserviceaccount.com \
  --no-allow-unauthenticated --iap \
  --set-secrets=/opt/neo/cross-faq/secrets/env=management-env:latest

# Once: IAP may call the service, and who may open the app
gcloud run services add-iam-policy-binding nc-cross-faq-management --region asia-northeast1 \
  --member serviceAccount:service-PROJECT_NUMBER@gcp-sa-iap.iam.gserviceaccount.com \
  --role roles/run.invoker
gcloud iap web add-iam-policy-binding --resource-type cloud-run \
  --service nc-cross-faq-management --region asia-northeast1 \
  --member group:GROUP --role roles/iap.httpsResourceAccessor

# Once: the app may pass the backend's IAP, and the backend trusts it
gcloud iap web add-iam-policy-binding --resource-type cloud-run \
  --service BACKEND_SERVICE --region asia-northeast1 \
  --member serviceAccount:faq-management@PROJECT.iam.gserviceaccount.com \
  --role roles/iap.httpsResourceAccessor
gcloud run services update BACKEND_SERVICE --region asia-northeast1 \
  --update-env-vars FAQ_ADMIN_API=on,FAQ_MANAGEMENT_SERVICE_ACCOUNT=faq-management@PROJECT.iam.gserviceaccount.com
```

If the backend's IAP was set up another way (a load balancer), set this one up the same way.

After the first deploy, open the FAQ list. If it shows an error, the app's log says
`backend refused the call` with the status, or `ID token failed` when the app could not get its
token. Both IAP and the backend can refuse; the backend's log says `admin API refused reason=…`
or `admin API not signed in reason=…` only when it was the backend:

- `403` from IAP: the binding for `faq-management` on the backend is missing.
- `403` from the backend: `FAQ_MANAGEMENT_SERVICE_ACCOUNT` is not this app's account.
- `401` from IAP: `NUXT_BACKEND_AUDIENCE` is not on the backend IAP's allowlist.
- `401` from the backend: the user's assertion did not arrive (IAP did not pass
  `x-faq-user-assertion` through).

## Layout of `src/`

| Folder | Holds |
|---|---|
| `pages/` | One file per screen (`faqs/index.vue` the list, `faqs/[id].vue` one FAQ, `users/`); `/` opens the FAQ list |
| `layouts/default.vue` | The header on top, the side menu on the left, the page beside it |
| `components/` | By feature: `layout/` (header, side menu), `common/` (page heading), `faq/` (filters, table, state, pager) |
| `utils/` | Plain logic with a `*.test.ts` beside each: the menu, the page title, the error page's words, the FAQ views' labels and dates |
| `assets/styles/main.css` | The only source of colours and sizes (light and dark); components read them in scoped styles |
| `error.vue` | 404 and other errors, in Japanese |

Beside `src/`: `server/` holds the routes the pages call (`api/`), which call the backend
(`utils/backend.ts`, typed by `types/backend.d.ts`); `shared/` holds what both sides use, such as
the FAQ list's query rules.

Logic stays in `utils/` (and later `composables/`) so tests run in plain Node without Nuxt.

## Security pins

`pnpm-workspace.yaml` overrides glob and minimatch to fixed versions, and patches deepmerge 4.3.1
(`patches/`), which has no fixed release; drop each when its parents move on.
