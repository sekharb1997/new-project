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

  getUsersData(): Observable<any>{

    return this.baseService.get<any>(`${APIConstant.progressPath}` + "?assignedEmpId=234", );
 
  }

  SearchTasks(): Observable<any>{
    return this.baseService.get<any>(`${APIConstant.searchCards}` + "?searchString=Basha" );

  }
}
