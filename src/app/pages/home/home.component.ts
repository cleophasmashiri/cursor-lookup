import { ChangeDetectionStrategy, Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatCardModule } from '@angular/material/card';
import { LookupComponent, Contractor, LOOKUP_CONFIG, LookupFacade } from '../../lookup';
import { LookupService } from '../../lookup/data-access/lookup.service';
import { CONTRACTOR_LOOKUP_CONFIG } from '../../lookup/configs/contractor-lookup.config';

/**
 * HomeComponent — example usage page for the Contractor Lookup feature.
 *
 * Demonstrates how to configure the generic lookup component for contractors:
 *   1. Provide LOOKUP_CONFIG with the contractor-specific configuration
 *   2. Provide LookupFacade and LookupService (scoped to this component tree)
 *   3. Drop <app-lookup> and handle the (itemSelected) output
 */
@Component({
  selector: 'app-home',
  standalone: true,
  imports: [CommonModule, MatCardModule, LookupComponent],
  providers: [
    { provide: LOOKUP_CONFIG, useValue: CONTRACTOR_LOOKUP_CONFIG },
    LookupFacade,
    LookupService,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="home-container">
      <h1>Contractor Lookup</h1>
      <p class="subtitle">Search contractors by name or specialty</p>

      <app-lookup (itemSelected)="onContractorSelected($any($event))"></app-lookup>

      @if (selected) {
        <mat-card class="selected-card" appearance="outlined">
          <mat-card-header>
            <mat-card-title>{{ selected.lastName }}, {{ selected.firstName }}</mat-card-title>
          </mat-card-header>
          <mat-card-content>
            <p><strong>Specialty:</strong> {{ selected.specialty }}</p>
            <p><strong>Email:</strong> {{ selected.email }}</p>
            <p><strong>Phone:</strong> {{ selected.phone }}</p>
          </mat-card-content>
        </mat-card>
      }
    </div>
  `,
  styles: [`
    .home-container {
      padding: 48px 24px;
      max-width: 540px;
      margin: 0 auto;
    }

    h1 {
      font-weight: 400;
      margin-bottom: 4px;
    }

    .subtitle {
      color: #666;
      margin-bottom: 32px;
    }

    .selected-card {
      margin-top: 32px;
    }

    mat-card-content p {
      margin: 4px 0;
    }
  `],
})
export class HomeComponent {
  selected: Contractor | null = null;

  onContractorSelected(contractor: Contractor): void {
    this.selected = contractor;
  }
}
