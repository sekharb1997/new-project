

import { Injectable } from "@angular/core";
import { Observable } from 'rxjs';
import { Purchase } from 'models';
import { APIConstant } from '../constant';
import { CRUDService, BaseService } from 'projects/common/src/public-api';

@Injectable({
    providedIn: "root"
})
export class PurchaseService extends CRUDService<Purchase>{

    constructor(protected baseService: BaseService) {
        super(baseService, APIConstant.purchases);
    }

    book(id: number): Observable<Purchase[]> {
        return this.baseService.get<Purchase[]>(`${APIConstant.books}${id}/purchases`);
    }

}