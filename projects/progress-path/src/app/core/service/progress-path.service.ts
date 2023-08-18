import { Injectable } from "@angular/core";
import { Observable, of } from "rxjs";
import { CRUDService, BaseService, CommonUtility, CommonConstant } from "projects/common/src/public-api";
import { APIConstant, PublicAPI } from "../constant";
import { Classroom, Course, Degree, Department, School } from "models";
import { catchError, mergeMap } from "rxjs/operators";
import { Images } from "@attendance-core";
import { HttpClient } from "@angular/common/http";

@Injectable({
    providedIn: "root",
})
export class ProgressPathService extends CRUDService<any> {
    constructor(protected baseService: BaseService,
        private http: HttpClient) {
        super(baseService, APIConstant.progresspath + "/");
    }

    getDepartments() {
        return this.baseService.get(`${APIConstant.departments}`);
    }

    getStatusByDepatment(department) {
        return this.baseService.get(`${APIConstant.statusByDepartment}?departmentName=${department}`);
    }

    deleteStatus(statusId, department) {
        return this.baseService.delete(`${APIConstant.deleteStatusByDepartment}?departmentName=${department}&statusId=${statusId}`);
    }

    getDefaultTaskStates() {
        return this.baseService.get(`${APIConstant.defaultTaskStates}`);
    }

    addStatus(data) {
        return this.baseService.post(`${APIConstant.addStatus}?departmentName=${data.departmentName}`, data);
    }

    updateStatus(data) {
        return this.baseService.put(`${APIConstant.updateStatus}?departmentName=${data.departmentName}&statusId=${data.statusId}`, data);
    }
}
