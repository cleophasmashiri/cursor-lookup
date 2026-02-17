import { inject, Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { LookupResponse, LookupSearchParams } from './lookup.models';
import { LOOKUP_CONFIG } from '../lookup-config';

/**
 * LookupService — delegates HTTP calls to the injected LookupConfig.
 *
 * NOT providedIn: 'root' — each usage context provides this service
 * alongside its own LOOKUP_CONFIG, so the config.search() function
 * determines which API endpoint and parameter mapping to use.
 */
@Injectable()
export class LookupService {
  private readonly http = inject(HttpClient);
  private readonly config = inject(LOOKUP_CONFIG);

  search(params: LookupSearchParams): Observable<LookupResponse> {
    return this.config.search(this.http, params);
  }
}
