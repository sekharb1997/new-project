import { Injectable } from "@angular/core";
import { CRUDService, BaseService, CommonUtility } from "projects/common/src/public-api";
import { Observable } from "rxjs";
import { APIConstant } from "../constant";

@Injectable({
    providedIn: "root",
})
export class DashboardService extends CRUDService<any> {
    constructor(protected baseService: BaseService) {
        super(baseService, APIConstant.employeeStrength + "/");
    }

    getEmployeeStrength(data: any): Observable<any[]> {
        const query = CommonUtility.convertObjectToParams(data);
        return this.baseService.get(`${APIConstant.employeeStrength}?${query}`);
    }

    getStudentStrength(data: any): Observable<any[]> {
        const query = CommonUtility.convertObjectToParams(data);
        return this.baseService.get(`${APIConstant.studentStrength}?${query}`);
    }

    getStudentAttendance(data: any): Observable<any[]> {
        const query = CommonUtility.convertObjectToParams(data);
        return this.baseService.get(`${APIConstant.studentAttendance}?${query}`);
    }

    getEmployeeAttendance(data: any): Observable<any[]> {
        const query = CommonUtility.convertObjectToParams(data);
        return this.baseService.get(`${APIConstant.employeeAttendance}?${query}`);
    }

    getEndPoints() : Observable<any[]>{
        return this.baseService.get(`${APIConstant.endpoints}?status=Pending`);
    }

    callSetupAPIs(url: any) : Observable<any[]>{
        return this.baseService.post(`${url}`, null);
    }
}