import { Injectable } from "@angular/core";
import { NotificationType, School, SmsSetup } from "models";
import { CRUDService, BaseService, CommonUtility } from "projects/common/src/public-api";
import { Observable } from 'rxjs';
import { APIConstant } from "../constant";

@Injectable({
    providedIn: "root",
})
export class SmsSetupService extends CRUDService<SmsSetup> {
    constructor(protected baseService: BaseService) {
        super(baseService, APIConstant.smsSetup + "/");
    }

    getSmsSetup(): Observable<SmsSetup> {
        let params = CommonUtility.convertObjectToParams({ notificationType: 'SMS' });
        return this.baseService.get<SmsSetup>(`${APIConstant.smsSetup}?${params}`);
    }

    deleteSmsSetup(smsSetupId: number): Observable<void> {
        const params = CommonUtility.convertObjectToParams({ smsSetupId });
        return this.baseService.delete(`${APIConstant.smsSetup}?${params}`);
    }

    updateSmsSetup(data: SmsSetup): Observable<SmsSetup> {
        return this.baseService.put(`${APIConstant.smsSetup}`, data);
    }

}