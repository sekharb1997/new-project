import { Injectable } from "@angular/core";
import { Observable } from 'rxjs';
import { APIConstant } from '../constant';
import { BaseService, CommonUtility } from 'projects/common/src/public-api';

@Injectable({
    providedIn: "root"
})
export class PunchDataService {

    constructor(protected baseService: BaseService) {
    }

    visitorReport(params: any): Observable<any> {
        const query = CommonUtility.convertObjectToParams(params);
        return this.baseService.get(`${APIConstant.punchDataVisitorReport}?${query}`);
    }

}