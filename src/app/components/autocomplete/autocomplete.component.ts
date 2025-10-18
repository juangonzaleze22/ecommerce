import { Component, Input, Output, EventEmitter, OnInit, OnDestroy, ElementRef, HostListener, ChangeDetectionStrategy, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Subject, debounceTime, distinctUntilChanged, switchMap, takeUntil, of } from 'rxjs';
import { ProductService } from '../../services/product.service';
import { Product } from '../../interfaces/product.interfaces';

@Component({
  selector: 'app-autocomplete',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './autocomplete.component.html',
  styles: [],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class AutocompleteComponent implements OnInit, OnDestroy {
  @Input() placeholder: string = 'Buscar productos...';
  @Output() search = new EventEmitter<string>();
  @Output() suggestionSelected = new EventEmitter<Product>();

  searchTerm: string = '';
  suggestions: Product[] = [];
  showSuggestions: boolean = false;
  selectedIndex: number = -1;
  isLoading: boolean = false;
  hasMoreResults: boolean = false;
  currentPage: number = 1;

  private searchSubject = new Subject<string>();
  private destroy$ = new Subject<void>();

  constructor(
    private productService: ProductService,
    private elementRef: ElementRef,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit() {
    this.searchSubject.pipe(
      debounceTime(300),
      distinctUntilChanged(),
      switchMap(term => {
        if (term.length < 3) {
          this.suggestions = [];
          this.hasMoreResults = false;
          this.currentPage = 1;
          return of({ success: true, data: [], pagination: null });
        }
        this.isLoading = true;
        this.currentPage = 1;
        return this.productService.searchProductsAutocomplete(term, 1, 10);
      }),
      takeUntil(this.destroy$)
    ).subscribe({
      next: (response) => {
        this.isLoading = false;
        this.suggestions = response.data || [];
        this.cdr.markForCheck();
      },
      error: (error) => {
        this.isLoading = false;
        console.error('Error buscando productos:', error);
        this.suggestions = [];
        this.cdr.markForCheck();
      }
    });
  }

  ngOnDestroy() {
    this.destroy$.next();
    this.destroy$.complete();
  }

  onInputChange() {
    if (this.searchTerm.length >= 3) {
      this.showSuggestions = true;
    } else {
      this.showSuggestions = false;
      this.suggestions = [];
    }
    this.searchSubject.next(this.searchTerm);
    this.cdr.markForCheck();
  }

  onKeyDown(event: KeyboardEvent) {
    switch (event.key) {
      case 'ArrowDown':
        event.preventDefault();
        this.selectedIndex = Math.min(this.selectedIndex + 1, this.suggestions.length - 1);
        this.cdr.markForCheck();
        break;
      case 'ArrowUp':
        event.preventDefault();
        this.selectedIndex = Math.max(this.selectedIndex - 1, -1);
        this.cdr.markForCheck();
        break;
      case 'Enter':
        event.preventDefault();
        if (this.selectedIndex >= 0 && this.selectedIndex < this.suggestions.length) {
          this.selectSuggestion(this.suggestions[this.selectedIndex]);
        } else {
          this.onSearch();
        }
        break;
      case 'Escape':
        this.showSuggestions = false;
        this.selectedIndex = -1;
        this.cdr.markForCheck();
        break;
    }
  }

  selectSuggestion(suggestion: Product) {
    this.searchTerm = suggestion.name;
    this.selectedIndex = -1;
    this.showSuggestions = false;
    this.suggestionSelected.emit(suggestion);
    this.cdr.markForCheck();
  }

  onSearch() {
    if (this.searchTerm.trim()) {
      this.search.emit(this.searchTerm.trim());
      this.showSuggestions = false;
    } else {
      this.search.emit('');
      this.showSuggestions = false;
    }
  }

  closeSuggestions() {
    this.showSuggestions = false;
    this.selectedIndex = -1;
    this.cdr.markForCheck();
  }

  clearSearchField() {
    this.searchTerm = '';
    this.suggestions = [];
    this.showSuggestions = false;
    this.selectedIndex = -1;
    this.hasMoreResults = false;
    this.currentPage = 1;
    this.isLoading = false;
    this.cdr.markForCheck();
  }

  resetSearchField() {
    this.searchTerm = '';
    this.suggestions = [];
    this.showSuggestions = false;
    this.selectedIndex = -1;
    this.hasMoreResults = false;
    this.currentPage = 1;
    this.isLoading = false;
    this.cdr.markForCheck();
  }

  loadMoreResults() {
    if (this.hasMoreResults && !this.isLoading) {
      this.isLoading = true;
      this.currentPage++;
      
      this.productService.searchProductsAutocomplete(this.searchTerm, this.currentPage, 10)
        .subscribe({
          next: (response) => {
            this.isLoading = false;
            this.suggestions = [...this.suggestions, ...(response.data || [])];
            this.cdr.markForCheck();
          },
          error: (error) => {
            this.isLoading = false;
            console.error('Error cargando más resultados:', error);
            this.cdr.markForCheck();
          }
        });
    }
  }

  getCategoryName(product: Product): string {
    if (typeof product.category === 'string') {
      return product.category;
    } else if (product.category && typeof product.category === 'object') {
      return product.category.name || '';
    } else {
      return '';
    }
  }

  @HostListener('document:click', ['$event'])
  onDocumentClick(event: Event) {
    if (!this.elementRef.nativeElement.contains(event.target)) {
      this.closeSuggestions();
    }
  }
} 