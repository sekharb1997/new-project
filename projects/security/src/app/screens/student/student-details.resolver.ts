import { Injectable } from '@angular/core';
import { Resolve } from '@angular/router';
import { ActivatedRouteSnapshot } from '@angular/router';
import { catchError } from 'rxjs/operators';
import { empty, Observable } from 'rxjs';
import { StudentService } from "@student-core";
import { Student } from "models";

@Injectable({
    providedIn: "root"
})
export class StudentDetailsResolver implements Resolve<any> {

    constructor(private studentService: StudentService) { }

    resolve(route: ActivatedRouteSnapshot): Observable<Student> {
        const id = route.paramMap.get('id');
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
