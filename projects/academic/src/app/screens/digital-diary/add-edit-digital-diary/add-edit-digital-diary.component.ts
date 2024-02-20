import { Component, OnInit } from "@angular/core";
import { BsModalRef } from "ngx-bootstrap/modal";
import { Subject } from "rxjs";
import { FormGroup, FormBuilder, Validators } from "@angular/forms";
import { NgxSpinnerService } from 'ngx-spinner';
import { BsDatepickerConfig } from "ngx-bootstrap/datepicker";
import { DateUtility, LookupService, ValidationService } from "projects/common/src/lib";
import * as moment from 'moment';
import { ToastrService } from "ngx-toastr";
import { CommonConstant } from "../../../core";
import { LookupCategory } from "models";
import { Input } from "hammerjs";
import { DigitalDiaryService } from "../../../core/service/digital-diary.service";

@Component({
    templateUrl: "./add-edit-digital-diary.component.html",
    styleUrls: ["add-edit-digital-diary.component.scss"],
})
export class AddEditDigitalDiaryComponent implements OnInit {

    obj: any;
    classroomId: any;
    fromDate: any;
    addEditForm: FormGroup;
    onClose: Subject<boolean> = new Subject();
    pubworkData: any[] = [];
    employees:[];
    fullName

    constructor(
        private digitalDiaryService: DigitalDiaryService,
        private bsModalRef: BsModalRef,
        private formBuilder: FormBuilder,
        private spinner: NgxSpinnerService,
        private toastr: ToastrService,
        private lookupService: LookupService
    ) {
        this.createForm();
    }

    ngOnInit() {
        this.loadEmployee();
        this.setFormData();
    }

    private createForm() {
        this.addEditForm = this.formBuilder.group({
            title: ["", Validators.required],
            description: ["", Validators.required],
            status: ["", Validators.required],
            employeeProfileId:["",Validators.required],
            fullName:[""]
        });

    }

    private loadEmployee() {
        this.spinner.show();
        this.digitalDiaryService.getNonUsers().subscribe((res:any) => {
            this.spinner.hide();
            if (res) {
                this.employees = res;
                const employeeId = sessionStorage.getItem("employeeId");
                this.addEditForm.get('employeeProfileId').setValue(employeeId);
            }
        }, error => {
            this.spinner.hide();
        })
    }

    private setFormData() {
        if(!this.obj){return}
        this.addEditForm.patchValue(this.obj);
    }

    onEmployeeChange(event) {
        // this.addEditForm.get('username').setValue(event?.emailList[0]);
        // this.addEditForm.get('mobile').setValue(event?.primaryPhoneList[0]);
    }

    close() {
        this.bsModalRef.hide();
    }

    saveClose() {
        this.onClose.next(true);
        this.bsModalRef.hide();
    }

    save() {

        Object.keys(this.addEditForm.controls).forEach(field => { // {1}
            const control = this.addEditForm.get(field);            // {2}
            control.markAsTouched({ onlySelf: true });       // {3}
        });


        if (this.addEditForm.controls.title.value == null) {
            return false;
        }
        if (this.addEditForm.controls.description.value == null) {
            return false;
        }
        if (this.addEditForm.controls.status.value == null) {
            return false;
        }
        if (this.addEditForm.invalid) {
            return;
        }

        if (!this.obj) {
            this.digitalDiaryService.addDigitalDiary(
                {
                    ...this.addEditForm.value,
                    classroomId: this.classroomId,
                    date: this.fromDate
                }
            ).subscribe((res: any[]) => {
                this.spinner.hide();
                this.toastr.success(`Request has been submitted successfully.`, 'Success');
                
            }, err => {
                this.spinner.hide();
            })
        } else {
            this.spinner.show();
            this.obj.publisherId = this.addEditForm.controls.publisherId.value;
            this.digitalDiaryService.updateDigitalDiary({ ...this.obj, ...this.addEditForm.value }).subscribe((res: any[]) => {
                this.spinner.hide();
                this.toastr.success(`Request has been submitted successfully.`, 'Success');
                
            }, err => {
                this.spinner.hide();
            })
        }

    }
}
