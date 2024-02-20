import { Component, Output, EventEmitter } from "@angular/core";
import { NgxSpinnerService } from "ngx-spinner";
import { BankAccounts } from "models";
import { BsModalRef, BsModalService } from 'ngx-bootstrap/modal';
import { AddEditBankAccountComponent } from '../add-edit/add-edit.component';
import { BankAccountService } from "projects/finance/src/app/core/service/bank-account.service";
import { RoleService } from "projects/common/src/lib";
import { ToastrService } from "ngx-toastr";

@Component({
    templateUrl: "./list.component.html",
    styleUrls: ["list.component.scss"],
})
export class BankAccountSetupComponent {

    bankAccountData: BankAccounts[] = [];
    loading: boolean;
    total: number;
    bankAccountModalRef: BsModalRef;

    @Output()
    change: EventEmitter<any> = new EventEmitter();

    constructor(
        private spinner: NgxSpinnerService,
        private bankAccountService: BankAccountService,
        private modalService: BsModalService,
        private roleService: RoleService,
        private toastr: ToastrService
    ) {
    }

    ngOnInit() {
        this.get();
    }

    private get() {
        this.loading = true;
        this.spinner.show();
        let search = {
            showInactive: true
        }
        this.bankAccountService.get(search).subscribe((result) => {
            this.bankAccountData = result;
            this.total = this.bankAccountData.length;
            this.loading = false;
            this.spinner.hide();
        }, (error) => {
            console.log(error);
            this.loading = false;
            this.spinner.hide();
        });
    }

    deleteBankAccount(rowIndex: number, bankAccountId: number) {
        this.bankAccountService.removeByParams({ bankAccountId: bankAccountId }).subscribe((deleteRes) => {
            this.toastr.success('Request has been submitted successfully.','Success');
            this.bankAccountData.splice(rowIndex, 1);
        });
    }

    addEditBankAccount(rowIndex?: number) {
        let initialState;
        if (rowIndex !== undefined && rowIndex !== null) {
            const bankData = this.bankAccountData[rowIndex];
            initialState = {
                financeData: { ...bankData },
            };
        } else {
            initialState = {
                financeData: null,
            };
        }

        this.bankAccountModalRef = this.modalService.show(AddEditBankAccountComponent, { initialState, class: "modal-lg" });
        this.bankAccountModalRef.content.onClose.subscribe((result) => {
            if (result) {
                this.get();
            }
        });
    }

    securityRights(group: string) {
        return this.roleService.securityRights(group);
    }
}
