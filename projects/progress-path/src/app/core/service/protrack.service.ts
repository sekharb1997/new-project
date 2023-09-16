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


  search(seach: string, department: any): Observable<any> {
    const params = CommonUtility.convertObjectToParams({
      searchString: seach,
      departmentName: department
    });
    return this.baseService.get<any>(`${APIConstant.searchProBoard}?${params}`);
  }
  
  getUsersData(employeeId): Observable<any>{

    return this.baseService.get<any>(`${APIConstant.progressPath}` + "?assignedEmpId="+employeeId, );
 
  }

  getAllEmployeeImages(): Observable<any> {
    return this.baseService.get<any>(`${APIConstant.basePath}/documents/allFilesInFolder?module=Employees`);
}


  SearchTasks(): Observable<any>{
    return this.baseService.get<any>(`${APIConstant.searchCards}` + "?searchString=Basha" );
  }

  advanceSearchFilter(params: any, data: any): Observable<any> {
    return this.baseService.post(`${APIConstant.searchProBoard}?departmentName=${params}`, data);
  }

  getHistoryComment(): Observable<any>{
    return this.baseService.get<any>(`${APIConstant.getCardHistory}` + "?taskId=10");
  }


  getCommentS(): Observable<any>{
    return this.baseService.get<any>(`${APIConstant.getComments}`+ "by-taskid?taskId=1");
  }

  PostCommentS(data:any): Observable<any>{
    return this.baseService.post<any>(APIConstant.postComments,data);
  }

}
