import { Component, Input } from '@angular/core';

@Component({
  selector: 'app-error-message',
  standalone: true,
  template: `
    <div class="error-message">
      <div class="error-icon">⚠️</div>
      <div class="error-content">
        <h3>{{ title || 'Error' }}</h3>
        <p>{{ message }}</p>
        @if (showRetry && onRetry) {
          <button (click)="onRetry()" class="retry-button">Reintentar</button>
        }
      </div>
    </div>
  `,
  styles: [`
    .error-message {
      display: flex;
      align-items: center;
      gap: 1.25rem;
      padding: 1.5rem;
      background-color: rgba(254, 53, 53, 0.05);
      border: 1px solid rgba(254, 53, 53, 0.2);
      border-left: 4px solid var(--color-error-500);
      border-radius: 10px;
      color: var(--color-error-600);
    }

    .error-icon {
      font-size: 2rem;
      flex-shrink: 0;
    }

    .error-content {
      flex: 1;
    }

    .error-content h3 {
      margin: 0 0 0.5rem 0;
      font-size: 1.125rem;
      font-weight: 600;
      color: var(--color-error-600);
    }

    .error-content p {
      margin: 0 0 1rem 0;
      color: var(--color-neutral-700);
      font-size: 0.9375rem;
    }

    .retry-button {
      padding: 0.625rem 1.25rem;
      background-color: var(--color-primary-600);
      color: var(--color-white);
      border: none;
      border-radius: 6px;
      cursor: pointer;
      font-size: 0.875rem;
      font-weight: 500;
      transition: all 0.2s ease;
    }

    .retry-button:hover {
      background-color: var(--color-primary-700);
      transform: translateY(-1px);
      box-shadow: 0 2px 4px rgba(113, 0, 255, 0.2);
    }
  `]
})
export class ErrorMessageComponent {
  @Input() title: string = 'Error';
  @Input() message: string = 'Ha ocurrido un error';
  @Input() showRetry: boolean = false;
  @Input() onRetry?: () => void;
}

