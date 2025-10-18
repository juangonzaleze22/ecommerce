import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-benefits-bar',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="w-full bg-white border-b border-gray-200">
      <div class="max-w-6xl mx-auto flex flex-col md:flex-row justify-between items-center py-4 px-2 gap-6 md:gap-0">
        <div class="flex items-center gap-3 flex-1 justify-center border-b md:border-b-0 md:border-r border-gray-200 pb-4 md:pb-0 md:pr-8">
          <svg class="w-8 h-8 text-primary" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path d="M3 7l1.664 12.03A2 2 0 006.65 21h10.7a2 2 0 001.986-1.97L21 7"/><path d="M5 7V5a2 2 0 012-2h10a2 2 0 012 2v2"/><path d="M16 11V9a4 4 0 00-8 0v2"/></svg>
          <div>
            <div class="font-semibold">Free Shipping</div>
            <div class="text-xs text-gray-500">For all oders over $99</div>
          </div>
        </div>
        <div class="flex items-center gap-3 flex-1 justify-center border-b md:border-b-0 md:border-r border-gray-200 pb-4 md:pb-0 md:pr-8">
          <svg class="w-8 h-8 text-primary" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><rect x="2" y="7" width="20" height="14" rx="2"/><path d="M16 3v4"/><path d="M8 3v4"/><path d="M2 11h20"/></svg>
          <div>
            <div class="font-semibold">Secure Payment</div>
            <div class="text-xs text-gray-500">100% secure payment</div>
          </div>
        </div>
        <div class="flex items-center gap-3 flex-1 justify-center">
          <svg class="w-8 h-8 text-primary" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10"/><path d="M12 16v-4"/><circle cx="12" cy="8" r="1"/></svg>
          <div>
            <div class="font-semibold">24/7 Support</div>
            <div class="text-xs text-gray-500">Online top support</div>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: []
})
export class BenefitsBarComponent {} 