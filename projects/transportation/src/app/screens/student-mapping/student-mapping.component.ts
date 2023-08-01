import { Component, OnInit, Output, ViewChild, EventEmitter, ChangeDetectorRef, TemplateRef } from "@angular/core";
import { NgxSpinnerService } from "ngx-spinner";
import { CommonUtility, LookupService, MessageService, RoleService, ThemeHelpersService } from "projects/common/src/lib";
import { ActivatedRoute, Router } from "@angular/router";
import { TransportService } from "../../core";
import { ToastrService } from "ngx-toastr";
import { LookupCategory } from "models";
import { BsModalRef, BsModalService } from "ngx-bootstrap/modal";
import Swal from "sweetalert2";
import { ViewTripDetailsComponent } from "../../shared/components/view-trip-details/view-trip-details.component";

@Component({
    templateUrl: "./student-mapping.component.html",
    styleUrls: ["student-mapping.component.scss"],
})
export class StudentMappingComponent implements OnInit {
    @ViewChild('filterModal') filterModal: TemplateRef<any>;
    studentData: any = [];
    loading: boolean;
    total: number;
    size: number;
    page: number;
    editing = {};
    isEdit: boolean = true;
    busRouteList: any = [];
    busStopsList: any = [];
    inwardTimeList: any = [];
    outwardTimeList: any = [];
    busTypes: any = [];
    classroomIdList: number[] = [];
    columnMetaInfo: any;
    @ViewChild('aksharTable') table: any;
    busType: any[] = [];
    inwardTime: any[] = [];
    outwardTime: any[] = [];
    pickupPoint: any[] = [];
    dropoffPoint: any[] = [];
    modalRef: BsModalRef;
    isOverRide: any;
    classModalRef: BsModalRef;
    lookupCategory: any = LookupCategory;

    constructor(
        private activatedRoute: ActivatedRoute,
        private router: Router,
        private spinner: NgxSpinnerService,
        private transportService: TransportService,
        private lookupService: LookupService,
        private roleService: RoleService,
        private toaster: ToastrService,
        private messageService: MessageService,
        private cd: ChangeDetectorRef,
        private modalService: BsModalService,
    ) { }

    ngOnInit() {
        this.getAllBusroute();
        this.getBusTypes();
        this.getAllBusStopsNoPage();
        this.getInwardTimeSlot();
        this.getOutwardTimeSlot();
    }

    setColumnConfig(column) {
        this.columnMetaInfo = column;
    }

    getStudentTripData() {
        if (CommonUtility.isEmpty(this.classroomIdList)) {
            this.toaster.error("Error", "Please select filter");
            return;
        }
        this.loading = true;
        this.spinner.show();
        this.transportService.getStudentTripMappingByClassroomList(this.classroomIdList).subscribe((result) => {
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

    classroomChanged(item: number[]) {
        this.classroomIdList = item;
    }

    columnConfigClick(e) {
        e.stopPropagation();

    }

    securityRights(group: string) {
        return this.roleService.securityRights(group);
    }

    addStudentTripMapping() {
        Swal.fire({
            title: 'Please read before you proceed',
            icon: 'warning',
            html: `<span style="font-size: medium;">i. Auto-Assign will automatically map the students to trips based on their preference.</span> <br>
            <span style="font-size: medium;">ii. In Manual-Assign,  User can select the students based on their preference and assign students to the trip.</span>`,
            showCloseButton: true,
            showCancelButton: true,
            focusConfirm: false,
            confirmButtonText: '<i class="fa fa-magic" aria-hidden="true"></i>  Auto Assign',
            cancelButtonText: '<i class="fa fa-user" aria-hidden="true"></i> Manual Assign',
            confirmButtonColor: '#3085d6',
            cancelButtonColor: '#3085d6',
        }).then((result) => {
            if (result.isConfirmed) {
                const initialState = {};
                this.modalRef = this.modalService.show(this.filterModal, { initialState, class: "modal-md" });
            } else if (result.isDismissed && result.dismiss === Swal.DismissReason.cancel) {
                this.router.navigate(['..', 'add'], { relativeTo: this.activatedRoute });
            }
        });
    }

    openDropDown() {
        this.editing['-value'] = true;
        this.isEdit = false;
        if (this.studentData && this.studentData.length > 0) {
            for (let i = 0; i < this.studentData.length; i++) {
                this.busType[i] = this.studentData[i]['busType'];
                this.inwardTime[i] = this.studentData[i]['inwardTimeSlot'];
                this.outwardTime[i] = this.studentData[i]['outwardTimeSlot'];
                this.pickupPoint[i] = this.studentData[i]['pickUpBusStop'] ? this.studentData[i]['pickUpBusStop']['busStopId'] : '';
                this.dropoffPoint[i] = this.studentData[i]['dropOffBusStop'] ? this.studentData[i]['dropOffBusStop']['busStopId'] : '';
            }
        }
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
        this.lookupService.lookup(LookupCategory.INWARD_TIME_SLOT).subscribe((x) => {
            this.spinner.hide();
            this.inwardTimeList = x;
        });
    }

    getOutwardTimeSlot() {
        this.spinner.show();
        this.lookupService.lookup(LookupCategory.OUTWARD_TIME_SLOT).subscribe((x) => {
            this.spinner.hide();
            this.outwardTimeList = x;
        });
    }

    cancel() {
        this.isEdit = true;
        this.editing['-value'] = false;
        this.getStudentTripData();
    }

    updateValue(event, cell, rowIndex) {
        this.studentData[rowIndex][cell] = event;
        this.studentData = [...this.studentData];
    }

    editStudentTripMapping() {
        if (this.studentData && this.studentData.length > 0) {
            this.loading = true;
            this.spinner.show();
            this.transportService.addOrUpdateStudentTripMapping(this.studentData).subscribe((result) => {
                this.editing['-value'] = false;
                this.isEdit = true;
                this.loading = false;
                this.spinner.hide();
                this.messageService.success('Student Trip Mapping', 'Data Updated Successfully');
            }, (error) => {
                this.loading = false;
                this.spinner.hide();
            });
        } else {
            this.messageService.error(400, 'Student Trip Mapping', 'Error while updating');
        }
    }

    saveAutoTrip() {
        this.spinner.show();
        this.transportService.autoAssignTrip(this.isOverRide).subscribe(res => {
            this.spinner.hide();
            this.toaster.success('Auto Assign trip to student mapped successfully');
            this.modalRef.hide();
        }, (error) => {
            this.spinner.hide();
            if (error.status == 406) {
                this.toaster.error(error['error'].message);
            } else {
                this.toaster.error('Error while auto assigning trip to student');
            }
        });
    }

    viewTrip(row)
    {   const initialState = {
            tripDetails : row,
            title : "Trip Details",
        };
        this.classModalRef = this.modalService.show(ViewTripDetailsComponent, { initialState, class: 'modal-xl', backdrop: 'static',
        keyboard: false });
        this.classModalRef.content.onClose.subscribe((result) => {
            if (result) {
                this.getStudentTripData();
            }
        });
    }
}
