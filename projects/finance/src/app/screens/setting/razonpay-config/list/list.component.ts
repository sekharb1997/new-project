import { Component, Output, EventEmitter } from "@angular/core";
import { NgxSpinnerService } from "ngx-spinner";
import { BsModalRef, BsModalService } from 'ngx-bootstrap/modal';
import { RoleService } from "projects/common/src/lib";
import { FinanceService } from "@finance-core";
import { FormBuilder, FormGroup, Validators } from "@angular/forms";

@Component({
    templateUrl: "./list.component.html",
    styleUrls: ["list.component.scss"],
})
export class RazorPayConfigComponent {

    razorPayConfigData: any = {};
    loading: boolean;
    razorPayForm: FormGroup;
    isFormSubmitted: boolean;
    isEdit: boolean;
    error: string;
    id: any;
    isEditable = false;

    @Output()
    change: EventEmitter<any> = new EventEmitter();

    constructor(
        private spinner: NgxSpinnerService,
        private financeService: FinanceService,
        private modalService: BsModalService,
        private roleService: RoleService,
        private formBuilder: FormBuilder
    ) {
        this.createForm();
    }

    ngOnInit() {
        this.get();
    }

    private get() {
        this.loading = true;
        this.spinner.show();
        this.financeService.getRazorPayData().subscribe((result) => {
            if (result) {
                this.razorPayConfigData = result;
                this.id = this.razorPayConfigData?.id;
                const razorPayConfigData = Object.assign(this.razorPayConfigData, {});
                this.razorPayForm.patchValue(razorPayConfigData);
                this.loading = false;
                this.spinner.hide();
            } else {
                this.razorPayConfigData = null;
                this.resetForm();
                this.loading = false;
                this.spinner.hide();
            }
        }, (error) => {
            console.log(error);
            this.loading = false;
            this.spinner.hide();
        });
    }

    delete() {
        this.financeService.deleteRazonPayConfig(this.id).subscribe((deleteRes) => {
            this.razorPayConfigData = null;
            this.id = null;
            this.resetForm();
            this.get();
            this.cancel();
        });
    }

    securityRights(group: string) {
        return this.roleService.securityRights(group);
    }

    private createForm() {
        this.razorPayForm = this.formBuilder.group({
            id: [null],
            schoolCd: [window.sessionStorage.getItem('orgCode'), [Validators.required]],
            keyId: [{ value: '', disabled: !this.isEditable }, [Validators.required]],
            keySecret: [{ value: '', disabled: !this.isEditable }, [Validators.required]]
        });
    }

    private resetForm() {
        this.razorPayForm.patchValue({
            id: null,
            schoolCd: window.sessionStorage.getItem('orgCode'),
            keyId: "",
            keySecret: ""
        });
    }

    save() {
        this.isFormSubmitted = true;
        if (this.razorPayForm.invalid) {
            return false;
        }
        if (this.id) {
            this.updateRazorPayConfig();
        } else {
            this.addRazorPayConfig();
        }
    }

    private updateRazorPayConfig() {
        this.spinner.show();
        this.razorPayForm.value['id'] = this.id;
        this.financeService.updateRazorPayConfig(this.razorPayForm.value).subscribe(
            (result: any) => {
                this.razorPayConfigData = result;
                const smsSetupData = Object.assign(this.razorPayConfigData, {});
                this.razorPayForm.patchValue(smsSetupData);
                this.id = this.razorPayConfigData.id;
                this.razorPayForm.disable();
                this.isEditable = false;
                this.spinner.hide();
            },
            () => {
                this.razorPayConfigData = null;
                this.resetForm();
                this.spinner.hide();
            }
        );
    }

    private addRazorPayConfig() {
        this.spinner.show();
        this.financeService.addRazorPayConfig(this.razorPayForm.value).subscribe(
            (result: any) => {
                this.razorPayConfigData = result;
                const smsSetupData = Object.assign(this.razorPayConfigData, {});
                this.razorPayForm.patchValue(smsSetupData);
                this.id = this.razorPayConfigData.id;
                this.razorPayForm.disable();
                this.isEditable = false;
                this.spinner.hide();
            },
            () => {
                this.razorPayConfigData = null;
                this.resetForm();
                this.spinner.hide();
            }
        );
    }

    addSmsSetup() {
        this.resetForm();
        this.razorPayConfigData = {};
        this.edit();
    }

    edit() {
        this.isEditable = true;
        this.razorPayForm.controls['keyId'].enable();
        this.razorPayForm.controls['keySecret'].enable();
    }

    cancel() {
        if (!this.id) {
            this.razorPayConfigData = null;
        }
        this.get();
        this.isEditable = false;
        this.razorPayForm.controls['keyId'].disable();
        this.razorPayForm.controls['keySecret'].disable();
    }
}
