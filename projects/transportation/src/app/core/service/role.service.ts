import { Injectable } from '@angular/core';
import { APIConstant } from '../constant';
import { Observable } from 'rxjs';
import { BaseService, CRUDService, CommonUtility, AppConfigService } from 'projects/common/src/lib';
import { SecurityRole } from 'models';

@Injectable({
    providedIn: 'root',
})
export class SecurityRoleService extends CRUDService<SecurityRole> {
    constructor(protected baseService: BaseService, private configService: AppConfigService) {
        super(baseService, APIConstant.roles + "/");
    }

    getRoles(): Observable<SecurityRole[]> {
        return this.baseService.get<SecurityRole[]>(`${APIConstant.roles}`);
    }

    getRolesByRoleName(roleName: string): Observable<any> {
        const query = CommonUtility.convertObjectToParams({ roleName });
        return this.baseService.get<SecurityRole>(`${APIConstant.roles}?${query}`);
    }

    addRole(params: SecurityRole): Observable<SecurityRole> {
        const query = CommonUtility.convertObjectToParams(params);
        return this.baseService.post(`${APIConstant.roles}?${query}`, {});
    }

    deleteRole(roleName: string, forceDeleteInd: any): Observable<SecurityRole> {
        const query = CommonUtility.convertObjectToParams({ roleName, forceDeleteInd });
        return this.baseService.delete(`${APIConstant.roles}?${query}`);
    }

    configure(roleName: string, accessList: string[]): Observable<SecurityRole> {
        const query = CommonUtility.convertObjectToParams({ roleName });
        return this.baseService.put(`${APIConstant.configure}?${query}`, accessList);
    }
}
