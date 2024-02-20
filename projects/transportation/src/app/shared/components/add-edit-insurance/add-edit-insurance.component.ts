import { Component, OnInit } from '@angular/core';
import { BsModalRef } from 'ngx-bootstrap/modal';
import { Subject, Observable, of, concat } from 'rxjs';
import { FormGroup, FormBuilder, Validators } from '@angular/forms';
import { app } from 'projects/common/src/public-api';
import { EmployeeBasicInfo, SecurityUser } from 'models';
import { StudentBasicInfo } from 'models';
import { filter, debounceTime, distinctUntilChanged, tap, switchMap, catchError, map } from 'rxjs/operators';
import { EmployeeService } from '@hr-core';
import { TransportService } from '../../../core';
import Swal from 'sweetalert2';
import { StudentService } from '@student-core';
import { NgxSpinnerService } from 'ngx-spinner';
import { DefaultDateOption, ValidationService } from 'projects/common/src/lib';
import { BusStop } from 'projects/model/busStop';
import { Bus } from 'projects/model/bus';
import { BsDatepickerConfig, DatepickerDateCustomClasses } from 'ngx-bootstrap/datepicker';
import { ToastrService } from 'ngx-toastr';
@Component({
    templateUrl: './add-edit-insurance.component.html',
    styleUrls: ['add-edit-insurance.component.scss'],
})
export class AddEditBusInsuranceComponent implements OnInit {
    defaultSkill = [];
    items = [];

    insurance: any;
    onClose: Subject<boolean> = new Subject();
    frmBusStop: FormGroup;

    employeeData: EmployeeBasicInfo;


    isFormSubmitted: boolean;

    error: string;
    hide = true;
    isEdit: boolean;
    employees: any = [];

    dateCustomClasses: DatepickerDateCustomClasses[];
    bsConfig: Partial<BsDatepickerConfig> = {
        ...DefaultDateOption
    };

    constructor(
        private formBuilder: FormBuilder,
        private bsModalRef: BsModalRef,
        private employeeService: EmployeeService,
        private TransportService: TransportService,
        private studentService: StudentService,
        private spinner: NgxSpinnerService,
        private toastr: ToastrService
    ) {
        this.createForm();
        const now = new Date();
        this.dateCustomClasses = [
            { date: now, classes: ['today-date'] },
        ];
    }

    ngOnInit() {
        this.setFormData();
    }

    private setFormData() {
        const busProfile: any = { ...this.insurance };
        if(busProfile.insuranceEffectiveDate){
            busProfile.insuranceEffectiveDate = new Date(busProfile.insuranceEffectiveDate);
        }
        if(busProfile.insuranceExpirationDate){
            busProfile.insuranceExpirationDate = new Date(busProfile.insuranceExpirationDate);
        }
        this.frmBusStop.patchValue(busProfile);
    }

    private createForm() {
        this.frmBusStop = this.formBuilder.group({
            busProfileId: [null],
            insuranceId:[null],
            schoolCode: [window.sessionStorage.getItem('orgCode'), Validators.required],
            insuranceCompany: [null, Validators.required],
            insuranceNumber: [null, Validators.required],
            insuranceEffectiveDate: [null, Validators.required],
            insuranceExpirationDate: [null, Validators.required],
            insuranceAmount: [null, Validators.required],
        });
    }
    get isActive() {
        return this.frmBusStop.get('isActive').value;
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
        if (this.frmBusStop.invalid) { return; }
        this.spinner.show();
        const busStopCall = this.isEdit
            ? this.TransportService.updateBusinsurance(this.frmBusStop.value)
            : this.TransportService.addBusinsurance(this.frmBusStop.value);
        busStopCall.subscribe(
            () => {
                this.spinner.hide();
                this.toastr.success('Request has been submitted successfully.','Success');
            },
            () => {
                this.spinner.hide();
                this.toastr.success('Request has been submitted successfully.','Success');
            }
        );
    }
    securityRole(value) {
        if (value === 'Smart Parent') {
            this.hide = false;
        } else {
            this.hide = true;
        }
    }
}
