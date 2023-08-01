import { Injectable } from "@angular/core";
import { CRUDService, BaseService } from "projects/common/src/public-api";
import { BankAccounts } from 'models';
import { APIConstant } from "../constant";

@Injectable({
    providedIn: "root",
})
export class BankAccountService extends CRUDService<BankAccounts> {
    constructor(protected baseService: BaseService) {
        super(baseService, APIConstant.bankAccountSetup);
    }

}
