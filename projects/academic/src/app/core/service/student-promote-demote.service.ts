import { Injectable } from "@angular/core";
import { CRUDService, BaseService, CommonUtility } from "projects/common/src/public-api";
import { APIConstant } from "../constant";
import { Observable } from 'rxjs';
import { StudentPromoteDemote, Tree } from 'models';

@Injectable({
    providedIn: "root",
})
export class StudentPromoteDemoteService extends CRUDService<StudentPromoteDemote> {
    constructor(protected baseService: BaseService) {
        super(baseService, APIConstant.studentPromote);
    }

    promoteClassroom(classRoomId: number): Observable<Tree[]> {
        return this.baseService.get<Tree[]>(`${APIConstant.classRoomPromote}?fromClassroomId=${classRoomId}`);
    }

    demoteClassroom(classRoomId: number): Observable<Tree[]> {
        return this.baseService.get<Tree[]>(`${APIConstant.classRoomDemote}?fromClassroomId=${classRoomId}`);
    }

    getStudentPromoteData(data: any): Observable<any[]> {
        const query = CommonUtility.convertObjectToParams(data);
        return this.baseService.get(`${APIConstant.studentPromote}?${query}`);
    }

    getStudentDemoteData(data: any): Observable<any[]> {
        const query = CommonUtility.convertObjectToParams(data);
        return this.baseService.get(`${APIConstant.studentDemote}?${query}`);
    }

    saveStudentPromote(params: any, data: any): Observable<any> {
        const query = CommonUtility.convertObjectToParams(params);
        return this.baseService.post(`${APIConstant.promote}?${query}`, data);
    }

    saveStudentDemote(params: any, data: any): Observable<any> {
        const query = CommonUtility.convertObjectToParams(params);
        return this.baseService.post(`${APIConstant.demote}?${query}`, data);
    }
}
