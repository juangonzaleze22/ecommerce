import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-footer',
  standalone: true,
  imports: [CommonModule],
  template: `
    <footer class="w-full bg-gray-900 text-gray-200 py-8 border-t border-gray-800">
      <div class="max-w-6xl mx-auto px-4 flex flex-col md:flex-row justify-between items-center gap-8">
        <div class="flex flex-col items-center md:items-start">
          <span class="font-bold text-2xl mb-2">4k STORE</span>
          <span class="text-sm text-gray-400">Tu tienda de calzado en Guanare</span>
        </div>
        <nav class="flex flex-col md:flex-row gap-4 md:gap-8 text-sm font-medium">
          <a href="#" class="hover:underline">Inicio</a>
          <a href="#" class="hover:underline">Productos</a>
          <a href="#" class="hover:underline">Contacto</a>
        </nav>
        <div class="flex gap-4">
          <a href="#" aria-label="Instagram" class="hover:text-primary"><svg class="w-6 h-6" fill="currentColor" viewBox="0 0 24 24"><path d="M7.75 2h8.5A5.75 5.75 0 0 1 22 7.75v8.5A5.75 5.75 0 0 1 16.25 22h-8.5A5.75 5.75 0 0 1 2 16.25v-8.5A5.75 5.75 0 0 1 7.75 2zm0 1.5A4.25 4.25 0 0 0 3.5 7.75v8.5A4.25 4.25 0 0 0 7.75 20.5h8.5A4.25 4.25 0 0 0 20.5 16.25v-8.5A4.25 4.25 0 0 0 16.25 3.5zm4.25 2.25a5.25 5.25 0 1 1 0 10.5a5.25 5.25 0 0 1 0-10.5zm0 1.5a3.75 3.75 0 1 0 0 7.5a3.75 3.75 0 0 0 0-7.5zm5.25 1.25a1 1 0 1 1-2 0a1 1 0 0 1 2 0z"/></svg></a>
          <a href="#" aria-label="Facebook" class="hover:text-primary"><svg class="w-6 h-6" fill="currentColor" viewBox="0 0 24 24"><path d="M17 2.1v3.2h2.3v3.2H17v8.1h-3.2v-8.1h-2.1V5.3h2.1V3.7c0-2.1 1.2-3.2 3.2-3.2h2.1v3.2h-2.1c-.5 0-.7.2-.7.7v1.6h2.8l-.4 3.2h-2.4v8.1h-3.2v-8.1h-2.1V5.3h2.1V3.7c0-2.1 1.2-3.2 3.2-3.2h2.1v3.2h-2.1c-.5 0-.7.2-.7.7v1.6h2.8l-.4 3.2h-2.4z"/></svg></a>
          <a href="#" aria-label="WhatsApp" class="hover:text-primary"><svg class="w-6 h-6" fill="currentColor" viewBox="0 0 24 24"><path d="M12 2a10 10 0 0 0-8.5 15.6l-1.1 4.1a1 1 0 0 0 1.2 1.2l4.1-1.1A10 10 0 1 0 12 2zm0 1.5a8.5 8.5 0 1 1 0 17a8.5 8.5 0 0 1 0-17zm-4.2 5.7c.2-.5.7-.7 1.2-.5c.3.1 2.1 1.1 2.5 1.2c.3.1.5.2.6.5c.1.2.1.4 0 .6c-.1.2-.2.4-.4.6c-.1.1-.2.2-.3.3c-.1.1-.2.2-.1.4c.1.2.5.8 1.1 1.3c.6.5 1.2.8 1.4.9c.2.1.3.1.5-.1c.1-.1.2-.2.3-.3c.2-.2.4-.2.6-.1c.2.1 1.9 1.1 2.2 1.2c.3.2.5.3.6.5c.1.2.1.4 0 .6c-.1.2-.2.4-.4.6c-.2.2-.4.3-.6.3c-.2.1-.4.1-.6.1c-.2 0-.4 0-.6-.1c-.3-.1-1.2-.5-2.2-1.2c-1-.7-1.8-1.6-2.3-2.2c-.5-.6-.8-1.1-.9-1.4c-.1-.2-.1-.4 0-.6c.1-.2.2-.4.4-.6c.2-.2.4-.3.6-.3z"/></svg></a>
        </div>
      </div>
      <div class="mt-8 text-center text-xs text-gray-500">&copy; {{ year }} 4k STORE. Todos los derechos reservados.</div>
    </footer>
  `
})
export class FooterComponent {
  year = new Date().getFullYear();
} 