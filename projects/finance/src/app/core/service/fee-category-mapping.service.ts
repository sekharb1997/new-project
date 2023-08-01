import { Injectable } from '@angular/core';
import { APIConstant } from '@finance-core';
import { FeeCategory } from 'models';
import { BaseService, CommonUtility, CRUDService } from 'projects/common/src/public-api';
import { Observable } from 'rxjs/internal/Observable';

@Injectable({
  providedIn: 'root'
})
export class FeeCategoryMappingService extends CRUDService<FeeCategory> {

  constructor(protected baseService: BaseService) {
    super(baseService, APIConstant.categoryMapping + "/");
  }

  getStudentFeeCategoryMappingByClassroomId(classroomId: number): Observable<FeeCategory[]> {
    const params = CommonUtility.convertObjectToParams({ classroomId });
    return this.baseService.get<FeeCategory[]>(`${APIConstant.categoryMapping}?${params}`);
  }

  getStudentFeeCategoryMappingByProfileId(studentProfileId: number): Observable<FeeCategory> {
    const params = CommonUtility.convertObjectToParams({ studentProfileId });
    return this.baseService.get<FeeCategory>(`${APIConstant.categoryMapping}?${params}`);
  }

  updateStudentFeeCategoryMapping(categoryMapping: any): Observable<any> {
    return this.baseService.put<FeeCategory>(`${APIConstant.categoryMapping}`, categoryMapping);
  }
}
