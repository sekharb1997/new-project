import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { BaseService, CRUDService, CommonUtility } from 'projects/common/src/public-api';
import { APIConstant, PublicAPI } from "../constant/api.constant";


@Injectable({
  providedIn: 'root'
})
export class ProtrackService extends CRUDService<any> {

  constructor(private http: HttpClient, protected baseService: BaseService) {
    super(baseService, APIConstant.progressPath + "/");


  }

  getUsersData(): Observable<any> {

    return this.baseService.get<any>(`${APIConstant.progressPath}` + "?assignedEmpId=234",);

  }

  search(seach: string, department: any): Observable<any> {
    const params = CommonUtility.convertObjectToParams({
      searchString: seach,
      departmentName: department
    });
    return this.baseService.get<any>(`${APIConstant.searchProBoard}?${params}`);
  }

  advanceSearchFilter(params: any, data: any): Observable<any> {
    return this.baseService.post(`${APIConstant.searchProBoard}?departmentName=${params}`, data);
  }
}
