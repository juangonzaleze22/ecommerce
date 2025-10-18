import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-categories-bento',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="w-full max-w-6xl mx-auto py-8 px-2">
      <div class="grid grid-cols-4 grid-rows-2 gap-4 h-[400px]">
        <div class="row-span-2 col-span-2 relative group overflow-hidden rounded-lg cursor-pointer">
          <img src="https://www.ansonika.com/allaia/img/img_cat_home_1.jpg" alt="Life Style" class="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
          <div class="absolute bottom-0 left-0 w-full bg-gradient-to-t from-black/70 to-transparent p-4">
            <span class="text-white text-xl font-bold">LIFE STYLE</span>
          </div>  
        </div>
        <div class="col-span-2 row-span-1 flex gap-4">
          <div class="flex-1 relative group overflow-hidden rounded-lg cursor-pointer">
            <img src="https://www.ansonika.com/allaia/img/img_cat_home_2.jpg" alt="Running" class="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
            <div class="absolute bottom-0 left-0 w-full bg-gradient-to-t from-black/70 to-transparent p-4">
              <span class="text-white text-lg font-bold">RUNNING</span>
            </div>
          </div>
          <div class="flex-1 relative group overflow-hidden rounded-lg cursor-pointer">
            <img src="https://www.ansonika.com/allaia/img/img_cat_home_3.jpg" alt="Football" class="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
            <div class="absolute bottom-0 left-0 w-full bg-gradient-to-t from-black/70 to-transparent p-4">
              <span class="text-white text-lg font-bold">FOOTBALL</span>
            </div>
          </div>
        </div>
        <div class="col-span-2 row-span-1 relative group overflow-hidden rounded-lg cursor-pointer">
          <img src="https://www.ansonika.com/allaia/img/img_cat_home_4.jpg" alt="Training" class="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
          <div class="absolute bottom-0 left-0 w-full bg-gradient-to-t from-black/70 to-transparent p-4">
            <span class="text-white text-lg font-bold">TRAINING</span>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: []
})
export class CategoriesBentoComponent {} 