import { Component, OnInit, OnDestroy, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Subscription } from 'rxjs';
import { WebSocketService } from '../../services/websocket.service.simplified';

@Component({
  selector: 'app-websocket-status',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="flex items-center gap-2 text-xs">
      <div 
        class="w-2 h-2 rounded-full transition-colors"
        [class]="isConnected ? 'bg-green-500' : 'bg-red-500'"
      ></div>
      <span class="text-gray-500">
        {{ isConnected ? 'Conectado' : 'Desconectado' }}
      </span>
    </div>
  `,
  styles: []
})
export class WebSocketStatusComponent implements OnInit, OnDestroy {
  private webSocketService = inject(WebSocketService);
  private subscription?: Subscription;
  
  isConnected = false;

  ngOnInit() {
    this.subscription = this.webSocketService.connectionStatus$.subscribe(status => {
      this.isConnected = status;
    });
  }

  ngOnDestroy() {
    if (this.subscription) {
      this.subscription.unsubscribe();
    }
  }
}
