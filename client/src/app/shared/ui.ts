import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { IconComponent } from './icon.component';
import { RingComponent } from './ring.component';

/** Headline number with its label, a short note, an optional icon and an optional 0–100 ring gauge. */
@Component({
  selector: 'app-stat',
  imports: [IconComponent, RingComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'block' },
  template: `
    <div class="panel group h-full overflow-hidden px-4 py-4 transition-colors hover:border-accent/25">
      <div class="pointer-events-none absolute -right-10 -top-10 h-28 w-28 rounded-full bg-accent/10 blur-2xl transition-opacity group-hover:bg-accent/20"></div>
      <div class="relative flex items-start justify-between gap-3">
        <div class="min-w-0">
          <p class="flex items-center gap-2 text-2xs font-semibold uppercase tracking-[0.12em] text-ink-faint">
            @if (icon()) { <span class="inline-flex h-6 w-6 items-center justify-center rounded-md bg-accent/10 text-accent ring-1 ring-inset ring-accent/25"><app-icon [name]="icon()!" [size]="13" /></span> }
            {{ label() }}
          </p>
          @if (loading()) { <div class="skeleton mt-3 h-8 w-28"></div> }
          @else { <p class="num mt-2.5 text-[28px] font-medium leading-none text-ink [text-shadow:0_0_24px_rgb(var(--accent)/0.25)]">{{ value() }}</p> }
          @if (note()) { <p class="mt-2.5 text-[12px] text-ink-muted">{{ note() }}</p> }
        </div>
        @if (ring() !== null && !loading()) { <app-ring class="hidden shrink-0 sm:inline-block" [value]="ring()!" [size]="58" /> }
      </div>
    </div>
  `,
})
export class StatComponent {
  label = input.required<string>(); value = input<string>('–'); note = input<string | null>(null); loading = input(false);
  icon = input<string | null>(null); ring = input<number | null>(null);
}

/** A titled panel. Projected [actions] go to the right of the title. */
@Component({
  selector: 'app-panel',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'block' },
  template: `
    <section class="panel h-full" [attr.aria-label]="title()">
      <header class="panel-head">
        <div class="min-w-0"><h2 class="h2">{{ title() }}</h2>@if (hint()) { <p class="hint mt-0.5 normal-case tracking-normal">{{ hint() }}</p> }</div>
        <div class="flex shrink-0 items-center gap-1"><ng-content select="[actions]" /></div>
      </header>
      <div class="p-4"><ng-content /></div>
    </section>
  `,
})
export class PanelComponent { title = input.required<string>(); hint = input<string | null>(null); }

/** Empty, error or "start here" message with an optional action. */
@Component({
  selector: 'app-state',
  imports: [IconComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'block' },
  template: `
    <div class="panel flex flex-col items-center px-6 py-14 text-center" [attr.role]="tone() === 'error' ? 'alert' : null">
      <span class="mb-3 inline-flex h-11 w-11 items-center justify-center rounded-xl bg-raised ring-1 ring-inset ring-line/[0.1]" [class]="tone() === 'error' ? 'text-down' : 'text-ink-muted'"><app-icon [name]="icon()" /></span>
      <p class="font-medium">{{ title() }}</p>
      @if (text()) { <p class="mt-1 max-w-md text-[13px] text-ink-muted">{{ text() }}</p> }
      @if (action()) { <button type="button" class="btn-secondary mt-4" (click)="act.emit()"><app-icon name="refresh" [size]="14" /> {{ action() }}</button> }
    </div>
  `,
})
export class StateComponent {
  icon = input('info'); title = input.required<string>(); text = input<string | null>(null);
  tone = input<'info' | 'error'>('info'); action = input<string | null>(null); act = output<void>();
}
