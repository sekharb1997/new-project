import { Component, OnInit, ViewChild } from "@angular/core";
import { Course, Classroom, Degree, Department } from "models";
import { BsModalRef, BsModalService } from "ngx-bootstrap/modal";
//import { SchoolService } from "../../core/service";
// import { AddEditSectionComponent } from "../../shared/components/add-edit-section/add-edit-section.component";
// import { AddEditDepartmentComponent } from "../../shared/components/add-edit-department/add-edit-department.component";
// import { addEditBusConfigComponent } from "../../shared/components/add-edit-degree/add-edit-degree.component";
import { NgxSpinnerService } from "ngx-spinner";
import { CdkDragDrop, moveItemInArray } from "@angular/cdk/drag-drop";
import { MessageService, RoleService, ThemeHelpersService } from "projects/common/src/lib";
import { Router } from "@angular/router";
import { TransportService } from "../../core";
import { Bus } from "projects/model/bus";
import { Route } from "projects/model/route";
import { TripConfigurationComponent } from "./bus-configuration/trip-configuration.component";
import { AddEditBusTripComponent } from "../../shared/components/add-edit-trip/add-edit-trip.component";
//import { AddEditYearComponent } from "../../shared/components/add-edit-year/add-edit-year.component";

@Component({
    templateUrl: "./trips.component.html",
    styleUrls: ["trips.component.scss"],
})
export class BusTripComponent implements OnInit {

    @ViewChild(TripConfigurationComponent) busConfig: TripConfigurationComponent;

    trips: any;
    selectedBusRoute: Route;
    busRouteList: Route[] = [];
    busRouteListBack: Route[] = [];
    classModalRef: BsModalRef;
    search: string;
    showInactive = false;
    selectedBusDetails: any = {
        bus: [],
        insurance: [],
        maintenance: []
    };

    constructor(private roleService: RoleService,private modalService: BsModalService, private spinner: NgxSpinnerService, private transportService: TransportService, private themeHelper: ThemeHelpersService, private router: Router) {

    }

    ngOnInit() {
        //this.spinner.show();
        this.getAllBusroute();
    }

    getAllBusroute() {
        this.selectedBusRoute = null;
        this.spinner.show();
        this.transportService.getAllBusroute().subscribe((response) => {
            this.spinner.hide();
            this.busRouteList = [...response];
            this.busRouteListBack = [...response];

        }, error => {
            this.spinner.hide();
        });
    }

    getBusTripByRoute(item?: Route) {
        this.selectedBusRoute = item;
        this.trips = [];

        this.transportService.getAllBustripByRouteId(this.selectedBusRoute.routeId).subscribe((response) => {
            this.spinner.hide();
            this.trips = response;

        }, error => {
            this.spinner.hide();
        });
    }

    searchSelectionEvent() {
        if (this.search && this.search !== "") {
            this.busRouteList = this.busRouteListBack.filter((x) =>
                x.routeName.toLocaleLowerCase().match(this.search.toLocaleLowerCase())
            );
        } else {
            this.busRouteList = [...this.busRouteListBack];
        }
        this.selectedBusRoute = null;
    }

    getBusTripByRouteUpdated(){
        this.getBusTripByRoute(this.selectedBusRoute)
    }

    addEditBusTrip(isEdit?: boolean, idx?: number, rowIndex?: number) {
        const tripArr = this.trips[idx];
        const userData = (isEdit)?tripArr.scheduleList[rowIndex]:null;
        const initialState = {
            trip: { ...userData,...this.selectedBusRoute, isEdit: isEdit },
            isEdit: isEdit
        };
        this.classModalRef = this.modalService.show(AddEditBusTripComponent, { initialState, class: 'modal-lg' });
        this.classModalRef.content.onClose.subscribe((result: string) => {
            if (result) {
                this.getBusTripByRoute(this.selectedBusRoute)
            }
        });

    }


    addEditBusConfig(isAdd?: boolean, item?: Degree) {
        // const initialState = {
        //     degreeData: isAdd ? {} : { ...item },
        // };
        // this.classModalRef = this.modalService.show(addEditBusConfigComponent, { initialState });
        // this.classModalRef.content.onClose.subscribe((result) => {
        //     if (result) {
        //         this.getDegrees();
        //     }
        // });
    }

    editBusConfig() {
        // let selectedDegree: any = { ...this.selectedDegree };
        // selectedDegree.isActive = this.selectedDegree.isActive ? "Y" : "N";
        // this.spinner.show();
        // this.schoolService.updateDegrees(selectedDegree).subscribe((result) => {
        //     if (result) {
        //         this.getDegrees();
        //     }
        //     this.spinner.hide();
        // }, error => {
        //     this.messageService.error(400, 'There is something wrong', 'Error');
        //     this.spinner.hide();
        // });
    }



    delete(filter: string, data: any) {
        // console.log('data', data);
        // this.spinner.show();
        // let deleteService;
        // if (filter == "degree") {
        //     deleteService = this.schoolService.deleteDegrees(data.degreeId);
        // } else if (filter == "department") {
        //     deleteService = this.schoolService.deleteDepartment(data.deptId);
        // } else {
        //     deleteService = this.schoolService.deleteSection(data.classroomId);
        // }
        // deleteService.subscribe((deleteRes) => {
        //     this.toastr.success('Request has been submitted successfully.','Success');
        //     if (filter == "degree") {
        //         this.getDegrees();
        //     } else if (filter == "department") {
        //         this.getDepartments(this.selectedDegree);
        //     } else {
        //         this.getSections(this.selectedCourse);
        //     }
        //     this.spinner.hide();
        // }, error => {
        //     this.messageService.error(400, 'There is something wrong', 'Error');
        //     this.spinner.hide();
        // });
    }

    securityRights(group: string) {
        return this.roleService.securityRights(group);
    }
}
