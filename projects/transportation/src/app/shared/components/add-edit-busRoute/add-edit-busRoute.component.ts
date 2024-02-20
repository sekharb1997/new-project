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
import { Route } from 'projects/model/route';
import { BusStop } from 'projects/model/busStop';
import { ToastrService } from 'ngx-toastr';

@Component({
    templateUrl: './add-edit-busRoute.component.html',
    styleUrls: ['add-edit-busRoute.component.scss'],
})
export class AddEditBusRouteComponent implements OnInit {
    defaultSkill = [];
    items = [];
    busStopsList:BusStop[]=[];
    busRoute: Route;
    onClose: Subject<boolean> = new Subject();
    frmBusRoute: FormGroup;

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
        this.getAllBusStopsNoPage();
        this.setFormData();
    }

    getAllBusStopsNoPage() {
        
        this.spinner.show();
        this.TransportService.getAllBusStopsNoPage().subscribe((response) => {
            this.spinner.hide();
            this.busStopsList = [...response];
            
        }, error => {
            this.spinner.hide();
        });
    }

    private setFormData() {
        const busRoute: any = { ...this.busRoute };

        this.isEdit = (busRoute && busRoute.routeId)?true:false;

        this.frmBusRoute.patchValue(busRoute);
    }

    private createForm() {
        this.frmBusRoute = this.formBuilder.group({
            recordStatus: [null],
            routeId: [null],
            routeName: [null, Validators.required],
            routeType: [null, Validators.required],
        });
    }
    get isActive() {
        return this.frmBusRoute.get('isActive').value;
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
        if (this.frmBusRoute.invalid) { return; }

        console.log(this.frmBusRoute);
       

        this.spinner.show();
        const busRouteCall = this.isEdit
            ? this.TransportService.updateBusroute(this.frmBusRoute.value)
            : this.TransportService.addBusroute(this.frmBusRoute.value);
        busRouteCall.subscribe(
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
