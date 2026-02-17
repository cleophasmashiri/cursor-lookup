import {
  AfterViewInit,
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  Component,
  EventEmitter,
  inject,
  OnDestroy,
  OnInit,
  Output,
  ViewChild,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Subject, filter, takeUntil } from 'rxjs';

import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatListModule } from '@angular/material/list';
import { CdkVirtualScrollViewport, ScrollingModule } from '@angular/cdk/scrolling';

import { LookupItem } from '../data-access/lookup.models';
import { LookupFacade, LookupViewModel } from '../data-access/lookup.facade';
import { LOOKUP_CONFIG } from '../lookup-config';

/**
 * LookupComponent — generic, reusable search with infinite scroll.
 *
 * This component is entity-agnostic. All display logic (title, subtitle,
 * icon, placeholder, selected text) is driven by the injected LookupConfig.
 * All NgRx interactions are handled by the injected LookupFacade.
 *
 * The parent component provides LOOKUP_CONFIG, LookupFacade, and LookupService
 * in its `providers` array to configure the lookup for a specific entity type.
 */
@Component({
  selector: 'app-lookup',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    MatFormFieldModule,
    MatInputModule,
    MatIconModule,
    MatButtonModule,
    MatListModule,
    ScrollingModule,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @if (vm.loading) {
      <div class="top-loader"></div>
    }

    <div class="lookup-container">
      <mat-form-field appearance="outline" class="lookup-field">
        <mat-label>{{ config.placeholder }}</mat-label>
        <input
          matInput
          type="text"
          [(ngModel)]="searchTerm"
          (keyup.enter)="onSearch()"
          placeholder="Type to search..."
          autocomplete="off"
        />
        <button
          mat-icon-button
          matSuffix
          (click)="onSearch()"
          aria-label="Search"
        >
          <mat-icon>search</mat-icon>
        </button>
      </mat-form-field>

      @if (vm.items.length > 0) {
        <div class="lookup-dropdown">
          <cdk-virtual-scroll-viewport
            itemSize="56"
            class="lookup-viewport"
            (scrolledIndexChange)="onScrollIndexChange()"
          >
            <mat-list role="list">
              <mat-list-item
                *cdkVirtualFor="let item of vm.items; trackBy: trackById"
                role="listitem"
                class="lookup-item"
                [class.lookup-item--hovered]="hoveredItemId === item.id"
                (mouseenter)="hoveredItemId = item.id"
                (mouseleave)="hoveredItemId = null"
                (click)="onSelect(item)"
              >
                <mat-icon matListItemIcon class="lookup-item-icon">{{ config.icon }}</mat-icon>
                <span matListItemTitle>{{ config.displayTitle(item) }}</span>
                <span matListItemLine>{{ config.displaySubtitle(item) }}</span>
              </mat-list-item>
            </mat-list>
          </cdk-virtual-scroll-viewport>
        </div>
      }

      @if (vm.error) {
        <div class="lookup-error">{{ vm.error }}</div>
      }
    </div>
  `,
  styles: [`
    .top-loader {
      position: fixed;
      top: 0;
      left: 0;
      width: 100%;
      height: 2px;
      z-index: 9999;
      background: linear-gradient(90deg, transparent 0%, #ff0000 50%, transparent 100%);
      background-size: 40% 100%;
      animation: top-loader-slide 0.8s ease-in-out infinite;
    }

    @keyframes top-loader-slide {
      0%   { background-position: -40% 0; }
      100% { background-position: 140% 0; }
    }

    .lookup-container {
      position: relative;
      width: 100%;
      max-width: 480px;
    }

    .lookup-field {
      width: 100%;
    }

    .lookup-dropdown {
      position: absolute;
      top: 56px;
      left: 0;
      right: 0;
      z-index: 1000;
      background: white;
      border-radius: 0 0 8px 8px;
      box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
      overflow: hidden;
    }

    .lookup-viewport {
      height: 280px;
    }

    .lookup-item {
      cursor: pointer;
      transition: background-color 150ms ease;
    }

    .lookup-item--hovered {
      background-color: #f5f5f5;
    }

    .lookup-item-icon {
      color: #1a73e8;
    }

    .lookup-error {
      padding: 8px 16px;
      color: #d32f2f;
      font-size: 13px;
    }
  `],
})
export class LookupComponent implements OnInit, AfterViewInit, OnDestroy {
  @Output() itemSelected = new EventEmitter<LookupItem>();
  @ViewChild(CdkVirtualScrollViewport) viewport!: CdkVirtualScrollViewport;

  readonly config = inject(LOOKUP_CONFIG);
  private readonly facade = inject(LookupFacade);
  private readonly cdr = inject(ChangeDetectorRef);
  private readonly destroy$ = new Subject<void>();

  searchTerm = '';
  hoveredItemId: string | null = null;

  vm: LookupViewModel = {
    items: [],
    loading: false,
    hasMore: false,
    error: null,
    selectedItem: null,
  };

  ngOnInit(): void {
    this.facade.vm$
      .pipe(takeUntil(this.destroy$))
      .subscribe((vm) => {
        this.vm = vm;
        this.cdr.markForCheck();
      });
  }

  ngAfterViewInit(): void {
    this.facade.vm$
      .pipe(
        filter(() => !!this.viewport),
        takeUntil(this.destroy$),
      )
      .subscribe(() => {
        setTimeout(() => this.checkScrollBottom());
      });
  }

  onScrollIndexChange(): void {
    this.checkScrollBottom();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
    this.facade.clear();
  }

  onSearch(): void {
    const term = this.searchTerm.trim();
    if (term.length > 0) {
      this.facade.search(term);
    }
  }

  onSelect(item: LookupItem): void {
    this.facade.selectItem(item);
    this.searchTerm = this.config.displaySelected(item);
    this.itemSelected.emit(item);
    this.facade.clear();
  }

  trackById(_index: number, item: LookupItem): string {
    return item.id;
  }

  private checkScrollBottom(): void {
    if (!this.vm.hasMore || this.vm.loading || !this.viewport) {
      return;
    }

    const bottomOffset = this.viewport.measureScrollOffset('bottom');
    if (bottomOffset < 56) {
      this.facade.loadMore();
    }
  }
}
