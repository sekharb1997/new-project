import { Injectable } from "@angular/core";
import { Observable } from "rxjs";
import { CRUDService, BaseService, CommonUtility } from "projects/common/src/public-api";
import { APIConstant } from "../constant";
import { DigitalDiaryList } from "models";

@Injectable({
  providedIn: "root",
})
export class DigitalDiaryService extends CRUDService<DigitalDiaryList> {
  constructor(protected baseService: BaseService) {
    super(baseService, APIConstant.timetable);
  }

  getDigitalDiary(data: any): Observable<any[]> {
    const query = CommonUtility.convertObjectToParams(data);
    return this.baseService.get(`${APIConstant.getDigitalDiary}?${query}`);
  }

  deleteDigitalDiary(data: any): Observable<any[]> {
    const query = CommonUtility.convertObjectToParams(data);
    return this.baseService.delete(`${APIConstant.getDigitalDiary}?${query}`);
  }

  addDigitalDiary(data: any): Observable<any[]> {
    return this.baseService.post(`${APIConstant.getDigitalDiary}`, data);
  }

  updateDigitalDiary(data: any): Observable<any[]> {
    return this.baseService.put(`${APIConstant.getDigitalDiary}`, data);
  }

  getNonUsers = () => {
    return this.baseService.get(`${APIConstant.nonUsers}`);
  }
}
