import { Component, OnInit } from "@angular/core";
import { BsModalRef } from "ngx-bootstrap/modal";
import { Subject } from "rxjs";
import { FormGroup, FormBuilder, Validators } from "@angular/forms";
import { FeeHead, TermsList } from "models";
import { FinanceService } from "@finance-core";
import { MessageService, ThemeHelpersService } from "projects/common/src/lib";
import { NgxSpinnerService } from "ngx-spinner";
import { ToastrService } from "ngx-toastr";

@Component({
    templateUrl: "./add-edit-term.component.html",
    styleUrls: ["add-edit-term.component.scss"],
})
export class AddEditTermComponent implements OnInit {
    result: Subject<boolean> = new Subject<boolean>();
    feeData: FeeHead;
    termData: TermsList;
    termDataList: TermsList[];
    frmTerm: FormGroup;
    onClose: Subject<boolean> = new Subject();
    isFormSubmitted: boolean;
    isSplit = false;
    error: string;
    isEdit: boolean;

    constructor(private formBuilder: FormBuilder, private bsModalRef: BsModalRef,
        private financeService: FinanceService, private themeHelper: ThemeHelpersService,
        private messageService: MessageService,
        private spinner: NgxSpinnerService,
        private toastr: ToastrService) {
        this.createForm();
    }

    ngOnInit() {
        console.log(this.feeData)
        this.isEdit = this.termData.feeTermSetupId ? true : false;
        this.termDataList = this.feeData.termsList;
        if (this.isEdit) {
            this.setFormData();
        }
    }

    private createForm() {
        this.frmTerm = this.formBuilder.group({
            feeHeadSetupId: [null],
            termName: [null, [Validators.required]],
            splitPercentatge: [null, [Validators.min(1), Validators.max(100)]],
            isActive: [true],
        });
    }

    private setFormData() {
        const termData: any = { ...this.termData };
        console.log(this.termData)
        this.frmTerm.patchValue(termData);
        this.frmTerm.get('isActive').setValue(termData.isActive == 'Y' ? true : false)
    }

    get form() { return this.frmTerm.controls; }

    close() {
        this.bsModalRef.hide();
    }

    checkSplit(event) {
        if(event.target.value && event.target.value != '') {
            this.isSplit = false;
        } else {
            this.isSplit = true;
        }
    }

    saveClose() {
        this.onClose.next(true);
        this.bsModalRef.hide();
    }

    save() {
        if(this.feeData?.transportFlag == 'Y') {
            if(this.frmTerm.value['splitPercentatge'] == null || this.frmTerm.value['splitPercentatge'] == '') {
                this.isSplit = true;
                return false;
            } else {
                this.isSplit = false;
            }
        }
        if (this.frmTerm.invalid) {
            return;
        }
        const formValue = this.frmTerm.value;
        const data = Object.assign(this.termData || {}, formValue, {
            isActive: formValue.isActive ? "Y" : "N"
        });
        data.feeHeadSetupId = this.feeData.feeHeadSetupId;
        this.spinner.show();
        const classroomCall = this.isEdit ? this.financeService.updateTerm(data) : this.financeService.addTerm(data);
        classroomCall.subscribe(
            (res) => {
                this.spinner.hide();
               this.themeHelper.updateListener('update:terms', res);
               this.toastr.success('Request has been submitted successfully.','Success');
            },
            (error) => {
                this.spinner.hide();
                this.error =  error?.error?.message;
                this.messageService.error(error?.error?.status, error?.error?.message, 'Error');
            }
        );
    }
}
