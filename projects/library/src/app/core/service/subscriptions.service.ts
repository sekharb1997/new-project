import { Injectable } from "@angular/core";
import { Subscription } from 'models';
import { Observable } from 'rxjs';
import { APIConstant } from '../constant';
import { CRUDService, BaseService } from 'projects/common/src/public-api';

@Injectable({
    providedIn: "root"
})
export class SubscriptionsService extends CRUDService<Subscription>{

    constructor(protected baseService: BaseService) {
        super(baseService, APIConstant.subscriptions);
    }

    latest(memberId: number): Observable<Subscription> {
        let url = `${APIConstant.members}${memberId}/subscriptions?showLatest=YES`;
        return this.baseService.get<Subscription>(url);
    }

    history(memberId: number): Observable<Subscription[]> {
        let url = `${APIConstant.members}${memberId}/subscriptions?showLatest=NO`;
        return this.baseService.get<Subscription[]>(url);
    }

    reportByStatus(): Observable<{ [key: string]: number }> {
        return this.baseService.get(APIConstant.subscriptionsReportByStatus);
    }

}