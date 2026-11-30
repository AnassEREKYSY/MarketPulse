import { HttpEvent, HttpInterceptorFn, HttpResponse } from '@angular/common/http';
import { Observable, finalize, of, shareReplay, tap } from 'rxjs';

const TTL = 5 * 60_000; // the API already sends max-age=300; this skips even the network round trip
const MAX = 80;
const hits = new Map<string, { at: number; res: HttpResponse<unknown> }>();
const inFlight = new Map<string, Observable<HttpEvent<unknown>>>();

/**
 * In-memory cache for market GETs: going back to a screen, or switching between screens of the same search,
 * renders instantly instead of showing skeletons again. Identical requests in flight share one call.
 */
export const cacheInterceptor: HttpInterceptorFn = (req, next) => {
  if (req.method !== 'GET' || !req.url.includes('/api/') || req.url.endsWith('/health')) return next(req);
  const key = req.urlWithParams;
  const hit = hits.get(key);
  if (hit && Date.now() - hit.at < TTL) return of(hit.res.clone());

  const pending = inFlight.get(key);
  if (pending) return pending;

  const call = next(req).pipe(
    tap(e => {
      if (e instanceof HttpResponse && e.ok) {
        hits.set(key, { at: Date.now(), res: e.clone() });
        if (hits.size > MAX) hits.delete(hits.keys().next().value!);
      }
    }),
    finalize(() => inFlight.delete(key)),
    shareReplay({ bufferSize: 1, refCount: false }),
  );
  inFlight.set(key, call);
  return call;
};
