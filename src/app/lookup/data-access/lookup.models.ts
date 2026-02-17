// ── Generic interfaces ───────────────────────────────────────────────────────

/** Minimum shape any entity must satisfy to work with the lookup component. */
export interface LookupItem {
  id: string;
  [key: string]: any;
}

/**
 * Generic API response shape.
 * - items:   up to 10 entities for the current page
 * - hasMore: true if additional pages exist beyond this one
 */
export interface LookupResponse<T extends LookupItem = LookupItem> {
  items: T[];
  hasMore: boolean;
}

/**
 * Parameters passed from the NgRx effect to the LookupService.
 * - term:   the original search string entered by the user
 * - cursor: value derived from the last item of the previous page,
 *           or null for the first page
 */
export interface LookupSearchParams {
  term: string;
  cursor: string | null;
}

// ── Contractor-specific interfaces (concrete use case) ───────────────────────

/**
 * Represents a single contractor record returned by the API.
 * The data is pre-sorted alphabetically by lastName in the JSON source file.
 */
export interface Contractor extends LookupItem {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  specialty: string;
}
