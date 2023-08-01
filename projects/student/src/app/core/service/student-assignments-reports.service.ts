import { Injectable } from '@angular/core';
import {BaseService, CRUDService} from "../../../../../common/src/lib/service";
import {Student} from "models";
import {APIConstant} from "../constant";
import {CommonUtility} from "../../../../../common/src/lib/utilities";

@Injectable({
  providedIn: 'root'
})
export class StudentAssignmentsReportsService extends CRUDService<Student> {

    constructor(protected baseService: BaseService) {
        super(baseService, APIConstant.student);
    }

    getAllStudentAssignmentStatusReport(params: any){
        const query = CommonUtility.convertObjectToParams(params);
        return this.baseService.get(`${APIConstant.assignmentReports}?${query}`);
    }
    getSubjectwiseAssignmentsReports(params: any) {
        const query = CommonUtility.convertObjectToParams(params);
        return this.baseService.get(`${APIConstant.studentsAssignmentReports}?${query}`);
    }

    getSubjectwiseMarksReport(params: any) {
    const query = CommonUtility.convertObjectToParams(params);
    return this.baseService.get(`${APIConstant.studentSubjectwiseMarksReport}?${query}`);
    }

    getStudentAssignmentGradeReport(params: any) {
        const query = CommonUtility.convertObjectToParams(params);
        return this.baseService.get(`${APIConstant.studentAssignmentGradeReport}?${query}`);
    }

    getSubjectWiseStudentAssignmentGradeReport(params: any) {
        const query = CommonUtility.convertObjectToParams(params);
        return this.baseService.get(`${APIConstant.studentSubjectwiseAssignmentGradeReport}?${query}`);
    }

}
