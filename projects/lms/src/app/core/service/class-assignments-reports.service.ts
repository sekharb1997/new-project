import { Injectable } from '@angular/core';
import {BaseService, CRUDService} from "../../../../../common/src/lib/service";
import {APIConstant} from "../constant/api.constants";
import {CommonUtility} from "../../../../../common/src/lib/utilities";

@Injectable({
  providedIn: 'root'
})
export class ClassAssignmentsReportsService extends CRUDService<any> {

    constructor(protected baseService: BaseService) {
        super(baseService, APIConstant.basePath);
    }

    GetAssigmentStatusReportByClass(params: any) {
        const query = CommonUtility.convertObjectToParams(params);
        return this.baseService.get(`${APIConstant.assigmentStatusReportByClass}?${query}`);
    }

    GetSubjectWiseAssigmentStatusReportByClass(params: any) {
        const query = CommonUtility.convertObjectToParams(params);
        return this.baseService.get(`${APIConstant.subjectWiseAssigmentStatusReportByClass}?${query}`);
    }

    GetSubjectWiseAssigmentMarksReportByClass(params: any) {
        const query = CommonUtility.convertObjectToParams(params);
        return this.baseService.get(`${APIConstant.subjectWiseAssigmentMarksReportByClass}?${query}`);
    }

    GetAssigmentGradeReportByClass(params: any) {
        const query = CommonUtility.convertObjectToParams(params);
        return this.baseService.get(`${APIConstant.assigmentGradeReportByClass}?${query}`);
    }

    getSubjectWiseAssigmentGradeReportByClass(params: any) {
        const query = CommonUtility.convertObjectToParams(params);
        return this.baseService.get(`${APIConstant.subjectWiseAssigmentGradeReportByClass}?${query}`);
    }


}
