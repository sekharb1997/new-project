import { Injectable } from '@angular/core';
import { Student, } from 'models';
import { BaseService, CRUDService, AppConfigService } from 'projects/common/src/lib';
import { APIConstant } from '../constant/api.constant';

@Injectable({
    providedIn: 'root',
})
export class DocuementsService extends CRUDService<Student> {
    constructor(protected baseService: BaseService) {
        super(baseService);
    }

    getDocumentCategories() {
        return this.baseService.get(`${APIConstant.documentByCategory}`);
    }

    getTemplateVariables(category: any) {
        return this.baseService.get(`${APIConstant.templateVariables}?category=${category}`);
    }

    getStudentDocuments(studentProfileId: any, category: any, params: any) {
        return this.baseService.post(`${APIConstant.studentDocuments}?studentProfileId=${studentProfileId}&category=${category}&regenerateFlag=true`, params);
    }
    basicPostInfo(searchStudentProfileId: number) {
        return this.baseService.post(`${APIConstant.postInfo}?searchStudentProfileId=${searchStudentProfileId}`, null)
    }
}
