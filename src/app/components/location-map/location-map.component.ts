import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SectionTitleComponent } from '../section-title/section-title.component';

@Component({
  selector: 'app-location-map',
  standalone: true,
  imports: [CommonModule, SectionTitleComponent],
  template: `
    <section class="w-full bg-gradient-to-b from-gray-50 to-white py-16 border-t border-gray-200">
      <div class="max-w-6xl mx-auto px-4">
        <app-section-title title="¿Dónde ubicarnos?" subtitle="Visítanos en nuestra tienda física en Guanare, Portuguesa. ¡Te esperamos!" />
        <div class="flex flex-col md:flex-row gap-8 items-stretch mt-8">
          <!-- Columna izquierda: Información de la tienda -->
          <div class="flex-1 bg-white rounded-2xl shadow-lg border border-gray-200 p-8 flex flex-col justify-center gap-4 mb-6 md:mb-0">
            <div class="flex items-center gap-3 mb-2">
              <svg class="w-7 h-7 text-primary" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path d="M12 21c-4.418 0-8-4.03-8-9a8 8 0 1 1 16 0c0 4.97-3.582 9-8 9z"/><circle cx="12" cy="12" r="3"/></svg>
              <span class="text-base font-semibold text-gray-700">Av. Unda, Guanare, Portuguesa, Venezuela</span>
            </div>
            <div class="flex items-center gap-3">
              <svg class="w-6 h-6 text-primary" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path d="M3 5.75A2.75 2.75 0 0 1 5.75 3h12.5A2.75 2.75 0 0 1 21 5.75v12.5A2.75 2.75 0 0 1 18.25 21H5.75A2.75 2.75 0 0 1 3 18.25V5.75z"/><path d="M8 10.5h8M8 13.5h5"/></svg>
              <span class="text-base text-gray-700">Lunes a Sábado: <b>9:00am - 6:00pm</b></span>
            </div>
            <div class="flex items-center gap-3">
              <svg class="w-6 h-6 text-primary" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path d="M22 16.92V19a2 2 0 0 1-2.18 2A19.72 19.72 0 0 1 3 5.18A2 2 0 0 1 5 3h2.09a2 2 0 0 1 2 1.72c.13 1.05.37 2.07.72 3.06a2 2 0 0 1-.45 2.11l-.27.27a16 16 0 0 0 6.29 6.29l.27-.27a2 2 0 0 1 2.11-.45c.99.35 2.01.59 3.06.72A2 2 0 0 1 22 16.92z"/></svg>
              <span class="text-base text-gray-700">+58 414-575-7263</span>
            </div>
            <div class="flex items-center gap-3">
              <svg class="w-6 h-6 text-primary" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path d="M16 12a4 4 0 1 1-8 0a4 4 0 0 1 8 0z"/><path d="M12 16v4"/><path d="M8 20h8"/></svg>
              <span class="text-base text-gray-700">contacto[at]4kstore.com</span>
            </div>
            <div class="flex items-center gap-3">
              <svg class="w-6 h-6 text-primary" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10"/><path d="M12 16v-4"/><circle cx="12" cy="8" r="1"/></svg>
              <span class="text-base text-gray-700">¡Síguenos en redes sociales!</span>
            </div>
            <div class="flex gap-4 mt-2">
              <a href="#" aria-label="Instagram" class="hover:text-primary"><svg class="w-6 h-6" fill="currentColor" viewBox="0 0 24 24"><path d="M7.75 2h8.5A5.75 5.75 0 0 1 22 7.75v8.5A5.75 5.75 0 0 1 16.25 22h-8.5A5.75 5.75 0 0 1 2 16.25v-8.5A5.75 5.75 0 0 1 7.75 2zm0 1.5A4.25 4.25 0 0 0 3.5 7.75v8.5A4.25 4.25 0 0 0 7.75 20.5h8.5A4.25 4.25 0 0 0 20.5 16.25v-8.5A4.25 4.25 0 0 0 16.25 3.5zm4.25 2.25a5.25 5.25 0 1 1 0 10.5a5.25 5.25 0 0 1 0-10.5zm0 1.5a3.75 3.75 0 1 0 0 7.5a3.75 3.75 0 0 0 0-7.5zm5.25 1.25a1 1 0 1 1-2 0a1 1 0 0 1 2 0z"/></svg></a>
              <a href="#" aria-label="Facebook" class="hover:text-primary"><svg class="w-6 h-6" fill="currentColor" viewBox="0 0 24 24"><path d="M17 2.1v3.2h2.3v3.2H17v8.1h-3.2v-8.1h-2.1V5.3h2.1V3.7c0-2.1 1.2-3.2 3.2-3.2h2.1v3.2h-2.1c-.5 0-.7.2-.7.7v1.6h2.8l-.4 3.2h-2.4v8.1h-3.2v-8.1h-2.1V5.3h2.1V3.7c0-2.1 1.2-3.2 3.2-3.2h2.1v3.2h-2.1c-.5 0-.7.2-.7.7v1.6h2.8l-.4 3.2h-2.4z"/></svg></a>
              <a href="#" aria-label="WhatsApp" class="hover:text-primary"><svg class="w-6 h-6" fill="currentColor" viewBox="0 0 24 24"><path d="M12 2a10 10 0 0 0-8.5 15.6l-1.1 4.1a1 1 0 0 0 1.2 1.2l4.1-1.1A10 10 0 1 0 12 2zm0 1.5a8.5 8.5 0 1 1 0 17a8.5 8.5 0 0 1 0-17zm-4.2 5.7c.2-.5.7-.7 1.2-.5c.3.1 2.1 1.1 2.5 1.2c.3.1.5.2.6.5c.1.2.1.4 0 .6c-.1.2-.2.4-.4.6c-.1.1-.2.2-.3.3c-.1.1-.2.2-.1.4c.1.2.5.8 1.1 1.3c.6.5 1.2.8 1.4.9c.2.1.3.1.5-.1c.1-.1.2-.2.3-.3c.2-.2.4-.2.6-.1c.2.1 1.9 1.1 2.2 1.2c.3.2.5.3.6.5c.1.2.1.4 0 .6c-.1.2-.2.4-.4.6c-.2.2-.4.3-.6.3c-.2.1-.4.1-.6.1c-.2 0-.4 0-.6-.1c-.3-.1-1.2-.5-2.2-1.2c-1-.7-1.8-1.6-2.3-2.2c-.5-.6-.8-1.1-.9-1.4c-.1-.2-.1-.4 0-.6c.1-.2.2-.4.4-.6c.2-.2.4-.3.6-.3z"/></svg></a>
            </div>
          </div>
          <!-- Columna derecha: Mapa -->
          <div class="flex-1 flex items-center justify-center">
            <div class="rounded-2xl overflow-hidden shadow-lg border border-gray-200 w-full h-full max-w-3xl min-h-[350px]">
              <iframe
                src="https://www.google.com/maps?q=Guanare,+Portuguesa,+Venezuela&output=embed"
                width="100%"
                height="350"
                style="border:0;"
                allowfullscreen=""
                loading="lazy"
                referrerpolicy="no-referrer-when-downgrade"
                class="w-full h-[350px]"
              ></iframe>
            </div>
          </div>
        </div>
      </div>
    </section>
  `
})
export class LocationMapComponent {} 