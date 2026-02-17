import { createSelector } from '@ngrx/store';
import { lookupFeature, lookupAdapter } from './lookup.reducer';

const { selectLookupState } = lookupFeature;
const { selectAll, selectTotal } = lookupAdapter.getSelectors();

/** All items currently in the entity store. */
export const selectAllItems = createSelector(selectLookupState, selectAll);

/** Total number of items in the entity store. */
export const selectTotalItems = createSelector(selectLookupState, selectTotal);

/** True while an API call is in flight. */
export const selectLoading = createSelector(selectLookupState, (state) => state.loading);

/** True if the API indicated more pages exist. */
export const selectHasMore = createSelector(selectLookupState, (state) => state.hasMore);

/** Cursor value for the next page request. */
export const selectCursor = createSelector(selectLookupState, (state) => state.cursor);

/** The original search term the user entered. */
export const selectCurrentTerm = createSelector(selectLookupState, (state) => state.currentTerm);

/** Error message from a failed API call, or null. */
export const selectError = createSelector(selectLookupState, (state) => state.error);

/** The item the user clicked in the dropdown, or null. */
export const selectSelectedItem = createSelector(selectLookupState, (state) => state.selectedItem);

/**
 * Combined view model selector consumed by the LookupFacade.
 * Single subscription → single markForCheck() in OnPush components.
 */
export const selectLookupViewModel = createSelector(
  selectAllItems,
  selectLoading,
  selectHasMore,
  selectError,
  selectSelectedItem,
  (items, loading, hasMore, error, selectedItem) => ({
    items,
    loading,
    hasMore,
    error,
    selectedItem,
  })
);
