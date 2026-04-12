# UserGalery

This project was generated using [Angular CLI](https://github.com/angular/angular-cli) version 21.0.5.

## Development server

To start a local development server, run:

```bash
ng serve
```

Once the server is running, open your browser and navigate to `http://localhost:4200/`. The application will automatically reload whenever you modify any of the source files.

## Code scaffolding

Angular CLI includes powerful code scaffolding tools. To generate a new component, run:

```bash
ng generate component component-name
```

For a complete list of available schematics (such as `components`, `directives`, or `pipes`), run:

```bash
ng generate --help
```

## Building

To build the project run:

```bash
ng build
```

This will compile your project and store the build artifacts in the `dist/` directory. By default, the production build optimizes your application for performance and speed.

## Running unit tests

To execute unit tests with the [Vitest](https://vitest.dev/) test runner, use the following command:

```bash
ng test
```

## Running end-to-end tests

For end-to-end (e2e) testing, run:

```bash
ng e2e
```

Angular CLI does not come with an end-to-end testing framework by default. You can choose one that suits your needs.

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

## Known Limitations

Task 03: 
- In the user-detail view, photos for individual albums may not load correctly because the external image service used for the thumbnail URLs (e.g. `https://via.placeholder.com/150/92c952`) is not reliably reachable.

## Additional Resources

For more information on using the Angular CLI, including detailed command references, visit the [Angular CLI Overview and Command Reference](https://angular.dev/tools/cli) page.
