import { Injectable } from '@angular/core';
import { Resolve, Router } from '@angular/router';
import { ActivatedRouteSnapshot } from '@angular/router';
import { catchError } from 'rxjs/operators';
import { empty, Observable } from 'rxjs';
import { StudentService } from "@student-core";
import { Student } from "models";

@Injectable({
    providedIn: "root"
})
export class StudentDocumentDetailsResolver implements Resolve<any> {

    constructor(private studentService: StudentService, private router: Router) { }

    resolve(route: ActivatedRouteSnapshot): Observable<Student> {
        const isReload = route.queryParamMap.get('change');
        if (isReload) {
            this.router.navigate(['/student-document']);
        } else {
            const id = route.paramMap.get('id');
            const newId = route.paramMap.get('id');
            this.studentService.basicPostInfo(+newId).subscribe((res:any)=>{
                console.log(res)
            })
            if (id) {
                return this.studentService.basicInfo(+id).pipe(
                    catchError(() => {
                        return empty();
                    })
                );
            }
            return empty();
        }
    }
}
