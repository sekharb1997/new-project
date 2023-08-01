import { Injectable } from '@angular/core';
import { Resolve } from '@angular/router';
import { ActivatedRouteSnapshot } from '@angular/router';
import { catchError } from 'rxjs/operators';
import { empty, Observable } from 'rxjs';
import { AdmissionService } from "@admission-core";
import { Admission } from "models";

@Injectable({
    providedIn: "root"
})
export class AdmissionDetailsResolver implements Resolve<any> {

    constructor(private admissionService: AdmissionService) { }

    resolve(route: ActivatedRouteSnapshot): Observable<Admission> {
        const id = route.queryParams['id'];
        if (id != 0) {
            return this.admissionService.basicInfo(+id).pipe(
                catchError(() => {
                    return empty();
                })
            );
        }
        return empty();
    }
}
