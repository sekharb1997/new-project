import { Injectable } from '@angular/core';
import { DocumentTemplateSetup } from 'models';
import { BaseService, CommonUtility, CRUDService } from 'projects/common/src/lib';
import { APIConstant } from '../constant/api.constant';

@Injectable({
    providedIn: 'root',
})
export class DocumentTemplateSetupService extends CRUDService<DocumentTemplateSetup> {
    constructor(protected baseService: BaseService) {
        super(baseService, APIConstant.documentTemplateSetup);
    }

    getDocumentByCategory(category){
        return this.baseService.get(`${APIConstant.documentByCategory}?category=${category}&isDefault=TRUE&includePreviews=TRUE`);
    }

    updateDocumentTemplate(params: any){
        return this.baseService.put(`${APIConstant.updateDocumentTemplate}`, params);
    }

    getDocumentTemplates(data: any){
        const params = CommonUtility.convertObjectToParams(data);
        return this.baseService.get(`${APIConstant.updateDocumentTemplate}?${params}`);
    }
}
