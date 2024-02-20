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
import { Route } from 'projects/model/route';
import { ToastrService } from 'ngx-toastr';
import { LookupCategory } from 'models';
@Component({
    templateUrl: './add-edit-trip.component.html',
    styleUrls: ['add-edit-trip.component.scss'],
})
export class AddEditBusTripComponent implements OnInit {
    defaultSkill = [];
    items = [];
    buses = [];
    trip: any;
    busProfile: any;
    busRouteList: any = [];
    onClose: Subject<boolean> = new Subject();
    frmBusStop: FormGroup;

    employeeData: EmployeeBasicInfo;


    isFormSubmitted: boolean;

    error: string;
    hide = true;
    isEdit: boolean;
    employees: any = [];
    lookupCategory: any = LookupCategory;s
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
        this.getEmpProfiles();
        this.getAllBusroute();
        this.getAllBus();
        this.setFormData();
    }

    getEmpProfiles() {

        this.employeeService.getAllEmployees().subscribe((response) => {
            this.spinner.hide();
            this.employees = response;
        }, error => {
            this.spinner.hide();
        });
    }

    getAllBusroute() {
        this.busRouteList = [];
        this.spinner.show();
        this.TransportService.getAllBusroute().subscribe((response) => {
            this.spinner.hide();
            this.busRouteList = [...response];
        }, error => {
            this.spinner.hide();
        });
    }

    getAllBus() {
        this.buses = [];
        this.spinner.show();
        this.TransportService.getAllBus().subscribe((response) => {
            this.spinner.hide();
            response = response.map(e => ({ ...e, label: e.busNumber + `(${e.capacity})` }))
            this.buses = [...response];
        }, error => {
            this.spinner.hide();
        });
    }

    private setFormData() {
        
        const busProfile: any = { ...this.trip };
        if(busProfile.timeSlot){
            busProfile.timeSlot = busProfile.timeSlot.split(" ")[0];
        }

        busProfile.routeName = busProfile.routeName + '(' + busProfile.routeType + ')';
        this.frmBusStop.patchValue(busProfile);
    }

    private createForm() {
        this.frmBusStop = this.formBuilder.group({
            tripName: [null, Validators.required],
            routeId: [null, Validators.required],
            routeName: [{value: null, disabled: true}],
            //availableSeats: [null, Validators.required],
            busProfileId: [null, Validators.required],
            cleanerProfile: [null, Validators.required],
            timeSlot: [null, Validators.required],
            driverProfile: [null, Validators.required],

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

        console.log(this.frmBusStop);
        

        const formdata = this.frmBusStop.value;

        const data = {
            tripId: this.trip?.tripId,
            tripName: formdata.tripName,
            route: {
                routeId: formdata.routeId
            },
            busProfile: {
                busProfileId: formdata.busProfileId
            },
            availableSeats: this.buses.find(e => e.busProfileId === formdata.busProfileId).capacity,
            timeSlot: formdata.timeSlot,
            tripStatus: null,
            driverProfile: {
                employeeProfileId: formdata.driverProfile
            },
            cleanerProfile: {
                employeeProfileId: formdata.cleanerProfile
            }
        }

        this.spinner.show();
        const busStopCall = this.isEdit
            ? this.TransportService.updateBustrip(data)
            : this.TransportService.addBustrip(data);
        busStopCall.subscribe(
            () => {
                this.spinner.hide();
                this.toastr.success('Request has been submitted successfully.','Success');
            },
            (err) => {
                if(err.status === 400) {
                    this.toastr.error(err['error'].message);
                }
                if(err.status === 406) {
                    this.toastr.error(err['error'].message);
                }
                this.spinner.hide();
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
