import { Injectable } from "@angular/core";
import { Observable } from 'rxjs';
import { WaitingList, APIPagedResponse } from 'models';
import { APIConstant } from '../constant';
import { CRUDService, BaseService, CommonUtility } from 'projects/common/src/public-api';

@Injectable({
    providedIn: "root"
})
export class WaitingListService extends CRUDService<WaitingList>{

    constructor(protected baseService: BaseService) {
        super(baseService, APIConstant.waitinglist);
    }

    pagedData(params?: { [key: string]: any }): Observable<APIPagedResponse<WaitingList>> {
        const query = CommonUtility.convertObjectToParams(params);
        return this.baseService.get<APIPagedResponse<WaitingList>>(`${APIConstant.waitinglist}?${query}`);
    }

    bookWise(bookId: number, params?: { [key: string]: any }): Observable<WaitingList[]> {
        const queryParams = CommonUtility.convertObjectToParams(params);
        let url = `${APIConstant.books}${bookId}/waitingList`;
        if (queryParams) {
            url += `?${queryParams}`;
        }
        return this.baseService.get<WaitingList[]>(url);
    }

}