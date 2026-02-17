import { HttpParams } from '@angular/common/http';
import { LookupConfig } from '../lookup-config';
import { Contractor } from '../data-access/lookup.models';

/**
 * Concrete LookupConfig for the Contractor entity.
 *
 * Provide this via { provide: LOOKUP_CONFIG, useValue: CONTRACTOR_LOOKUP_CONFIG }
 * in the parent component's providers array to configure the lookup for contractors.
 */
export const CONTRACTOR_LOOKUP_CONFIG: LookupConfig<Contractor> = {
  placeholder: 'Search contractors',
  icon: 'person',

  displayTitle: (item) => `${item.lastName}, ${item.firstName}`,
  displaySubtitle: (item) => `${item.specialty} \u00B7 ${item.phone}`,
  displaySelected: (item) => `${item.lastName}, ${item.firstName}`,

  getCursor: (item) => item.lastName.toLowerCase(),

  search: (http, params) => {
    const name = params.cursor ?? params.term;
    const httpParams = new HttpParams().set('name', name);
    return http.get<any>('/api/contractors', { params: httpParams });
  },
};
