import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';

let uid = 0;

/** Radial gauge for a 0–100 share: gradient arc on a faint track, value in the middle. */
@Component({
  selector: 'app-ring',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'inline-block' },
  template: `
    <div class="relative" [style.width.px]="size()" [style.height.px]="size()" role="img" [attr.aria-label]="label() + ' ' + rounded() + '%'">
      <svg class="h-full w-full -rotate-90" viewBox="0 0 40 40" aria-hidden="true">
        <defs><linearGradient [attr.id]="id" x1="0" x2="1" y1="0" y2="1"><stop offset="0" style="stop-color: rgb(var(--accent))"/><stop offset="1" style="stop-color: rgb(var(--accent-2))"/></linearGradient></defs>
        <circle cx="20" cy="20" r="16" fill="none" stroke-width="4" style="stroke: rgb(var(--line) / 0.08)"/>
        <circle cx="20" cy="20" r="16" fill="none" stroke-width="4" stroke-linecap="round" pathLength="100"
                [attr.stroke]="'url(#' + id + ')'" [attr.stroke-dasharray]="clamped() + ' 100'"
                class="drop-shadow-[0_0_4px_rgba(34,211,238,0.7)] transition-[stroke-dasharray] duration-700"/>
      </svg>
      <span class="num absolute inset-0 flex items-center justify-center text-[11px] text-ink">{{ rounded() }}%</span>
    </div>
  `,
})
export class RingComponent {
  value = input.required<number>();
  size = input(56);
  label = input('Share');
  readonly id = `ring-${++uid}`;
  clamped = computed(() => Math.max(0, Math.min(100, this.value() || 0)));
  rounded = computed(() => Math.round(this.clamped()));
}
