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
import { ValidationService } from 'projects/common/src/lib';
import { BusStop } from 'projects/model/busStop';
import { ToastrService } from 'ngx-toastr';
@Component({
    templateUrl: './add-edit-busStop.component.html',
    styleUrls: ['add-edit-busStop.component.scss'],
})
export class AddEditBusStopComponent implements OnInit {
    defaultSkill = [];
    items = [];

    busStop: BusStop;
    onClose: Subject<boolean> = new Subject();
    frmBusStop: FormGroup;

    employeeData: EmployeeBasicInfo;


    isFormSubmitted: boolean;

    error: string;
    hide = true;
    isEdit: boolean;
    employees: any = [];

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
    }

    ngOnInit() {
        this.setFormData();
    }

    private setFormData() {
        const busStop: any = { ...this.busStop };
        this.frmBusStop.patchValue(busStop);
    }

    private createForm() {
        this.frmBusStop = this.formBuilder.group({
            busStopId: [null],
            dropLatitude: [null],
            dropLongitude: [null],
            pickupLatitude: [null],
            pickupLongitude: [null],
            stopName: [null, Validators.required],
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
            ? this.TransportService.updateBusStops(this.frmBusStop.value)
            : this.TransportService.addBusStops(this.frmBusStop.value);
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
