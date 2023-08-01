import { Injectable } from "@angular/core";
import { CRUDService, BaseService, CommonUtility } from "projects/common/src/public-api";

import { SchoolSubject, TeacherSubject } from 'models';
import { Observable } from "rxjs";
import {APIConstant} from "../constant/api.constants";

@Injectable({
    providedIn: "root",
})
export class AcademicSubjectsClassroomService extends CRUDService<SchoolSubject> {


    constructor(protected baseService: BaseService) {
        super(baseService, APIConstant.academic + '/');
    }

    getSubjectsByClassroomId(data: any): Observable<any[]> {
        const query = CommonUtility.convertObjectToParams(data);
        return this.baseService.get(`${APIConstant.subjectByClassroom}?${query}`);
    }

    getSubjectsMappedToGivenTeacher(data: any): Observable<TeacherSubject[]> {
        const query = CommonUtility.convertObjectToParams(data);
        return this.baseService.get(`${APIConstant.subjectByTeacherMapped}?${query}`);
    }

    getSubjectsMappedToGivenStudent(data: any): Observable<TeacherSubject[]> {
        const query = CommonUtility.convertObjectToParams(data);
        return this.baseService.get(`${APIConstant.subjectByStudentMapped}?${query}`);
    }

    getStudentClasses(studentProfileId: string) {

        const params = CommonUtility.convertObjectToParams({ studentProfileId });

        return this.baseService.get<any>(`${APIConstant.studentClasses}?${params}`);

    }

}
