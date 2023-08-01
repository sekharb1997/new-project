import { APIConstant } from '@academic-core';
import { Injectable } from '@angular/core';
import { BaseService, CommonUtility, CRUDService } from 'projects/common/src/public-api';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class HallTicketService extends CRUDService<any> {

  constructor(protected baseService: BaseService) {
    super(baseService, APIConstant.hallTicket + "/");
  }

  getSubjectHallTicketMapping(data: any): Observable<any[]> {
    const query = CommonUtility.convertObjectToParams(data);
    return this.baseService.get(`${APIConstant.hallTicket}?${query}`);
  }

  addOrUpdateStudentHallTicketMapping(data: any[]): Observable<any[]> {
    return this.baseService.post(`${APIConstant.hallTicket}`, data);
  }

  downloadHallTickets(queryParam: any, data: any): Observable<any> {
    const query = CommonUtility.convertObjectToParams(queryParam);
    return this.baseService.post(`${APIConstant.hallTicketDownload}?${query}`, data);
  }
}
