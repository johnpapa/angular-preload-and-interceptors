import { Component, ChangeDetectionStrategy } from '@angular/core';
import { OnDemandPreloadService, preloadChoice, preloadChoices } from '../strategies';
import { RouteConfigLoadEnd, Router, RouterLink, RouterLinkActive } from '@angular/router';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';

@Component({
  selector: 'app-nav',
  template: `
    <nav class="menu">
      <p class="menu-label">Menu</p>
      <ul class="menu-list">
        <a
          routerLink="/movies"
          routerLinkActive="router-link-active"
          (mouseover)="preloadBundle('movies')"
        >
          <span>Movies</span>
        </a>
        <a
          routerLink="/heroes"
          routerLinkActive="router-link-active"
          (mouseover)="preloadBundle('heroes')"
        >
          <span>Heroes</span>
        </a>
        <a
          routerLink="/villains"
          routerLinkActive="router-link-active"
          (mouseover)="preloadBundle('villains')"
        >
          <span>Villains</span>
        </a>
        <a
          routerLink="/admin"
          routerLinkActive="router-link-active"
          (mouseover)="preloadBundle('admin')"
        >
          <span>Admin</span>
        </a>
        <a
          routerLink="/about"
          routerLinkActive="router-link-active"
          (mouseover)="preloadBundle('about')"
        >
          <span>About</span>
        </a>
        <a routerLink="/signin" routerLinkActive="router-link-active">
          <span>Sign in</span>
        </a>
      </ul>
      <div>
        <button class="button is-dark btn-preload-all" (click)="preloadAll()">Preload All</button>
      </div>
      <div class="preload-panel">
        <label class="menu-label" for="preload-strategy">Preload strategy</label>
        <div class="select is-small">
          <select id="preload-strategy" (change)="pickStrategy($event)">
            @for (choice of choices; track choice.key) {
              <option [value]="choice.key" [selected]="choice.key === current.key">
                {{ choice.label }}
              </option>
            }
          </select>
        </div>
        <p class="preload-hint">{{ current.hint }}</p>
        <p class="menu-label">Bundles loaded</p>
        <ul class="loaded-bundles">
          @for (bundle of loaded; track bundle) {
            <li>{{ bundle }}</li>
          }
        </ul>
        <p class="preload-hint">Open the browser console to watch the interceptors.</p>
      </div>
    </nav>
  `,
  changeDetection: ChangeDetectionStrategy.Eager,
  imports: [RouterLink, RouterLinkActive],
})
export class NavComponent {
  choices = preloadChoices;
  current = preloadChoice();
  loaded: string[] = [];

  constructor(
    private preloadOnDemandService: OnDemandPreloadService,
    router: Router,
  ) {
    router.events.pipe(takeUntilDestroyed()).subscribe((event) => {
      if (event instanceof RouteConfigLoadEnd) {
        this.loaded = [...this.loaded, event.route.path];
      }
    });
  }

  /** The router takes its strategy at startup, so a new one needs a fresh page. */
  pickStrategy(event: Event) {
    const url = new URL(document.baseURI);
    url.searchParams.set('preload', (event.target as HTMLSelectElement).value);
    location.assign(url);
  }

  preloadAll() {
    this.preloadOnDemandService.startPreload('*');
  }

  preloadBundle(routePath) {
    this.preloadOnDemandService.startPreload(routePath);
  }
}
