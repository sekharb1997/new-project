import { Injectable } from "@angular/core";
import { NotificationType, School, SmsSetup } from "models";
import { CRUDService, BaseService, CommonUtility } from "projects/common/src/public-api";
import { Observable } from 'rxjs';
import { APIConstant } from "../constant";

@Injectable({
    providedIn: "root",
})
export class PaymentGatewayService extends CRUDService<any> {
    constructor(protected baseService: BaseService) {
        super(baseService, APIConstant.paymentGateway + "/");
    }

    postPayment(body: any, product: string = 'FEE_PAYMENT'): Observable<any[]> {
        let params = CommonUtility.convertObjectToParams({ product });
        return this.baseService.post<any[]>(`${APIConstant.paymentGateway}?${params}`, body);
    }

    processPayment(transactionId): Observable<any[]> {
        let params = CommonUtility.convertObjectToParams({ transactionId });
        return this.baseService.post<any[]>(`${APIConstant.processPayment}?${params}`, {});
    }

}