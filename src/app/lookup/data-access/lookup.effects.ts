import { inject } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { Store } from '@ngrx/store';
import { of } from 'rxjs';
import { catchError, map, switchMap, withLatestFrom, filter, tap } from 'rxjs/operators';
import { LookupActions } from './lookup.actions';
import { selectCursor, selectCurrentTerm, selectLoading, selectHasMore } from './lookup.selectors';
import { LookupService } from './lookup.service';
import { LOOKUP_CONFIG } from '../lookup-config';

/**
 * searchEffect — handles the initial search when the user presses Enter or clicks Search.
 * Injects LOOKUP_CONFIG to compute the cursor from the last item via config.getCursor().
 */
export const searchEffect = createEffect(
  (
    actions$ = inject(Actions),
    lookupService = inject(LookupService),
    config = inject(LOOKUP_CONFIG),
  ) => {
    return actions$.pipe(
      ofType(LookupActions.search),
      filter(({ term }) => term.trim().length > 0),
      switchMap(({ term }) =>
        lookupService.search({ term, cursor: null }).pipe(
          map((response) => {
            const lastItem = response.items[response.items.length - 1];
            const cursor = lastItem ? config.getCursor(lastItem) : null;
            return LookupActions.searchSuccess({ response, isLoadMore: false, cursor });
          }),
          catchError((error) =>
            of(LookupActions.searchFailure({ error: error.message ?? 'Search failed' })),
          ),
        ),
      ),
    );
  },
  { functional: true },
);

/**
 * loadMoreEffect — handles infinite-scroll pagination.
 *
 * The [Lookup] Load More reducer intentionally does NOT set loading=true.
 * This effect dispatches SetLoading via tap() AFTER the guard passes,
 * preventing the race condition where the reducer would set loading=true
 * before the effect's withLatestFrom(selectLoading) could read the old value.
 */
export const loadMoreEffect = createEffect(
  (
    actions$ = inject(Actions),
    store = inject(Store),
    lookupService = inject(LookupService),
    config = inject(LOOKUP_CONFIG),
  ) => {
    return actions$.pipe(
      ofType(LookupActions.loadMore),
      withLatestFrom(
        store.select(selectCurrentTerm),
        store.select(selectCursor),
        store.select(selectLoading),
        store.select(selectHasMore),
      ),
      filter(([, , , loading, hasMore]) => !loading && hasMore),
      tap(() => store.dispatch(LookupActions.setLoading())),
      switchMap(([, term, cursor]) =>
        lookupService.search({ term, cursor }).pipe(
          map((response) => {
            const lastItem = response.items[response.items.length - 1];
            const newCursor = lastItem ? config.getCursor(lastItem) : null;
            return LookupActions.searchSuccess({ response, isLoadMore: true, cursor: newCursor });
          }),
          catchError((error) =>
            of(LookupActions.searchFailure({ error: error.message ?? 'Load more failed' })),
          ),
        ),
      ),
    );
  },
  { functional: true },
);
