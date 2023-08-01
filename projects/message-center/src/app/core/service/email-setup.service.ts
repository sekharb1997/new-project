import { Injectable } from "@angular/core";
import { EmailSetup } from "models";
import { CRUDService, BaseService, CommonUtility } from "projects/common/src/public-api";
import { Observable } from 'rxjs';
import { APIConstant } from "../constant";

@Injectable({
    providedIn: "root",
})
export class EmailSetupService extends CRUDService<EmailSetup> {
    constructor(protected baseService: BaseService) {
        super(baseService, APIConstant.emailSetup + "/");
    }

    getEmailSetup(): Observable<EmailSetup> {
        let params = CommonUtility.convertObjectToParams({ notificationType: 'EMAIL' });
        return this.baseService.get<EmailSetup>(`${APIConstant.smsSetup}?${params}`);
    }

    deleteEmailSetup(emailSetupId: number): Observable<void> {
        const params = CommonUtility.convertObjectToParams({ emailSetupId });
        return this.baseService.delete(`${APIConstant.emailSetup}?${params}`);
    }

    updateEmailSetup(data: EmailSetup): Observable<EmailSetup> {
        return this.baseService.put(`${APIConstant.emailSetup}`, data);
    }

}