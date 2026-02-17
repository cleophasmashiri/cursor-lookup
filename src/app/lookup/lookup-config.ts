import { InjectionToken } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { LookupItem, LookupResponse, LookupSearchParams } from './data-access/lookup.models';

/**
 * Configuration interface that makes the lookup component generic.
 * Each entity type (contractors, locations, products, etc.) provides
 * its own LookupConfig via the LOOKUP_CONFIG injection token.
 *
 * The parent component supplies this config in its `providers` array,
 * and the lookup component uses it for display, API calls, and pagination.
 */
export interface LookupConfig<T extends LookupItem = LookupItem> {
  /** Placeholder/label text for the search input (e.g. "Search contractors"). */
  placeholder: string;

  /** Material icon name shown next to each item (e.g. "person", "business"). */
  icon: string;

  /** Extracts the primary display line from an item (e.g. "LastName, FirstName"). */
  displayTitle: (item: T) => string;

  /** Extracts the secondary display line (e.g. "Specialty · Phone"). */
  displaySubtitle: (item: T) => string;

  /** Extracts the text to show in the input field after an item is selected. */
  displaySelected: (item: T) => string;

  /**
   * Extracts the cursor value from the last item in a page.
   * This value is sent as a query parameter for the next page request.
   * (e.g. item => item.lastName.toLowerCase())
   */
  getCursor: (item: T) => string;

  /**
   * Performs the actual HTTP search call.
   * Receives HttpClient and search params, returns the paginated response.
   * This lets each entity type define its own endpoint and parameter mapping.
   */
  search: (http: HttpClient, params: LookupSearchParams) => Observable<LookupResponse<T>>;
}

/**
 * Injection token for providing a LookupConfig to the lookup component.
 * Supplied by the parent component's `providers` array.
 */
export const LOOKUP_CONFIG = new InjectionToken<LookupConfig>('LOOKUP_CONFIG');
