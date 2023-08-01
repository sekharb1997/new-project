import { Injectable } from '@angular/core';
import { Resolve } from '@angular/router';
import { ActivatedRouteSnapshot } from '@angular/router';
import { MemberService } from '@library-core';
import { catchError } from 'rxjs/operators';
import { empty, Observable } from 'rxjs';
import { MemberInfo } from 'models';

@Injectable({
    providedIn: "root"
})
export class MemberDetailsResolver implements Resolve<any> {

    constructor(private memberService: MemberService) { }

    resolve(route: ActivatedRouteSnapshot): Observable<MemberInfo> {
        const id = route.paramMap.get('id');
        if (id) {
            return this.memberService.basicInfo(+id).pipe(
                catchError(() => {
                    return empty();
                })
            );
        }
        return empty();
    }
}
