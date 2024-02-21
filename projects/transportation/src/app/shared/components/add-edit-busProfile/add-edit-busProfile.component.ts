import { Component, OnInit } from '@angular/core';
import { BsModalRef } from 'ngx-bootstrap/modal';
import { Subject, Observable, of, concat } from 'rxjs';
import { FormGroup, FormBuilder, Validators } from '@angular/forms';
import { app } from 'projects/common/src/public-api';
import { EmployeeBasicInfo, SecurityUser,LookupCategory } from 'models';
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
    templateUrl: './add-edit-busProfile.component.html',
    styleUrls: ['add-edit-busProfile.component.scss'],
})
export class AddEditBusProfleComponent implements OnInit {
    defaultSkill = [];
    items = [];

    busProfile: Bus;
    onClose: Subject<boolean> = new Subject();
    frmBusStop: FormGroup;

    employeeData: EmployeeBasicInfo;


    isFormSubmitted: boolean;

    error: string;
    hide = true;
    isEdit: boolean;
    employees: any = [];
    isEditButton: boolean = true;
    lookupCategory: any = LookupCategory;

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
        console.error(this.busProfile);
        const busProfile: any = { ...this.busProfile };
        this.frmBusStop.patchValue(busProfile);
    }

    private createForm() {
        this.frmBusStop = this.formBuilder.group({
            busProfileId: [null],
            busNumber: [null, Validators.required],
            brand: [null],
            busType: [null, Validators.required],
            capacity: [null, Validators.required],
            registeredNumber: [null, Validators.required],
            // registrationExpirationDate: [null, Validators.required],
            // maintenanceDurationInDays: [null, Validators.required],
            // maintenanceDurationInKMS: [null, Validators.required],
            // lastMaintenanceDate: [null, Validators.required],
            // lastMaintenanceMileage: [null, Validators.required],
            // lastMaintenanceCharge: [null, Validators.required],
            // odometerReading: [null, Validators.required],
            // odometerReadingDate: [null, Validators.required],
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
            ? this.TransportService.updateBus(this.frmBusStop.value)
            : this.TransportService.addBus(this.frmBusStop.value);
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
