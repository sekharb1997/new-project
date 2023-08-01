import { Injectable } from "@angular/core";
import { CRUDService, BaseService, CommonUtility } from "projects/common/src/public-api";
import { SalaryStatementData } from 'models';
import { APIConstant } from "../constant";
import { Observable } from "rxjs";

@Injectable({
    providedIn: "root",
})
export class SalaryStatementService extends CRUDService<SalaryStatementData> {
    constructor(protected baseService: BaseService) {
        super(baseService, APIConstant.salaryStatement);
    }

    getPaySlip(data: any): Observable<any> {
        const params = CommonUtility.convertObjectToParams(data);
        return this.baseService.get(`${APIConstant.paySlip}?${params}`); }

}
