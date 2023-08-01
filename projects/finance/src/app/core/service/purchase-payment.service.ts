import { Injectable } from "@angular/core";
import { CRUDService, BaseService, CommonUtility } from "projects/common/src/public-api";
import { Observable } from "rxjs";
import { APIConstant } from "../constant";

@Injectable({
    providedIn: "root",
})
export class PurchasePaymentService extends CRUDService<any> {
    constructor(protected baseService: BaseService) {
        super(baseService, APIConstant.purchases);
    }

    getSuppliers() {
        return this.baseService.get(`${APIConstant.suppliers}?includeContacts=TRUE`);
    }

    getPurchases(param: any, supplierId: any) {
        const params = CommonUtility.convertObjectToParams(param);
        return this.baseService.post(`${APIConstant.purchases}/get?${params}`, [supplierId]);
    }

    getPayments(param: any) {
        const params = CommonUtility.convertObjectToParams(param);
        return this.baseService.get(`${APIConstant.purchases}/payments?${params}`);
    }

    addPayment(data: any): Observable<any> {
        return this.baseService.post<any>(`${APIConstant.purchases}/payments`, data);
    }

    updatePayment(id: number, data: any): Observable<any> {
        return this.baseService.put<any>(`${APIConstant.purchases}/payments`, data);
    }

    deletePayment(id: number): Observable<any> {
        return this.baseService.delete<any>(`${APIConstant.purchases}/payments?paymentHistoryId=${id}`);
    }

    getSupplier(supplierId: any): Observable<any> {
        return this.baseService.get(`${APIConstant.suppliers}?includeContacts=TRUE&supplierId=` + supplierId);
    }

    addSupplier(data: any): Observable<any> {
        return this.baseService.post<any>(`${APIConstant.suppliers}`, data);
    }

    updateSupplier(data: any): Observable<any> {
        return this.baseService.put<any>(`${APIConstant.suppliers}`, data);
    }

    deleteSupplier(params?: { [key: string]: any }) {
        let url: string = APIConstant.suppliers;
        const query = CommonUtility.convertObjectToParams(params);
        if (query) {
            url += `?${query}`;
        }
        return this.baseService.delete<any>(url);
    }

    getSupplierContact(supplierId: any): Observable<any> {
        return this.baseService.get(`${APIConstant.suppliers}/contacts?supplierId=` + supplierId);
    }

    addSupplierContact(data: any): Observable<any> {
        return this.baseService.post<any>(`${APIConstant.suppliers}/contacts`, data);
    }

    updateSupplierContact(data: any): Observable<any> {
        return this.baseService.put<any>(`${APIConstant.suppliers}/contacts`, data);
    }

    deleteSupplierContact(params?: { [key: string]: any }) {
        let url: string = APIConstant.suppliers + '/contacts';
        const query = CommonUtility.convertObjectToParams(params);
        if (query) {
            url += `?${query}`;
        }
        return this.baseService.delete<any>(url);
    }
}
