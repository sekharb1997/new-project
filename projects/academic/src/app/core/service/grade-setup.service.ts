import { Injectable } from "@angular/core";
import { CRUDService, BaseService } from "projects/common/src/public-api";
import { APIConstant } from "../constant";
import { GradeSetup } from 'projects/model/grade';

@Injectable({
    providedIn: "root",
})
export class GradeSetupService extends CRUDService<GradeSetup> {
    constructor(protected baseService: BaseService) {
        super(baseService, APIConstant.gradeSetup);
    }

    copyGradeSetup(data: any) {
        return this.baseService.post<any>(`${APIConstant.copyGradeSetup}`, data);
    }
}
