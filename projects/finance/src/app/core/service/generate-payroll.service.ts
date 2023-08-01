import { Injectable } from "@angular/core";
import { CRUDService, BaseService } from "projects/common/src/public-api";
import { PayrollGenerateData } from 'models';
import { APIConstant } from "../constant";

@Injectable({
    providedIn: "root",
})
export class GeneratePayrollService extends CRUDService<PayrollGenerateData> {
    constructor(protected baseService: BaseService) {
        super(baseService, APIConstant.payrollGenerate);
    }

    generatePayroll(salaryData: any) {
        return this.baseService.post(`${APIConstant.payrollGenerate}?payrollMonth=` + salaryData.payrollMonth, salaryData);
    }
}
