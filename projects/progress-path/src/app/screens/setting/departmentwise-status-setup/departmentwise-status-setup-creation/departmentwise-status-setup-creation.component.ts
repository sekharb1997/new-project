import { Component, OnInit } from "@angular/core";
import { BsModalRef } from "ngx-bootstrap/modal";
import { Subject } from "rxjs";
import { FormGroup, FormBuilder, Validators } from "@angular/forms";
import { ProgressPathService } from "projects/progress-path/src/app/core/service/progress-path.service";
import { ToastrService } from "ngx-toastr";

@Component({
    templateUrl: "./departmentwise-status-setup-creation.component.html",
    styleUrls: ["departmentwise-status-setup-creation.component.scss"],
})
export class AddEditDepartmentWiseStatusComponent implements OnInit {
    statusData: any = {};
    department: any;
    onClose: Subject<boolean> = new Subject();
    statusForm: FormGroup;
    isFormSubmitted: boolean;
    isEdit: boolean;
    error: string;
    taskStates: any = [];

    constructor(
        private progressPathService: ProgressPathService,
        private bsModalRef: BsModalRef,
        private formBuilder: FormBuilder,
        private toastr: ToastrService
    ) {
    }

    ngOnInit() {
        this.isEdit = this.statusData && this.statusData.statusId ? true : false;
        this.createForm();
        this.getDefaultTaskStates();
        if (this.isEdit) {
            this.setFormData();
        }
    }

    getDefaultTaskStates() {
        this.progressPathService.getDefaultTaskStates().subscribe(res => {
            if (res) {
                this.taskStates = res;
            } else {
                this.taskStates = [];
            }
        });
    }

    private createForm() {
        this.statusForm = this.formBuilder.group({
            statusId: [null],
            statusCd: [null, [Validators.required]],
            stateId: [null, [Validators.required]],
            schoolCd: [window.sessionStorage.getItem('orgCode'), [Validators.required]],
            departmentName: [this.department, [Validators.required]],
        });
    }

    private setFormData() {
        console.log(this.statusData)
        if (this.statusData) {
            const statusData: any = { ...this.statusData };
            this.statusForm.patchValue(statusData);
        }
    }

    close() {
        this.bsModalRef.hide();
    }

    saveClose() {
        this.onClose.next(true);
        this.bsModalRef.hide();
    }

    save() {
        this.isFormSubmitted = true;
        if (this.statusForm.invalid) {
            return;
        }
        const formValue = this.statusForm.value;
        console.log(formValue);
        const statusSetupCall = this.isEdit
            ? this.progressPathService.updateStatus(formValue)
            : this.progressPathService.addStatus(formValue);
            statusSetupCall.subscribe(
            () => {
                this.toastr.success('Request has been submitted successfully.','Success');
            },
            (error) => {
                if (error.status === 400) {
                    this.error = error.message;
                } else {
                    this.error = 'Error while creating status';
                }
            }
        );
    }
}
