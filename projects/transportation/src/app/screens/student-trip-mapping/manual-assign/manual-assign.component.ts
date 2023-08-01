import { Component, OnInit, TemplateRef, ViewChild } from '@angular/core';
import { FormBuilder, FormGroup } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { SelectionType } from '@swimlane/ngx-datatable';
import { NgxSpinnerService } from 'ngx-spinner';
import { ToastrService } from 'ngx-toastr';
import { LookupService, RoleService } from 'projects/common/src/public-api';
import { Student, LookupCategory } from 'models';
import { BsModalRef, BsModalService } from 'ngx-bootstrap/modal';
import { ViewTripDetailsComponent } from '../../../shared/components/view-trip-details/view-trip-details.component';
import { TransportService } from '../../../core';


@Component({
    templateUrl: './manual-assign.component.html',
    styleUrls: ['manual-assign.component.scss']
})

export class ManualAssignComponent implements OnInit {

    busRouteList: any = [];
    busStopsList: any = [];
    inwardTimeList: any = [];
    outwardTimeList: any = [];
    busTypes: any = [];
    addToList: any = [];
    routeType: any = '';
    mappingType: any = '';
    isShow = false;
    profileForm: FormGroup;
    isFormSubmitted: boolean;
    columnMetaInfo: any;
    SelectionType = SelectionType;
    selected: any[] = [];
    unMappedStudents: any = [];
    total: number;
    isBusType = false;
    addToTrip: any = '';
    isBusTypeSelected = false;
    modalRef: BsModalRef;
    isOverRide: any;
    showBulkAssignment = true;
    loading: boolean;
    studentData: any = [];
    @ViewChild('aksharTable') unmappedStudentTable: any;
    busType: any[] = [];
    inwardTime: any[] = [];
    outwardTime: any[] = [];
    pickupPoint: any[] = [];
    dropoffPoint: any[] = [];
    classModalRef: BsModalRef;
    
    
    constructor(
        private activatedRoute: ActivatedRoute,
        private router: Router,
        private formBuilder: FormBuilder,
        private lookupService: LookupService,
        private transportService: TransportService,
        private spinner: NgxSpinnerService,
        private roleService: RoleService,
        private toaster: ToastrService,
        private modalService: BsModalService,) {
        //this.createForm();
    }

    ngOnInit() {
        //this.getAllBusroute();
        //this.getBusTypes();
        //this.getAllBusStopsNoPage();
        //this.getInwardTimeSlot();
        //this.getOutwardTimeSlot();
        this.getAllStudentsWithoutTrip();
    }

    setColumnConfig(column) {
        this.columnMetaInfo = column;
    }

    getBusTypes() {
        this.lookupService.lookup(LookupCategory.BUS_TYPE).subscribe((x) => {
            this.busTypes = x;
        });
    }

    getAllBusroute() {
        this.busRouteList = [];
        this.spinner.show();
        this.transportService.getAllBusroute().subscribe((response) => {
            this.spinner.hide();
            this.busRouteList = response;
        }, error => {
            this.spinner.hide();
        });
    }

    getAllBusStopsNoPage() {
        this.spinner.show();
        this.transportService.getAllBusStopsNoPage().subscribe((response) => {
            this.spinner.hide();
            this.busStopsList = response;

        }, error => {
            this.spinner.hide();
        });
    }

    getInwardTimeSlot() {
        this.spinner.show();
        this.transportService.getInwardTimeSlot().subscribe((response) => {
            this.spinner.hide();
            this.inwardTimeList = response;

        }, error => {
            this.spinner.hide();
        });
    }

    getOutwardTimeSlot() {
        this.spinner.show();
        this.transportService.getOutwardTimeSlot().subscribe((response) => {
            this.spinner.hide();
            this.outwardTimeList = response;

        }, error => {
            this.spinner.hide();
        });
    }

    getUnMappedStudentList() {
        const params = {
            routeType: this.routeType,
            busType: this.profileForm.value['busType'],
            busStopId: this.routeType == 'Inward' ? this.profileForm.value['pickUpBusStop'] : this.profileForm.value['dropOffBusStop'],
            timeSlot: this.routeType == 'Inward' ? this.profileForm.value['inwardTimeSlot'] : this.profileForm.value['outwardTimeSlot']
        }
        this.spinner.show();
        this.transportService.getUnMappedStudentList(params).subscribe((result) => {
            if (result) {
                this.total = result.length;
                this.unMappedStudents = result;
            }
            this.spinner.hide();
        }, (error) => {
            this.spinner.hide();
            if (error['error'].status == '406') {
                this.unMappedStudents = [];
                this.total = 0;
            }
        });
    }

    getAllBusTripsByRouteType() {
        const params = {
            routeType: this.routeType,
            busType: this.profileForm.value['busType'],
            busStopId: this.routeType == 'Inward' ? this.profileForm.value['pickUpBusStop'] : this.profileForm.value['dropOffBusStop'],
            timeSlot: this.routeType == 'Inward' ? this.profileForm.value['inwardTimeSlot'] : this.profileForm.value['outwardTimeSlot']
        }
        this.spinner.show();
        this.transportService.getAllBusTripsByRouteType(params).subscribe((response) => {
            this.spinner.hide();
            this.addToList = response;

        }, error => {
            this.spinner.hide();
        });
    }

    onBusTypeChange(event) {
        if (event.target.value && event.target.value != '') {
            this.isBusTypeSelected = true;
        } else {
            this.isBusTypeSelected = false;
            this.profileForm.get('routeType').setValue('');
            this.profileForm.get('inwardTimeSlot').setValue('');
            this.profileForm.get('outwardTimeSlot').setValue('');
            this.profileForm.get('pickUpBusStop').setValue('');
            this.profileForm.get('dropOffBusStop').setValue('');
        }
    }

    
    onRouteChange(event) {
        this.routeType = event.target.value;
        this.profileForm.get('inwardTimeSlot').setValue('');
        this.profileForm.get('outwardTimeSlot').setValue('');
        this.profileForm.get('pickUpBusStop').setValue('');
        this.profileForm.get('dropOffBusStop').setValue('');
    }

    onSelect({ selected }) {
        this.selected = selected;
    }

    private createForm() {
        this.routeType = '';
        this.profileForm = this.formBuilder.group({
            busType: [""],
            routeType: [""],
            pickUpBusStop: [""],
            dropOffBusStop: [""],
            inwardTimeSlot: [""],
            outwardTimeSlot: [""],
            mappingType: [""]
        });
        this.isBusType = true;
        if (this.routeType == 'Inward') {
            if ((this.profileForm.value['busType'] == null || this.profileForm.value['busType'] == '')
                || (this.profileForm.value['routeType'] == null || this.profileForm.value['routeType'] == '')
                || (this.profileForm.value['pickUpBusStop'] == null || this.profileForm.value['pickUpBusStop'] == '')
                || (this.profileForm.value['inwardTimeSlot'] == null || this.profileForm.value['inwardTimeSlot'] == '')) {
                this.isBusType = true;
            } else {
                this.isBusType = false;
            }
        } else if (this.routeType == 'Outward') {
            if ((this.profileForm.value['busType'] == null || this.profileForm.value['busType'] == '')
                || (this.profileForm.value['routeType'] == null || this.profileForm.value['routeType'] == '')
                || (this.profileForm.value['dropOffBusStop'] == null || this.profileForm.value['dropOffBusStop'] == '')
                || (this.profileForm.value['outwardTimeSlot'] == null || this.profileForm.value['outwardTimeSlot'] == '')) {
                this.isBusType = true;
            } else {
                this.isBusType = false;
            }
        }
    }

    onComboChange() {
        this.isShow = false;
        this.addToTrip = '';
        this.selected = [];
        if (this.routeType == 'Inward') {
            if ((this.profileForm.value['busType'] == null || this.profileForm.value['busType'] == '')
                || (this.profileForm.value['routeType'] == null || this.profileForm.value['routeType'] == '')
                || (this.profileForm.value['pickUpBusStop'] == null || this.profileForm.value['pickUpBusStop'] == '')
                || (this.profileForm.value['inwardTimeSlot'] == null || this.profileForm.value['inwardTimeSlot'] == '')) {
                this.isBusType = true;
            } else {
                this.isBusType = false;
            }
        } else if (this.routeType == 'Outward') {
            if ((this.profileForm.value['busType'] == null || this.profileForm.value['busType'] == '')
                || (this.profileForm.value['routeType'] == null || this.profileForm.value['routeType'] == '')
                || (this.profileForm.value['dropOffBusStop'] == null || this.profileForm.value['dropOffBusStop'] == '')


                || (this.profileForm.value['outwardTimeSlot'] == null || this.profileForm.value['outwardTimeSlot'] == '')) {
                this.isBusType = true;
            } else {
                this.isBusType = false;
            }
        }
    }

    securityRights(group: string) {
        return this.roleService.securityRights(group);
    }

    listWithoutTrip($event)
    {
        if($event.target.checked)
        {
            this.showBulkAssignment = false;
            this.getAllStudentsWithoutTrip();
        }
        else
        {
            this.showBulkAssignment = true;
        }
    }

    getAllStudentsWithoutTrip()
    {
        this.loading = true;
        this.spinner.show();
        this.transportService.getAllStudentsWithoutTrip().subscribe((result) => {
            if (result) {
                this.total = result.length;
                this.studentData = result;
            }
            this.loading = false;
            this.spinner.hide();
        }, (error) => {
            this.loading = false;
            this.spinner.hide();
            if (error['error'].status == '406') {
                this.studentData = [];
                this.total = 0;
            }
        });
    }

    viewTrip(row)
    {   const initialState = {
            tripDetails : row,
            title : "Assign Trip",
        };
        this.classModalRef = this.modalService.show(ViewTripDetailsComponent, { initialState, class: 'modal-xl', backdrop: 'static',
        keyboard: false });
        this.classModalRef.content.onClose.subscribe((result) => {
            if (result) {
                this.getAllStudentsWithoutTrip();
            }
        });
    }

}