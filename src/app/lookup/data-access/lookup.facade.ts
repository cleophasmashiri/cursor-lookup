import { inject, Injectable } from '@angular/core';
import { Store } from '@ngrx/store';
import { Observable } from 'rxjs';
import { LookupActions } from './lookup.actions';
import { selectLookupViewModel } from './lookup.selectors';
import { LookupItem } from './lookup.models';

/** View model shape exposed by the facade. */
export interface LookupViewModel {
  items: LookupItem[];
  loading: boolean;
  hasMore: boolean;
  error: string | null;
  selectedItem: LookupItem | null;
}

/**
 * LookupFacade — abstracts all NgRx store interactions for the lookup feature.
 *
 * The component interacts exclusively with this facade instead of
 * importing Store, actions, or selectors directly. This keeps the
 * component decoupled from the state management implementation.
 */
@Injectable()
export class LookupFacade {
  private readonly store = inject(Store);

  /** Combined view model observable — the only thing the component subscribes to. */
  readonly vm$: Observable<LookupViewModel> = this.store.select(selectLookupViewModel);

  /** Dispatch a search for the given term (first page). */
  search(term: string): void {
    this.store.dispatch(LookupActions.search({ term }));
  }

  /** Dispatch a load-more request (next page via cursor). */
  loadMore(): void {
    this.store.dispatch(LookupActions.loadMore());
  }

  /** Dispatch item selection. */
  selectItem(item: LookupItem): void {
    this.store.dispatch(LookupActions.selectItem({ item }));
  }

  /** Reset the lookup state. */
  clear(): void {
    this.store.dispatch(LookupActions.clear());
  }
}
