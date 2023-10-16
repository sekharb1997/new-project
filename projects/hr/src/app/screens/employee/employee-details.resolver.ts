import { Injectable } from '@angular/core';
import { Resolve, Router } from '@angular/router';
import { ActivatedRouteSnapshot } from '@angular/router';
import { catchError } from 'rxjs/operators';
import { empty, Observable } from 'rxjs';
import { EmployeeService } from "@hr-core";
import { EmployeeBasicInfo } from "models";

@Injectable({
    providedIn: "root"
})
export class EmployeeDetailsResolver implements Resolve<any> {

    constructor(private employeeService: EmployeeService, private router: Router) { }

    resolve(route: ActivatedRouteSnapshot): Observable<EmployeeBasicInfo> {
        const isReload = route.queryParamMap.get('change');
        if (isReload) {
            this.router.navigate(['/employee']);
        } else {
            const id = route.paramMap.get('id');
            const newId = route.paramMap.get('id');
            this.employeeService.basicPostInfo(+newId).subscribe((res:any)=>{
                res;
            })
            if (id) {
                return this.employeeService.basicInfo(+id).pipe(
                    catchError(() => {
                        return empty();
                    })
                );
            }
            return empty();
        }
    }
}
