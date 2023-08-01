import { Injectable } from "@angular/core";
import { CRUDService, BaseService, CommonUtility } from "projects/common/src/public-api";
import { APIConstant } from "../constant";
import { ReportCardSetup, TemplateData } from 'projects/model/report-card';
import { Observable } from 'rxjs';

@Injectable({
    providedIn: "root",
})
export class ReportCardSetupService extends CRUDService<ReportCardSetup> {
    constructor(protected baseService: BaseService) {
        super(baseService, APIConstant.reportCardSetup);
    }

    getTemplate(params: any): Observable<TemplateData[]> {
        const query = CommonUtility.convertObjectToParams(params);
        return this.baseService.get(`${APIConstant.reportCardTemplate}?${query}`);
    }
}
