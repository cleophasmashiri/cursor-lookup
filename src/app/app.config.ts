import { ApplicationConfig } from '@angular/core';
import { provideRouter } from '@angular/router';
import { provideHttpClient } from '@angular/common/http';
import { provideAnimationsAsync } from '@angular/platform-browser/animations/async';
import { provideStore } from '@ngrx/store';
import { provideEffects } from '@ngrx/effects';

import { routes } from './app.routes';
import { lookupFeature } from './lookup/data-access';
import { LookupService } from './lookup/data-access/lookup.service';
import { LOOKUP_CONFIG } from './lookup/lookup-config';
import { CONTRACTOR_LOOKUP_CONFIG } from './lookup/configs/contractor-lookup.config';
import * as lookupEffects from './lookup/data-access/lookup.effects';

/**
 * Application-level providers (standalone Angular — no NgModules).
 *
 * LOOKUP_CONFIG and LookupService are provided here because NgRx effects
 * are registered globally via provideEffects and resolve dependencies
 * from the root injector. The effects inject LOOKUP_CONFIG (for getCursor)
 * and LookupService (for API calls), so both must be available at root level.
 *
 * Parent components can still override LOOKUP_CONFIG in their own providers
 * to configure the facade and component for a different entity type.
 */
export const appConfig: ApplicationConfig = {
  providers: [
    provideRouter(routes),
    provideHttpClient(),
    provideAnimationsAsync(),
    provideStore({ [lookupFeature.name]: lookupFeature.reducer }),
    provideEffects(lookupEffects),
    { provide: LOOKUP_CONFIG, useValue: CONTRACTOR_LOOKUP_CONFIG },
    LookupService,
  ],
};
