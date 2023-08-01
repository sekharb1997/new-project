import { Injectable } from '@angular/core';
import {BaseService, CRUDService} from "../../../../../common/src/lib/service";
import {CommonUtility} from "../../../../../common/src/lib/utilities";
import {APIConstant} from "../constant/api.constants";

@Injectable({
  providedIn: 'root'
})
export class TeacherAssignmentsReportsService extends CRUDService<any> {

    constructor(protected baseService: BaseService) {
        super(baseService, APIConstant.basePath);
    }
    getAllAssignmentStatusReportByTeacher(params: any){
        const query = CommonUtility.convertObjectToParams(params);
        return this.baseService.get(`${APIConstant.allAssignmentsStatusReportByTeacher}?${query}`);
    }
    GetSubjectWiseAssigmentStatusReportByTeacher(params: any) {
        const query = CommonUtility.convertObjectToParams(params);
        return this.baseService.get(`${APIConstant.subjectWiseSatusReportByTeacher}?${query}`);
    }
    GetSubjectWiseAssigmentMarksReportByTeacher(params: any) {
        const query = CommonUtility.convertObjectToParams(params);
        return this.baseService.get(`${APIConstant.subjectWiseMarksReportByTeacher}?${query}`);
    }

    GetAssigmentGradeReportByTeacher(params: any) {
        const query = CommonUtility.convertObjectToParams(params);
        return this.baseService.get(`${APIConstant.assignmentGradeReportByTeacher}?${query}`);
    }

    GetSubjectWiseAssigmentGradeReportByTeacher(params: any) {
        const query = CommonUtility.convertObjectToParams(params);
        return this.baseService.get(`${APIConstant.subjectWiseAssigmentGradeReportByTeacher}?${query}`);
    }

    getEmployeeDetails(params: any) {
        const query = CommonUtility.convertObjectToParams(params);
        return this.baseService.get(`${APIConstant.teachersMappedToClassRoom}?${query}`);
    }





}
