import { HttpInterceptorFn, HttpResponse } from '@angular/common/http';
import { inject, ApplicationRef } from '@angular/core';
import { tap } from 'rxjs/operators';

export const appTickInterceptor: HttpInterceptorFn = (req, next) => {
  const appRef = inject(ApplicationRef);
  return next(req).pipe(
    tap((event) => {
      if (event instanceof HttpResponse) {
        queueMicrotask(() => {
          if (appRef.components.length > 0) {
            appRef.components[0].changeDetectorRef.markForCheck();
          }
          appRef.tick();
        });
      }
    })
  );
};
