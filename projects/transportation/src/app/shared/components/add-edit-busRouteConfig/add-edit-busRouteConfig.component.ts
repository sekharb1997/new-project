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
    templateUrl: './add-edit-busRouteConfig.component.html',
    styleUrls: ['add-edit-busRouteConfig.component.scss'],
})
export class AddEditBusRouteConfigComponent implements OnInit {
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

        if(busRoute.busStop){
            busRoute.busStopId = busRoute.busStop.busStopId;
        }
        this.frmBusRoute.patchValue(busRoute);
        this.frmBusRoute.controls['routeName'].disable();
    }

    private createForm() {
        this.frmBusRoute = this.formBuilder.group({
            routeName:[null,{disabled:true}],
            busRouteConfigId: [null],
            routeId: [null, Validators.required],
            busStopId: [null, Validators.required],
            pickupOrder:[null, Validators.required],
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
        

        const formVal = this.frmBusRoute.value;
        const data = {
            busRouteConfigId:formVal.busRouteConfigId,
            routeId:formVal.routeId,
            pickupOrder:formVal.pickupOrder,
            busStop:{
                busStopId:formVal.busStopId
            }
        }

        this.spinner.show();
        const busRouteCall = this.isEdit
            ? this.TransportService.updateBusrouteconfig(data)
            : this.TransportService.addBusrouteconfig(data);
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
