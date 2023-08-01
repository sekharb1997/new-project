import { Injectable } from "@angular/core";
import { CRUDService, BaseService } from "projects/common/src/public-api";
import { Admission } from 'models';
import { APIConstant } from "../constant";
import { Observable } from 'rxjs';

@Injectable({
    providedIn: "root",
})
export class EnquiryDetailService extends CRUDService<Admission> {
    constructor(protected baseService: BaseService) {
        super(baseService, APIConstant.enquiries);
    }

    getEnquiry(enquiryId: number): Observable<Admission> {
        return this.baseService.get<Admission>(`${APIConstant.enquiries}?enquiryId=` + enquiryId);
    }

    addDetail(data: Admission): Observable<Admission> {
        return this.baseService.post(`${APIConstant.enquiries}`, data);
    }

    updateDetail(data: Admission): Observable<Admission> {
        return this.baseService.put(`${APIConstant.enquiries}`, data);
    }
}
