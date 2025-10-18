import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { ApplicationConfig } from '@angular/core';
import { provideRouter } from '@angular/router';
import { routes } from './app.routes';
import { provideHttpClient } from '@angular/common/http';
import { ToastHostComponent } from './components/toast/toast-host.component';
import { FooterComponent } from './components/footer/footer.component';
import { LoginModalContainerComponent } from './components/login-modal-container/login-modal-container.component';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, ToastHostComponent, LoginModalContainerComponent],
  templateUrl: './app.html',
  styleUrl: './app.css'
})
export class App {
  protected title = 'store';
}

export const appConfig: ApplicationConfig = {
  providers: [
    provideRouter(routes),
    provideHttpClient(),
  ],
};
