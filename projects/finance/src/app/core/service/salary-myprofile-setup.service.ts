import { Injectable } from "@angular/core";
import { CRUDService, BaseService } from "projects/common/src/public-api";
import { SalarySetup } from 'models';
import { APIConstant } from "../constant";

@Injectable({
    providedIn: "root",
})
export class SalarySetupMyProfileService extends CRUDService<SalarySetup> {
    constructor(protected baseService: BaseService) {
        super(baseService, APIConstant.salarySetupsMyProfile);
    }

}
