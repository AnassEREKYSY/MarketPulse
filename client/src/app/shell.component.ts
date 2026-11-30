import { ChangeDetectionStrategy, Component, effect, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { MarketState } from './core/market-state';
import { IconComponent } from './shared/icon.component';

@Component({
  selector: 'app-shell',
  imports: [FormsModule, RouterOutlet, RouterLink, RouterLinkActive, IconComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <a href="#main" class="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-3 focus:z-[70] focus:rounded-md focus:bg-raised focus:px-3 focus:py-2">Skip to content</a>
    <header class="sticky top-0 z-40 border-b border-line/[0.08] bg-bg/70 backdrop-blur-xl">
      <div class="pointer-events-none absolute inset-x-0 bottom-0 h-px bg-gradient-to-r from-transparent via-accent/40 to-transparent"></div>
      <div class="mx-auto flex max-w-[1600px] flex-wrap items-center gap-x-4 gap-y-2 px-4 py-2.5 lg:flex-nowrap lg:px-6">
        <a routerLink="/" [queryParams]="state.params()" class="flex items-center gap-2 lg:w-52" aria-label="MarketPulse home">
          <svg width="28" height="28" viewBox="0 0 32 32" aria-hidden="true" class="drop-shadow-[0_0_10px_rgba(34,211,238,0.45)]">
            <defs><linearGradient id="mp-logo" x1="0" x2="1" y1="0" y2="1"><stop offset="0" stop-color="#22D3EE"/><stop offset="1" stop-color="#A78BFA"/></linearGradient></defs>
            <rect x="1" y="1" width="30" height="30" rx="9" fill="#0C101C" stroke="url(#mp-logo)" stroke-opacity=".6"/>
            <path d="M5 18h5l3-8 5 14 3-6h6" fill="none" stroke="url(#mp-logo)" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>
          <span class="text-[15px] font-semibold tracking-[-0.01em]">Market<span class="bg-gradient-to-r from-accent to-accent-2 bg-clip-text text-transparent">Pulse</span></span>
        </a>
        <form class="order-last flex w-full flex-wrap items-center gap-2 sm:flex-nowrap lg:order-none lg:w-auto lg:flex-1" (ngSubmit)="search()" role="search" aria-label="Market search">
          <div class="relative min-w-0 basis-full sm:basis-0 sm:flex-[1.4]">
            <app-icon name="search" [size]="15" class="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-ink-faint" />
            <input class="input pl-9" name="what" [ngModel]="what()" (ngModelChange)="what.set($event)" placeholder="Skill or job title, e.g. .NET, data engineer" aria-label="Skill or job title" data-testid="what" />
          </div>
          <input class="input min-w-0 flex-1" name="where" [ngModel]="where()" (ngModelChange)="where.set($event)" placeholder="City or region" aria-label="Location" data-testid="where" />
          <select class="select w-36 shrink-0 sm:w-44" name="country" [ngModel]="country()" (ngModelChange)="country.set($event); search()" aria-label="Country" data-testid="country">
            @for (c of state.countries(); track c.code) { <option [value]="c.code">{{ c.name }}</option> }
            @if (!state.countries().length) { <option [value]="country()">{{ country().toUpperCase() }}</option> }
          </select>
          <span class="hidden shrink-0 items-center gap-1.5 rounded-full border border-up/25 bg-up/[0.08] px-2.5 py-1 text-2xs font-semibold uppercase tracking-[0.14em] text-up xl:inline-flex" title="Live job ads"><span class="live-dot"></span>Live</span>
          <button type="submit" class="btn-primary shrink-0" data-testid="go"><span class="hidden sm:inline">Analyse</span><app-icon name="arrow-right" [size]="15" class="sm:hidden" /><span class="sr-only sm:hidden">Analyse</span></button>
        </form>
      </div>
      <!-- Mobile tabs -->
      <nav class="scroller flex gap-1 overflow-x-auto border-t border-line/[0.06] px-3 py-1.5 lg:hidden" aria-label="Sections">
        @for (l of links; track l.path) {
          <a [routerLink]="l.path" [queryParams]="state.params()" routerLinkActive="!bg-accent/10 !text-ink ring-1 ring-accent/40" [routerLinkActiveOptions]="activeOpts(l.path)"
             class="flex shrink-0 items-center gap-1.5 rounded-full px-3 py-1.5 text-[13px] text-ink-muted"><app-icon [name]="l.icon" [size]="14" /> {{ l.short }}</a>
        }
      </nav>
    </header>

    <div class="mx-auto flex max-w-[1600px]">
      <aside class="sticky top-[57px] hidden h-[calc(100dvh-57px)] w-56 shrink-0 flex-col border-r border-line/[0.06] bg-bg/30 px-3 py-5 backdrop-blur-sm lg:flex">
        <p class="mb-2 px-3 text-2xs font-semibold uppercase tracking-[0.18em] text-ink-faint">Navigate</p>
        <nav class="flex flex-col gap-0.5" aria-label="Sections">
          @for (l of links; track l.path) {
            <a [routerLink]="l.path" [queryParams]="state.params()" routerLinkActive="nav-on" [routerLinkActiveOptions]="activeOpts(l.path)" class="nav-link">
              <app-icon [name]="l.icon" [size]="16" class="ico text-ink-faint" /> {{ l.label }}
            </a>
          }
        </nav>
        <div class="mt-auto space-y-2 rounded-xl border border-line/[0.08] bg-surface/50 p-3 text-2xs text-ink-faint">
          <p class="flex items-center gap-2 font-semibold uppercase tracking-[0.14em] text-up"><span class="live-dot"></span> Live feed</p>
          <p>Live job ads, refreshed every few hours. Salaries are yearly, in local currency.</p>
          <a href="https://www.adzuna.com" target="_blank" rel="noopener" class="inline-flex items-center gap-1 text-ink-muted hover:text-ink">Jobs by Adzuna <app-icon name="external" [size]="11" /></a>
        </div>
      </aside>
      <main id="main" class="min-w-0 flex-1 pb-16"><router-outlet /></main>
    </div>
    <p class="px-4 pb-6 text-center text-2xs text-ink-faint lg:hidden">Job data: <a href="https://www.adzuna.com" target="_blank" rel="noopener" class="text-ink-muted">Jobs by Adzuna</a></p>
  `,
  styles: [`.scroller { scrollbar-width: none; } .scroller::-webkit-scrollbar { display: none; }`],
})
export class ShellComponent {
  state = inject(MarketState);
  what = signal(''); where = signal(''); country = signal('fr');
  links = [
    { path: '/', label: 'Overview', short: 'Overview', icon: 'pulse' },
    { path: '/jobs', label: 'Jobs', short: 'Jobs', icon: 'briefcase' },
    { path: '/compare', label: 'Compare skills', short: 'Compare', icon: 'scale' },
    { path: '/salaries', label: 'Salary explorer', short: 'Salaries', icon: 'coins' },
    { path: '/countries', label: 'Countries', short: 'Countries', icon: 'globe' },
    { path: '/map', label: 'Map', short: 'Map', icon: 'map' },
    { path: '/ask', label: 'Ask the market', short: 'Ask', icon: 'sparkle' },
  ];
  /** Highlight the section whatever the search in the query string is. */
  activeOpts(path: string) { return path === '/' ? this.exactPath : this.subsetPath; }
  private readonly exactPath = { paths: 'exact', queryParams: 'ignored', matrixParams: 'ignored', fragment: 'ignored' } as const;
  private readonly subsetPath = { paths: 'subset', queryParams: 'ignored', matrixParams: 'ignored', fragment: 'ignored' } as const;
  constructor() {
    // Keep the form in sync with the URL (back/forward, shared links).
    effect(() => { const s = this.state.scope(); this.what.set(s.what); this.where.set(s.where); this.country.set(s.country); });
  }
  search() { this.state.set({ what: this.what().trim(), where: this.where().trim(), country: this.country() }); }
}
