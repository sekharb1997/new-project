



import { Injectable } from '@angular/core';
import { APIConstant } from '../constant';
// import { EmployeeBasicInfo } from '../../shared/components/add-edit-role/node_modules/models';
import { Observable } from 'rxjs';
// import { BaseService, CommonUtility } from '../../shared/components/add-edit-role/node_modules/projects/common/src/public-api';
import { EmployeeBasicInfo } from 'models';
import { BaseService, CommonUtility } from 'projects/common/src/lib';

@Injectable({
    providedIn: 'root',
})
export class SearchService {

    constructor(protected baseService: BaseService) {
    }

}
