import { createActionGroup, emptyProps, props } from '@ngrx/store';
import { LookupItem, LookupResponse } from './lookup.models';

/**
 * All actions for the Lookup feature (entity-agnostic).
 *
 * Action flow:
 *   User types + presses Enter/clicks Search
 *     → [Lookup] Search { term }
 *     → effect calls API
 *     → [Lookup] Search Success { response, isLoadMore: false, cursor }
 *
 *   User scrolls to bottom of the list
 *     → [Lookup] Load More
 *     → effect guard passes (not loading, hasMore)
 *     → [Lookup] Set Loading
 *     → effect calls API with cursor
 *     → [Lookup] Search Success { response, isLoadMore: true, cursor }
 */
export const LookupActions = createActionGroup({
  source: 'Lookup',
  events: {
    /** Dispatched when the user presses Enter or clicks the Search button. */
    'Search': props<{ term: string }>(),

    /** Dispatched when the virtual scroll reaches the bottom of the list. */
    'Load More': emptyProps(),

    /**
     * Dispatched by the loadMore effect AFTER the guard passes (!loading && hasMore),
     * but BEFORE the HTTP call. This sets loading=true in the store so the
     * top loading bar appears and duplicate loadMore dispatches are blocked.
     *
     * Why not set loading in the loadMore reducer?
     * Because reducers run synchronously before effects. If loadMore's reducer
     * set loading=true, the effect's withLatestFrom(selectLoading) would always
     * read true, and the !loading guard would permanently block.
     */
    'Set Loading': emptyProps(),

    /**
     * Dispatched by effects on a successful API response.
     * - response:   the { items, hasMore } payload from the API
     * - isLoadMore: false = new search (replaces entities), true = next page (appends)
     * - cursor:     value derived from the last item via config.getCursor(),
     *               used as the pagination parameter for the next page
     */
    'Search Success': props<{ response: LookupResponse; isLoadMore: boolean; cursor: string | null }>(),

    /** Dispatched by effects when the API call fails. */
    'Search Failure': props<{ error: string }>(),

    /** Dispatched when the user clicks an item in the dropdown. */
    'Select Item': props<{ item: LookupItem }>(),

    /** Resets the entire lookup state back to initial values. */
    'Clear': emptyProps(),
  },
});
