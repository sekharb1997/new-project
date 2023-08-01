import { Injectable } from "@angular/core";
import { Observable } from 'rxjs';
import { Transaction, APIPagedResponse } from 'models';
import { APIConstant } from '../constant';
import { CRUDService, BaseService, CommonUtility } from 'projects/common/src/public-api';

@Injectable({
    providedIn: "root"
})
export class TransactionsService extends CRUDService<Transaction>{

    constructor(protected baseService: BaseService) {
        super(baseService, APIConstant.transactions);
    }

    memberTransactions(memberId: number, params?: { [key: string]: any }): Observable<Transaction[]> {
        const queryParams = CommonUtility.convertObjectToParams(params);
        let url = `${APIConstant.members}${memberId}/transactions`;
        if (queryParams) {
            url += `?${queryParams}`;
        }
        return this.baseService.get<Transaction[]>(url);
    }

    bookTransactions(bookId: number, params?: { [key: string]: any }): Observable<Transaction[]> {
        const queryParams = CommonUtility.convertObjectToParams(params);
        let url = `${APIConstant.books}${bookId}/transactions`;
        if (queryParams) {
            url += `?${queryParams}`;
        }
        return this.baseService.get<Transaction[]>(url);
    }

    returnBook(item: Transaction): Observable<Transaction> {
        return this.baseService.put(`${APIConstant.transactions}${item.id}/return`, item);
    }

    issueBook(item: Transaction): Observable<Transaction> {
        return this.baseService.post(`${APIConstant.bookissue}`, item)
    }

    count(): Observable<number> {
        return this.baseService.getWithResponseType(APIConstant.transactionsCount, "number");
    }

}