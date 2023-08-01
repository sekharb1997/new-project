import { Injectable } from '@angular/core';
import { APIConstant } from '../constant';

import { Observable } from 'rxjs';
import { Student, APIPagedResponse, SecurityUser } from 'models';
import { BaseService, CRUDService, CommonUtility, AppConfigService, CommonAPIConstant } from 'projects/common/src/lib';

@Injectable({
    providedIn: 'root',
})
export class SecurityService extends CRUDService<Student> {
    constructor(protected baseService: BaseService, private configService: AppConfigService) {
        super(baseService);
    }



    search(seach: string): Observable<Student[]> {
        const params = CommonUtility.convertObjectToParams({
            searchString: seach,
        });
        return this.baseService.get<Student[]>(`${APIConstant.searchStudent}?${params}`);
    }

    basicInfo(studentProfileId: number): Observable<Student> {
        return this.baseService.get<Student>(`${APIConstant.studentBasicInfo}?studentProfileId=${studentProfileId}`);
    }



    allSecurityUser(params: any): Observable<SecurityUser[]> {
        const query = CommonUtility.convertObjectToParams(params);
        return this.baseService.get(`${APIConstant.allSecurityUser}?${query}`);
    }

    deleteUser(employeeProfileId: number, appName: string): Observable<APIPagedResponse<boolean>> {
        // return this.baseService.delete(`${APIConstant.allSecurityUser}/${employeeProfileId}`);
        return this.baseService.delete(`${APIConstant.allSecurityUser}?appName=${appName}&employeeProfileId=${employeeProfileId}&forceDeleteInd=true`);
    }

    getNonUsers = () => {
        return this.baseService.get<SecurityUser[]>(`${APIConstant.nonUsers}`);
    }

    addSecurity(data: SecurityUser): Observable<SecurityUser> {
        return this.baseService.post(`${APIConstant.security}`, data);
    }

    updateSecurity(id: number, data: SecurityUser): Observable<SecurityUser> {
        return this.baseService.put(`${APIConstant.security}`, data);
    }
    assignRole(): Observable<any[]> {
        return this.baseService.get<any[]>(`${this.configService._config.apiPath}${CommonAPIConstant.role}`);
    }

    getParentUsers(params: any): Observable<SecurityUser[]> {
        const query = CommonUtility.convertObjectToParams(params);
        return this.baseService.get(`${APIConstant.parentUsers}?${query}`);
    }

    getNonParentUsers(params: any): Observable<SecurityUser[]> {
        const query = CommonUtility.convertObjectToParams(params);
        return this.baseService.get(`${APIConstant.nonParentUsers}?${query}`);
    }

    createParentUser(data: any): Observable<any> {
        return this.baseService.post(`${APIConstant.createAccount}`, data);
    }

    
    deleteParent(userAppAccessId: number): Observable<APIPagedResponse<boolean>> {
        return this.baseService.delete(`${APIConstant.deleteParent}?userAppAccessId=${userAppAccessId}`);
    }

}
