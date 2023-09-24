import { Injectable } from '@angular/core';
import { Resolve } from '@angular/router';
import { ActivatedRouteSnapshot } from '@angular/router';
import { catchError } from 'rxjs/operators';
import { empty, Observable } from 'rxjs';
import { QuoteService } from '../../core';

@Injectable({
    providedIn: "root"
})
export class OnBoardingDetailsResolver implements Resolve<any> {

    constructor(private quoteService: QuoteService) { }

    resolve(route: ActivatedRouteSnapshot): Observable<any> {
        const id = route.queryParams['id'];
        if (id != 0) {
            return this.quoteService.basicInfo(+id).pipe(
                catchError(() => {
                    return empty();
                })
            );
        }
        return empty();
    }
}
