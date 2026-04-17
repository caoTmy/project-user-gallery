# UserGalery

This project was generated using [Angular CLI](https://github.com/angular/angular-cli) version 21.0.5.

## Getting Started

**Prerequisites**

- **Node.js** ≥ 20 (Angular 21 requires Node 20 or 22; Node 18.19+ is the minimum but 20 LTS is recommended)
- **npm** 11.6.2 — the exact version is pinned via `"packageManager": "npm@11.6.2"` in `package.json`; npm will warn if a different version is used
- **Angular CLI** 21 — install globally once: `npm install -g @angular/cli@21`

**Clone & install**

```bash
git clone <repository-url>
cd FAG-1775844726/user-galery   # the Angular workspace root is here, not the repo root
npm install                     # installs all dependencies from package-lock.json
```

> `node_modules/` is not committed. Do not skip `npm install`.

**Run the dev server**

```bash
npm start          # → ng serve, opens at http://localhost:4200
```

- The app redirects `http://localhost:4200/` → `/users` automatically.
- Hot module replacement is active; files are watched and the browser reloads on changes.
- No environment variables or `.env` files are required — the app talks directly to the public JSONPlaceholder API (`https://jsonplaceholder.typicode.com`).

**Run unit tests**

```bash
npm test           # → ng test, runs Vitest via @angular/build:unit-test
```

To run a single spec file:

```bash
ng test --include=src/app/path/to/file.spec.ts
```

**Run E2E tests**

```bash
npm run e2e        # → cypress run (headless)
```

Cypress must have its own browser binaries. On first use after `npm install`, run `npx cypress install` if the binaries are missing.

**Production build**

```bash
npm run build      # → ng build (production configuration by default)
```

Output lands in `dist/`. The production build enables output hashing and enforces size budgets (warning at 2 MB initial, error at 5 MB; component styles warn at 6 kB, error at 10 kB).

**Watch build (dev, no optimisation)**

```bash
npm run watch      # → ng build --watch --configuration development
```

Useful for integrating with a separate static server or inspecting unminified output with source maps.

---

## Tech Stack

- **Angular 21** — module-based (no standalone components)
- **TypeScript 5.9**
- **RxJS 7.8**
- **PrimeNG 21** + **PrimeIcons 7**
- **Tailwind CSS 4**
- **Vitest 4** — unit tests
- **Cypress 15** — E2E tests
- **JSONPlaceholder** — mock REST API (`https://jsonplaceholder.typicode.com`)

---

## Architecture & Workflow — Services

### Services overview

Each service has a single, non-overlapping responsibility — there is no redundancy between them.

| Service | Responsibility | Backing store |
|---|---|---|
| `UserService` | **Fetches** user lists and **individual users** from the API. Knows nothing about albums or photos. | JSONPlaceholder HTTP |
| `ResourceService` | Fetches and creates **album- and photo-related data**. Covers all resource endpoints that are not user-identity calls. | JSONPlaceholder HTTP |
| `AlbumStorageService` | Buffers albums that were **created in the current session**. Exists solely because JSONPlaceholder discards POST payloads after returning a fake response. | Browser `sessionStorage` |

`AlbumStorageService` has no HTTP calls at all — it is the local write side that the two HTTP services deliberately leave out.

### Album data flow: server + session storage merge

JSONPlaceholder accepts POST requests but **does not actually persist** them. To keep newly created albums visible within a session, the app uses two complementary services:

| Service | Source | Return type |
|---|---|---|
| `ResourceService.getAlbumsByUser(userId)` | HTTP — JSONPlaceholder API | `Observable<Album[]>` |
| `AlbumStorageService.getAlbumsForUser(userId)` | Browser `sessionStorage` | `Album[]` (synchronous) |

When a user selects another user, both sources are fetched and merged:

```ts
this.resourceService.getAlbumsByUser(user.id).subscribe(albums => {
  const stored = this.albumStorage.getAlbumsForUser(user.id);
  this.albums.set([...albums, ...stored]);
});
```

`AlbumStorageService` acts as a local write-through buffer: `addAlbum()` appends the new album to `sessionStorage` and updates the stored max ID so the next album gets an incremented ID without re-fetching the full list. The merge in `UserListComponent` ensures the UI always reflects both the server state and any albums created in the current session.

## Architecture & Workflow — Features

### Components under `features/users/`

All four components live inside the `UsersModule` and are declared there. None of them are standalone — they rely on the module to provide shared PrimeNG imports (`TableModule`, `DialogModule`, `GalleriaModule`, etc.) and on Angular's DI tree for services.

| Component | Selector | Role |
|---|---|---|
| `UserListComponent` | `app-user-list` | Entry point. Renders the user table, owns the album dialog, and coordinates child components. |
| `CreateAlbumComponent` | `app-create-album` | Inline form embedded inside the album dialog. Handles title input, ID resolution, API POST, and session-storage persistence. |
| `UserDetailComponent` | `app-user-detail` | Full-page detail view for a single album. Activated by the router, not by the parent component. |
| `FooterComponent` | `app-footer` | Purely presentational; displays the current year. |

#### How they interact

`UserListComponent` is the orchestrator of the list view. It fetches the user list as an `Observable<User[]>` via `UserService` and consumes it with the `async` pipe — no local signal needed because the list is never mutated after load.

When the user clicks a row, `openAlbums()` fires: it sets the `selectedUser` signal, triggers `ResourceService.getAlbumsByUser()`, merges the result with any session-stored albums from `AlbumStorageService`, and writes the combined array into the `albums` signal. The PrimeNG `Dialog` is controlled by the `dialogVisible` signal — no imperative `show()`/`hide()` calls.

Inside the open dialog, `UserListComponent` embeds `<app-create-album>` and passes the current user's ID as `@Input() userId`. The child component is entirely self-contained: it resolves the next album ID (from the session-storage max ID or, as a fallback, from a full album fetch), calls the API, persists to session storage, and emits the new album via `@Output() albumCreated`. The parent listens with `(albumCreated)="onAlbumCreated($event)"` and appends the album to its own `albums` signal — keeping the dialog list in sync without re-fetching.

Clicking an album card calls `navigateToAlbum(albumId)`, which uses `Router.navigate(['/users', user.id, 'albums', albumId])` to leave the list view entirely and hand control to `UserDetailComponent`.

`UserDetailComponent` is route-activated. It reads `userId` and `albumId` from `ActivatedRoute.snapshot.paramMap`, then fires a `forkJoin` to load the user, the album, and its photos in parallel. For session-stored albums (those that JSONPlaceholder returns 404 for), the album stream falls back to the local storage entry. The `photosWithMock` computed signal wraps each photo with a local fallback image URL, working around the unreliable external thumbnail service.

`FooterComponent` has no data dependencies and is included purely for layout — it renders a copyright line with the current year computed at instantiation time.

---

## Architecture & Workflow — Routing

### Route configuration

The app uses two levels of route configuration that together form the complete URL space.

**Level 1 — `AppRoutingModule` (root):**

```ts
const routes: Routes = [
  { path: 'users', loadChildren: () =>
      import('./features/users/users.module').then(m => m.UsersModule) },
  { path: '', redirectTo: 'users', pathMatch: 'full' },
];
```

`RouterModule.forRoot(routes)` registers these as the application's top-level routes. The empty-path redirect ensures that a bare `http://localhost:4200/` immediately forwards to `/users` before anything is rendered.

**Level 2 — `UsersModule` (child, lazy-loaded):**

```ts
const routes: Routes = [
  { path: '',                           component: UserListComponent },
  { path: ':userId/albums/:albumId',    component: UserDetailComponent },
];
```

`RouterModule.forChild(routes)` appends these routes under the `/users` prefix that the parent already matched. Because `UsersModule` is loaded via `loadChildren`, the browser only downloads its JavaScript bundle when the user first navigates to `/users` — not at application startup.

---

### Full navigation trace: `http://localhost:4200/users/1/albums/4`

```
Browser navigates to /users/1/albums/4
  │
  ├─ AppRoutingModule  →  prefix "users" matches
  │    Angular lazy-loads UsersModule (downloads chunk on first visit)
  │
  ├─ UsersModule routes  →  ":userId/albums/:albumId" matches
  │    userId  = 1
  │    albumId = 4
  │
  ├─ Router instantiates UserDetailComponent
  │    and projects it into the <router-outlet /> in app.html
  │
  └─ UserDetailComponent.ngOnInit()
       reads params from ActivatedRoute.snapshot.paramMap
       fires forkJoin({ user, album, photos })
       sets signals: user, album, photos, loading
       template renders album title + photo gallery
```

For the simpler case `http://localhost:4200/users`:

```
Browser navigates to /users
  │
  ├─ AppRoutingModule  →  prefix "users" matches, lazy-loads UsersModule
  │
  ├─ UsersModule routes  →  path '' (empty remainder) matches
  │
  ├─ Router instantiates UserListComponent
  │    and projects it into <router-outlet /> in app.html
  │
  └─ UserListComponent.ngOnInit()
       this.users$ = this.userService.getUsers()   ← Observable, async-pipe in template
       template renders user table
```

### Why lazy loading?

`UsersModule` is the only feature module in this application. Lazy loading it via `loadChildren` means the root bundle shipped to the browser contains only the Angular framework and the routing configuration — the entire feature code (components, PrimeNG modules, services) is deferred until actually needed. For a small app this matters little, but it follows the recommended Angular pattern and keeps the architecture ready for additional feature modules without any structural change to the root configuration.

### Why no guard or resolver?

Data loading is handled inside `ngOnInit` of each component rather than in a route resolver. This is a deliberate trade-off: the page appears immediately (with a loading indicator driven by the `loading` signal) instead of stalling navigation until the API responds. For the album detail view, `forkJoin` parallelises all three HTTP calls so the wait is bounded by the slowest of the three rather than their sum.

---

## Known Limitations

Task 03: 
- In the user-detail view, photos for individual albums may not load correctly because the external image service used for the thumbnail URLs (e.g. `https://via.placeholder.com/150/92c952`) is not reliably reachable.

Task 05: 
- unable to complete the Cypress test task due to time limitations.

