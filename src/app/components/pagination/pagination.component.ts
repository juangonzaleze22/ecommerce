import { Component, Input, Output, EventEmitter, OnInit, OnChanges, SimpleChanges } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-pagination',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="flex items-center justify-center space-x-2 my-8">
      <!-- Botón Anterior -->
      <button 
        (click)="onPageChange(currentPage - 1)"
        [disabled]="currentPage <= 1"
        class="px-3 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50 hover:border-gray-400 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:bg-white disabled:hover:border-gray-300">
        <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 19l-7-7 7-7"></path>
        </svg>
      </button>

      <!-- Números de página -->
      <div class="flex space-x-1">
        @for (page of visiblePages; track $index) {
          @if (page === '...') {
            <span class="px-3 py-2 text-sm font-medium text-gray-500">...</span>
          } @else {
            <button 
              (click)="onPageChange(page)"
              [class]="page === currentPage ? 'active-page' : 'inactive-page'">
              {{ page }}
            </button>
          }
        }
      </div>

      <!-- Botón Siguiente -->
      <button 
        (click)="onPageChange(currentPage + 1)"
        [disabled]="currentPage >= totalPages"
        class="px-3 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50 hover:border-gray-400 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:bg-white disabled:hover:border-gray-300">
        <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5l7 7-7 7"></path>
        </svg>
      </button>
    </div>
  `,
  styles: [`
    .active-page {
      @apply px-3 py-2 text-sm font-medium rounded-md text-white bg-blue-600 border border-blue-600 shadow-sm;
    }
    
    .inactive-page {
      @apply px-3 py-2 text-sm font-medium rounded-md text-gray-700 bg-white border border-gray-300 hover:bg-gray-50 hover:border-gray-400;
    }
  `]
})
export class PaginationComponent implements OnInit, OnChanges {
  @Input() currentPage: number = 1;
  @Input() totalPages: number = 1;
  @Input() totalItems: number = 0;
  @Input() itemsPerPage: number = 12;
  @Output() pageChange = new EventEmitter<number>();

  ngOnInit() {
    console.log('PaginationComponent initialized:', {
      currentPage: this.currentPage,
      totalPages: this.totalPages,
      totalItems: this.totalItems
    });
  }

  ngOnChanges(changes: SimpleChanges) {
    console.log('PaginationComponent changes:', changes);
    if (changes['currentPage']) {
      console.log('currentPage changed:', changes['currentPage'].currentValue);
    }
    console.log('Current state:', {
      currentPage: this.currentPage,
      totalPages: this.totalPages,
      visiblePages: this.visiblePages
    });
  }

  get visiblePages(): (number | string)[] {
    const pages: (number | string)[] = [];
    const maxVisiblePages = 5;
    
    if (this.totalPages <= maxVisiblePages) {
      // Si hay pocas páginas, mostrar todas
      for (let i = 1; i <= this.totalPages; i++) {
        pages.push(i);
      }
    } else {
      // Lógica para mostrar páginas con ellipsis
      if (this.currentPage <= 3) {
        // Páginas iniciales
        for (let i = 1; i <= 4; i++) {
          pages.push(i);
        }
        pages.push('...');
        pages.push(this.totalPages);
      } else if (this.currentPage >= this.totalPages - 2) {
        // Páginas finales
        pages.push(1);
        pages.push('...');
        for (let i = this.totalPages - 3; i <= this.totalPages; i++) {
          pages.push(i);
        }
      } else {
        // Páginas intermedias
        pages.push(1);
        pages.push('...');
        for (let i = this.currentPage - 1; i <= this.currentPage + 1; i++) {
          pages.push(i);
        }
        pages.push('...');
        pages.push(this.totalPages);
      }
    }
    
    return pages;
  }

  isCurrentPage(page: number | string): boolean {
    const isCurrent = typeof page === 'number' && page === this.currentPage;
    console.log('isCurrentPage check:', { page, currentPage: this.currentPage, isCurrent });
    return isCurrent;
  }

  getButtonClasses(page: number | string): any {
    const isActive = typeof page === 'number' && page === this.currentPage;
    
    console.log('getButtonClasses called:', { 
      page, 
      currentPage: this.currentPage, 
      isActive,
      pageType: typeof page,
      currentPageType: typeof this.currentPage
    });
    
    return {
      'px-3 py-2 text-sm font-medium rounded-md': true,
      'text-white bg-blue-600 border border-blue-600 shadow-sm': isActive,
      'text-gray-700 bg-white border border-gray-300 hover:bg-gray-50 hover:border-gray-400': !isActive
    };
  }

  onPageChange(page: number | string): void {
    if (typeof page === 'number' && page >= 1 && page <= this.totalPages && page !== this.currentPage) {
      this.pageChange.emit(page);
    }
  }
} 