import { Injectable } from "@angular/core";
import { Observable } from 'rxjs';
import { APIConstant } from '../constant';
import { APIPagedResponse, Member, BookSearch, Transaction, Subscription } from 'models';
import { BaseService, CommonUtility } from 'projects/common/src/public-api';

@Injectable({
    providedIn: "root"
})
export class ReportService {

    constructor(protected baseService: BaseService) {
    }

    member(params: any): Observable<APIPagedResponse<Member>> {
        const query = CommonUtility.convertObjectToParams(params);
        return this.baseService.get(`${APIConstant.membersReport}?${query}`);
    }

    book(params: any): Observable<APIPagedResponse<BookSearch>> {
        const query = CommonUtility.convertObjectToParams(params);
        return this.baseService.get(`${APIConstant.booksReport}?${query}`);
    }

    transactions(params: any): Observable<APIPagedResponse<Transaction>> {
        const query = CommonUtility.convertObjectToParams(params);
        return this.baseService.get(`${APIConstant.transactionsReport}?${query}`);
    }

    transactionByDueDate(data: any): Observable<APIPagedResponse<Transaction>> {
        const query = CommonUtility.convertObjectToParams(data);
        return this.baseService.get(`${APIConstant.transactionsByDueDateReport}?${query}`);
    }

    subscriptionsByStatus(params: any): Observable<APIPagedResponse<Subscription>> {
        const query = CommonUtility.convertObjectToParams(params);
        return this.baseService.get(`${APIConstant.subscriptionsByStatusReport}?${query}`)
    }

    subscriptionsExpiringSoon(data: any): Observable<APIPagedResponse<Subscription>> {
        const query = CommonUtility.convertObjectToParams(data);
        return this.baseService.get(`${APIConstant.subscriptionsExpiringSoonReport}?${query}`)
    }
}