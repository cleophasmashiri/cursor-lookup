# Lookup Component

This project was generated with [Angular CLI](https://github.com/angular/angular-cli) version 17.3.17.

## Development server

Run `ng serve` for a dev server. Navigate to `http://localhost:4200/`. The application will automatically reload if you change any of the source files.

## Code scaffolding

Run `ng generate component component-name` to generate a new component. You can also use `ng generate directive|pipe|service|class|guard|interface|enum|module`.

## Build

Run `ng build` to build the project. The build artifacts will be stored in the `dist/` directory.

## Running unit tests

Run `ng test` to execute the unit tests via [Karma](https://karma-runner.github.io).

## Running end-to-end tests

Run `ng e2e` to execute the end-to-end tests via a platform of your choice. To use this command, you need to first add a package that implements end-to-end testing capabilities.

## Further help

To get more help on the Angular CLI use `ng help` or go check out the [Angular CLI Overview and Command Reference](https://angular.io/cli) page.


A generic, reusable search-with-infinite-scroll component built with Angular 17+, Angular Material, NgRx, and CDK Virtual Scroll.

## Architecture

```
src/app/lookup/
├── component/
│   └── lookup.component.ts      # Generic UI — knows nothing about entity types
├── configs/
│   └── contractor-lookup.config.ts  # Contractor-specific configuration
├── data-access/
│   ├── lookup.actions.ts         # NgRx actions (entity-agnostic)
│   ├── lookup.effects.ts         # NgRx effects (search + loadMore)
│   ├── lookup.facade.ts          # Facade abstracting all store interactions
│   ├── lookup.models.ts          # LookupItem, LookupResponse, Contractor
│   ├── lookup.reducer.ts         # NgRx reducer with EntityAdapter
│   ├── lookup.selectors.ts       # NgRx selectors + combined view model
│   └── lookup.service.ts         # HTTP service delegating to config
└── lookup-config.ts              # LookupConfig<T> interface + InjectionToken
```

## How It Works

The component is configured via a `LookupConfig<T>` injection token. The parent component provides three things:

1. **LOOKUP_CONFIG** — display functions, icon, placeholder, API call, cursor logic
2. **LookupFacade** — thin wrapper over NgRx store (dispatch + select)
3. **LookupService** — delegates HTTP calls to the config's `search()` function

The `LookupComponent` itself has zero knowledge of NgRx or the entity type. It interacts exclusively with the facade and reads display instructions from the config.

## Usage

### 1. Define a config for your entity type

```typescript
import { LookupConfig } from './lookup/lookup-config';
import { HttpParams } from '@angular/common/http';

interface Product {
  id: string;
  name: string;
  category: string;
  price: number;
}

export const PRODUCT_LOOKUP_CONFIG: LookupConfig<Product> = {
  placeholder: 'Search products',
  icon: 'inventory_2',
  displayTitle: (item) => item.name,
  displaySubtitle: (item) => `${item.category} · R${item.price}`,
  displaySelected: (item) => item.name,
  getCursor: (item) => item.name.toLowerCase(),
  search: (http, params) => {
    const q = params.cursor ?? params.term;
    const httpParams = new HttpParams().set('q', q);
    return http.get<any>('/api/products', { params: httpParams });
  },
};
```

### 2. Provide config + services in the parent component

```typescript
import { Component } from '@angular/core';
import { LookupComponent, LOOKUP_CONFIG, LookupFacade } from './lookup';
import { LookupService } from './lookup/data-access/lookup.service';
import { PRODUCT_LOOKUP_CONFIG } from './product-lookup.config';

@Component({
  selector: 'app-product-page',
  standalone: true,
  imports: [LookupComponent],
  providers: [
    { provide: LOOKUP_CONFIG, useValue: PRODUCT_LOOKUP_CONFIG },
    LookupFacade,
    LookupService,
  ],
  template: `
    <app-lookup (itemSelected)="onSelected($any($event))"></app-lookup>
  `,
})
export class ProductPageComponent {
  onSelected(product: Product): void {
    console.log('Selected:', product);
  }
}
```

### 3. Register NgRx store (once in app.config.ts)

```typescript
import { lookupFeature } from './lookup';
import * as lookupEffects from './lookup/data-access/lookup.effects';

export const appConfig: ApplicationConfig = {
  providers: [
    provideStore({ [lookupFeature.name]: lookupFeature.reducer }),
    provideEffects(lookupEffects),
    // ...other providers
  ],
};
```

## LookupConfig Interface

| Property | Type | Description |
|---|---|---|
| `placeholder` | `string` | Label for the search input |
| `icon` | `string` | Material icon name for each list item |
| `displayTitle` | `(item: T) => string` | Primary text line |
| `displaySubtitle` | `(item: T) => string` | Secondary text line |
| `displaySelected` | `(item: T) => string` | Text shown in input after selection |
| `getCursor` | `(item: T) => string` | Derives cursor from the last item for pagination |
| `search` | `(http, params) => Observable` | Performs the HTTP call with endpoint and params |

## LookupFacade API

| Member | Description |
|---|---|
| `vm$` | Observable of `{ items, loading, hasMore, error, selectedItem }` |
| `search(term)` | Dispatch a new search |
| `loadMore()` | Dispatch next-page request |
| `selectItem(item)` | Dispatch item selection |
| `clear()` | Reset state |

## Features

- **Infinite scroll** — automatically loads next page when scrolling to the bottom
- **Cursor-based pagination** — cursor derived from last item via `getCursor()`
- **YouTube-style loading bar** — 2px red bar fixed at page top during API calls
- **CDK Virtual Scroll** — renders only visible rows for performance
- **OnPush change detection** — efficient rendering via `markForCheck()`
- **Search on Enter/click only** — no API calls on every keystroke

## API Contract

The API endpoint must return:

```json
{
  "items": [...],
  "hasMore": true
}
```

Where `items` is an array of objects with at least an `id: string` field, and `hasMore` indicates whether more pages exist.

## Running the Contractor Example

```bash
# Terminal 1 — Express API server
npm run api

# Terminal 2 — Angular dev server (proxies /api to localhost:3000)
npx ng serve
```

Open http://localhost:4200 and search for a contractor name.
