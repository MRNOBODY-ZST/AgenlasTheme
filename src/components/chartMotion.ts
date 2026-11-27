import { computed, onScopeDispose, ref, watch, type Ref } from 'vue';

export interface ChartPoint {
  x: number;
  y: number;
}
export function useChartSize(host: Ref<Element | undefined | null>) {
  const width = ref(0),
    height = ref(0);
  watch(
    host,
    (el, _, cleanup) => {
      if (!el) return;
      const measure = () => {
        const bounds = el.getBoundingClientRect();
        width.value = bounds.width;
        height.value = bounds.height;
      };
      measure();
      const observer = new ResizeObserver(measure);
      observer.observe(el);
      cleanup(() => observer.disconnect());
    },
    { flush: 'post', immediate: true },
  );
  return { width, height };
}

function coordinate(t: number, a: number, b: number) {
  const s = 1 - t;
  return 3 * s * s * t * a + 3 * s * t * t * b + t * t * t;
}
// Solve the x coordinate of a cubic, just as the browser does for CSS cubic-bezier().
function parameter(x: number, a: number, b: number) {
  let lo = 0,
    hi = 1;
  for (let i = 0; i < 14; i++) {
    const mid = (lo + hi) / 2;
    if (coordinate(mid, a, b) < x) lo = mid;
    else hi = mid;
  }
  return (lo + hi) / 2;
}
export function cubicEase(progress: number) {
  if (progress <= 0 || progress >= 1) return Math.max(0, Math.min(1, progress));
  return coordinate(parameter(progress, 0.22, 0.35), 0.8, 1);
}
export function curvePoint(a: ChartPoint, b: ChartPoint, u: number, bend = 0.35): ChartPoint {
  const t = parameter(u, bend, 1 - bend);
  return { x: a.x + (b.x - a.x) * u, y: a.y + (b.y - a.y) * coordinate(t, 0, 1) };
}
export function curvePath(points: ChartPoint[], bend = 0.35) {
  return points
    .map((p, i) => {
      if (!i) return 'M ' + p.x + ' ' + p.y;
      const q = points[i - 1]!,
        d = (p.x - q.x) * bend;
      return ['C', q.x + d, q.y, p.x - d, p.y, p.x, p.y].join(' ');
    })
    .join(' ');
}
export function useChartCursor(
  count: () => number,
  point: (index: number) => ChartPoint,
  curved: boolean | (() => boolean) = false,
) {
  const index = ref<number | null>(null),
    visual = ref(0);
  const active = computed(() => index.value !== null);
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  let frame = 0;
  const stop = () => {
    cancelAnimationFrame(frame);
    frame = 0;
  };
  const position = computed(() => {
    if (!count()) return { x: 0, y: 0 };
    const v = Math.max(0, Math.min(count() - 1, visual.value));
    const i = Math.floor(v),
      a = point(i);
    if (i === v) return a;
    const b = point(i + 1),
      t = v - i;
    return (typeof curved === 'function' ? curved() : curved)
      ? curvePoint(a, b, t)
      : { x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t };
  });
  function select(i: number) {
    if (!count() || !Number.isFinite(i)) return;
    const target = Math.min(count() - 1, Math.max(0, Math.round(i)));
    if (index.value === target) return;
    const first = index.value === null;
    index.value = target;
    stop();
    if (first || reduced.matches) {
      visual.value = target;
      return;
    }
    const from = visual.value,
      start = performance.now();
    function tick(now: number) {
      const t = Math.min(1, (now - start) / 155);
      visual.value = from + (target - from) * cubicEase(t);
      if (t < 1) frame = requestAnimationFrame(tick);
      else {
        visual.value = target;
        frame = 0;
      }
    }
    frame = requestAnimationFrame(tick);
  }
  function clear() {
    stop();
    index.value = null;
  }
  function leave(event: PointerEvent) {
    if (event.pointerType !== 'touch') clear();
  }
  function keyDown(event: KeyboardEvent) {
    const i = index.value ?? 0;
    if (event.key === 'Escape') {
      clear();
      return;
    }
    const target = (
      {
        ArrowLeft: i - 1,
        ArrowUp: i - 1,
        ArrowRight: i + 1,
        ArrowDown: i + 1,
        Home: 0,
        End: count() - 1,
      } as Record<string, number>
    )[event.key];
    if (target === undefined) return;
    event.preventDefault();
    select(target);
  }
  function preferenceChanged() {
    if (reduced.matches && index.value !== null) {
      stop();
      visual.value = index.value;
    }
  }
  reduced.addEventListener('change', preferenceChanged);
  onScopeDispose(() => {
    stop();
    reduced.removeEventListener('change', preferenceChanged);
  });
  return { index, active, visual, position, select, clear, leave, keyDown };
}

// Float boxes never jump to the opposite side of the plot on crossing an edge.
export function tooltipPosition(
  point: ChartPoint,
  view: { width: number; height: number },
  box: { width: number; height: number },
) {
  const inset = 2,
    gap = 12;
  const limit = Math.max(inset, view.width - box.width - inset);
  const room = view.width - box.width - gap - point.x;
  const blend = Math.min(1, Math.max(0, (40 - room) / 80));
  const left = Math.min(
    limit,
    Math.max(inset, point.x + gap - (box.width + 2 * gap) * blend * blend * (3 - 2 * blend)),
  );
  const top = Math.min(
    Math.max(inset, view.height - box.height - inset),
    Math.max(inset, point.y - box.height * 0.39),
  );
  return { left: left + 'px', top: top + 'px' };
}
export function useChartDismiss(
  host: Ref<Element | undefined | null>,
  active: Ref<boolean>,
  clear: () => void,
) {
  watch(active, (on, _, cleanup) => {
    if (!on) return;
    function outside(e: PointerEvent) {
      if (!host.value?.contains(e.target as Node)) clear();
    }
    document.addEventListener('pointerdown', outside, { passive: true });
    cleanup(() => document.removeEventListener('pointerdown', outside));
  });
}
export function useChartEntrance(host: Ref<Element | undefined | null>, series: () => unknown) {
  const progress = ref(1),
    media = window.matchMedia('(prefers-reduced-motion: reduce)');
  let raf = 0;
  function finish() {
    cancelAnimationFrame(raf);
    raf = 0;
    progress.value = 1;
  }
  watch(
    [host, series],
    ([el], _, cleanup) => {
      finish();
      if (!el || media.matches) return;
      progress.value = 0;
      let observer: IntersectionObserver | undefined;
      const play = () => {
        observer?.disconnect();
        if (progress.value === 1 || media.matches) {
          finish();
          return;
        }
        const start = performance.now();
        function tick(now: number) {
          const t = Math.min(1, (now - start) / 620);
          progress.value = cubicEase(t);
          if (t < 1) raf = requestAnimationFrame(tick);
        }
        raf = requestAnimationFrame(tick);
      };
      observer = new IntersectionObserver(([entry]) => {
        if (entry?.isIntersecting) play();
      });
      observer.observe(el);
      cleanup(() => {
        observer?.disconnect();
        cancelAnimationFrame(raf);
      });
    },
    { immediate: true, flush: 'post' },
  );
  const changed = () => {
    if (media.matches) finish();
  };
  media.addEventListener('change', changed);
  onScopeDispose(() => {
    finish();
    media.removeEventListener('change', changed);
  });
  return { progress, finish };
}
