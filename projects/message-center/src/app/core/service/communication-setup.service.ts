import { Injectable } from "@angular/core";
import { EmailSetup } from "models";
import { CRUDService, BaseService, CommonUtility } from "projects/common/src/public-api";
import { APIConstant } from "../constant";

@Injectable({
    providedIn: "root",
})
export class CommunicationSetupService extends CRUDService<EmailSetup> {
    constructor(protected baseService: BaseService) {
        super(baseService, APIConstant.emailSetup + "/");
    }

    addCommunicationSetup(data)
    {
        return this.baseService.post(`${APIConstant.communicationSetup}`, data);
    }

    getDaySummaryCommunicationSetup()
    {
        return this.baseService.get(`${APIConstant.daySummarycommunicationSetup}`+"?subscriptionType="+"Day_Summary");
    }

    createCommunicationSetup()
    {
        return this.baseService.post(`${APIConstant.createCommunicationSetup}`,{});
    }

}