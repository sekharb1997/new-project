import { Injectable } from "@angular/core";
import { CRUDService, BaseService, CommonUtility } from "projects/common/src/public-api";

import {Assignment, AssignmentStudentProfile, MappedUnMappedResponse, AssignmentStudentMapping} from 'models';
import { Observable } from "rxjs";
import {APIConstant} from "../constant/api.constants";
import {environment} from "../../../environments/environment";

@Injectable({
    providedIn: "root",
})
export class AssignmentService extends CRUDService<Assignment> {

    constructor(protected baseService: BaseService) {
        super(baseService, APIConstant.assignments + '/');
    }


    getAssignmentsByChapterId(data: any): Observable<Assignment[]> {
        const query = CommonUtility.convertObjectToParams(data);
        return this.baseService.get(`${APIConstant.assignments}/byChapterId?${query}`);
    }

    getAssignmentsByChapterIdForStudentWork(chapterId: number,  academicYear: string): Observable<Assignment[]> {
        let query = "chapterId="+ chapterId+"&status=COMPLETED&status=ASSIGNED";
        if (academicYear) {
            query = query + "&academicYear=" +academicYear;
        }
        return this.baseService.get(`${APIConstant.assignments}/byChapterId?${query}`);
    }

    unPublishAssignment(data: any): Observable<AssignmentStudentMapping> {
        let query = CommonUtility.convertObjectToParams(data);
        return this.baseService.put(`${APIConstant.assignments}/un-publish?${query}`, null);
    }

    getStudentsMapping(data: any): Observable<MappedUnMappedResponse<AssignmentStudentProfile>> {
        const query = CommonUtility.convertObjectToParams(data);
        return this.baseService.get(`${APIConstant.assignments}/students/mapping?${query}`);
    }

    mapStudentsToAssignment(assignmentId: number, classroomId: number, mappedStudents: any): Observable<MappedUnMappedResponse<AssignmentStudentProfile>> {
        const params = CommonUtility.convertObjectToParams({ assignmentId, classroomId });
        return  this.baseService.post(`${APIConstant.assignments}/students/mapStudents?${params}`, mappedStudents);
    }

    getStudentsByAssignmentId(data: any): Observable<AssignmentStudentMapping[]> {
        let query = CommonUtility.convertObjectToParams(data);
        return this.baseService.get(`${APIConstant.assignments}/students/byAssignmentId?${query}`);
    }

    updateStudentAssignment(data: AssignmentStudentMapping): Observable<AssignmentStudentMapping> {
        return this.baseService.put(`${APIConstant.assignments}/students`, data);
    }

    rejectStudentAssignment(data: any): Observable<AssignmentStudentMapping> {
        let query = CommonUtility.convertObjectToParams(data);
        return this.baseService.put(`${APIConstant.assignments}/students/reject?${query}`, null);
    }

    unApproveStudentAssignment(data: any): Observable<AssignmentStudentMapping> {
        let query = CommonUtility.convertObjectToParams(data);
        return this.baseService.put(`${APIConstant.assignments}/students/un-approve?${query}`, null);
    }

    approveStudentAssignment(data: any): Observable<AssignmentStudentMapping> {
        let query = CommonUtility.convertObjectToParams(data);
        return this.baseService.put(`${APIConstant.assignments}/students/approve?${query}`, null);
    }

    getAssignmentsByStudentProfileId(data: any): Observable<AssignmentStudentMapping[]> {
        let query = CommonUtility.convertObjectToParams(data);
        return this.baseService.get(`${APIConstant.assignments}/students/byStudentProfileId?${query}`);
    }

    getReportAssignmentsByAssignmentId(data: any): Observable<AssignmentStudentMapping[]> {
        let query = CommonUtility.convertObjectToParams(data);
        return this.baseService.get(`${APIConstant.assignments}/students/report?${query}`);
    }

    submitStudentAssignment(params: any, data: AssignmentStudentMapping): Observable<AssignmentStudentMapping> {
        let query = CommonUtility.convertObjectToParams(params);
        return this.baseService.put(`${APIConstant.assignments}/students/submit?${query}`, data);
    }


    deleteFileAssignment(data: any){
        return this.baseService.delete(`${environment.apiPath}/documents?module=Assignments&fileName=${data.classroomId}/${data.subjectId}/${data.assignmentId}/${data.fileName}`);
    }

    deleteFileStudent(data: any){
        return this.baseService.delete(`${environment.apiPath}/documents?module=Assignments&fileName=${data.classroomId}/${data.subjectId}/${data.assignmentId}/${data.studentProfileId}/${data.fileName}`);

    }
}
