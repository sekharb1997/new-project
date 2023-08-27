import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { BaseService, CRUDService } from 'projects/common/src/public-api';
import { APIConstant, PublicAPI } from "../constant/api.constant";


@Injectable({
  providedIn: 'root'
})
export class ProtrackService  extends CRUDService<any> {

  constructor(private http:HttpClient, protected baseService: BaseService) { 
    super(baseService, APIConstant.progressPath + "/");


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


}
