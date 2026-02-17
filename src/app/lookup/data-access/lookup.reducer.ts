import { createFeature, createReducer, on } from '@ngrx/store';
import { EntityState, EntityAdapter, createEntityAdapter } from '@ngrx/entity';
import { LookupItem } from './lookup.models';
import { LookupActions } from './lookup.actions';

/**
 * Lookup feature state (entity-agnostic).
 * Extends NgRx EntityState which provides the normalised `ids[]` and `entities{}`
 * collections managed by the EntityAdapter below.
 */
export interface LookupState extends EntityState<LookupItem> {
  loading: boolean;
  hasMore: boolean;
  cursor: string | null;
  currentTerm: string;
  error: string | null;
  selectedItem: LookupItem | null;
}

/**
 * EntityAdapter for LookupItem entities.
 * No sortComparer — items maintain the order returned by the API.
 */
export const lookupAdapter: EntityAdapter<LookupItem> = createEntityAdapter<LookupItem>({
  selectId: (item) => item.id,
});

/** Initial state: empty entity collection with all flags reset. */
const initialState: LookupState = lookupAdapter.getInitialState({
  loading: false,
  hasMore: false,
  cursor: null,
  currentTerm: '',
  error: null,
  selectedItem: null,
});

/**
 * createFeature auto-generates the feature selector `selectLookupState`
 * and individual property selectors like `selectLoading`, `selectHasMore`, etc.
 */
export const lookupFeature = createFeature({
  name: 'lookup',
  reducer: createReducer(
    initialState,

    /**
     * New search: wipe all previous results and metadata.
     * Sets loading=true immediately so the top loading bar appears.
     */
    on(LookupActions.search, (state, { term }) =>
      lookupAdapter.removeAll({
        ...state,
        loading: true,
        currentTerm: term,
        cursor: null,
        hasMore: false,
        error: null,
        selectedItem: null,
      })
    ),

    /**
     * Load more: intentionally does NOT set loading=true.
     * The effect dispatches SetLoading after its guard passes.
     */
    on(LookupActions.loadMore, (state) => ({
      ...state,
      error: null,
    })),

    /** Set loading flag — dispatched by the loadMore effect after the guard passes. */
    on(LookupActions.setLoading, (state) => ({
      ...state,
      loading: true,
    })),

    /**
     * API responded successfully.
     * - cursor comes from the action payload (computed by the effect via config.getCursor)
     * - isLoadMore=false: replaces all entities via setAll
     * - isLoadMore=true:  appends entities via addMany
     */
    on(LookupActions.searchSuccess, (state, { response, isLoadMore, cursor }) => {
      const updatedState = {
        ...state,
        loading: false,
        hasMore: response.hasMore,
        cursor,
      };

      return isLoadMore
        ? lookupAdapter.addMany(response.items, updatedState)
        : lookupAdapter.setAll(response.items, updatedState);
    }),

    /** API call failed. Stop loading and store the error message. */
    on(LookupActions.searchFailure, (state, { error }) => ({
      ...state,
      loading: false,
      error,
    })),

    /** User clicked an item in the dropdown. Store the selection. */
    on(LookupActions.selectItem, (state, { item }) => ({
      ...state,
      selectedItem: item,
    })),

    /** Reset everything back to initial state. */
    on(LookupActions.clear, () => initialState),
  ),
});
