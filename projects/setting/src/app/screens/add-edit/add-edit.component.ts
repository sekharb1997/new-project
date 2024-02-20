import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { BsModalRef } from 'ngx-bootstrap/modal';
import { ToastrService } from 'ngx-toastr';
import { Subject } from 'rxjs';
import { SettingService } from '../../core';

@Component({
    templateUrl: './add-edit.component.html',
    styleUrls: ['add-edit.component.scss']
})
export class AddEditDataTableSetupComponent implements OnInit {
    dataTableSetupForm: FormGroup;
    isFormSubmitted: boolean;
    dataTableSetupData: any;
    onClose: Subject<boolean> = new Subject();
    isEdit: boolean;
    minDate: Date;
    error: string;
    unusedColumnData: any[] = [];
    defaultArr: any[] = ['Y', 'N'];

    constructor(
        private formBuilder: FormBuilder,
        private bsModalRef: BsModalRef,
        private settingService: SettingService,
        private toastr: ToastrService) {
    }

    ngOnInit() {
        this.isEdit = this.dataTableSetupData.id ? true : false;
        this.createForm();
        if (this.isEdit) {
            this.setFormData();
        } else {
            this.getDataTableUnusedColumnList();
        }
    }

    getDataTableUnusedColumnList() {
        let searchParams = {
            tableName: this.dataTableSetupData.tableName,
            module: this.dataTableSetupData.module
        };
        this.settingService.getDataTableUnusedColumnList(searchParams).subscribe((result) => {
            this.unusedColumnData = result;
        }, err => {
            if (err.status === 406) {
                this.toastr.error('There are no columns to be added to this datatable');
            }
        });
    }

    private createForm() {
        this.dataTableSetupForm = this.formBuilder.group({
            module: [{ value: this.dataTableSetupData.module, disabled: true }, [Validators.required]],
            tableName: [{ value: this.dataTableSetupData.tableName, disabled: true }, [Validators.required]],
            columnName: [null, Validators.required],
            displayName: [""],
            isDefault: ["N"],
            displayOrder: [null],
            id: [""]
        });
    }

    private setFormData() {
        const dataTableSetupData: any = { ...this.dataTableSetupData };
        this.dataTableSetupForm.patchValue(dataTableSetupData);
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
        // if (!this.isEdit) {
        //     if (this.dataTableSetupForm.value['columnName'] == null || this.dataTableSetupForm.value['columnName'] == '') {
        //         this.toastr.error('Please select column');
        //         return;
        //     }
        // }
        if (this.dataTableSetupForm.invalid) {
            return;
        }
        const formValue = this.dataTableSetupForm.value;
        const dataTableSetupData = Object.assign(formValue, {
            module: this.dataTableSetupForm.controls['module'].value,
            tableName: this.dataTableSetupForm.controls['tableName'].value,
            columnName: this.isEdit ? this.dataTableSetupForm.controls['columnName'].value : this.dataTableSetupForm.value['columnName'],
        });
        const dataTableSetupCall = this.isEdit
            ? this.settingService.updateDataTableSetup(dataTableSetupData)
            : this.settingService.addDataTableSetup(dataTableSetupData);
        dataTableSetupCall.subscribe(
            () => {
                this.toastr.success('Request has been submitted successfully.','Success');
            },
            (error) => {
                if (error.status === 400) {
                    this.error = error['error'].message;
                } else if (error.status === 406) {
                    this.error = error['error'].message;
                }
            }
        );
    }
}
