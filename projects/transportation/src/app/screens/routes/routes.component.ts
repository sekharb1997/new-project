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
import { AddEditBusRouteComponent } from "../../shared/components/add-edit-busRoute/add-edit-busRoute.component";
import Swal from 'sweetalert2';
import { AddEditBusRouteConfigComponent } from "../../shared/components/add-edit-busRouteConfig/add-edit-busRouteConfig.component";
import { RouteConfig } from "projects/model/route-config";
import { ToastrService } from "ngx-toastr";

@Component({
    templateUrl: "./routes.component.html",
    styleUrls: ["routes.component.scss"],
})
export class BusRouteComponent implements OnInit {

    selectedBusRoute: Route;
    selectedBusRouteConfig: RouteConfig;
    busRouteList: Route[] = [];
    busRouteListBack: Route[] = [];
    userModalRef: BsModalRef;
    search: string;
    showInactive = false;
    selectedBusConfigDetails: RouteConfig[]=[] ;

    constructor(private modalService: BsModalService, private spinner: NgxSpinnerService, 
        private transportService: TransportService, private themeHelper: ThemeHelpersService, 
        private router: Router,private messageService: MessageService, private roleService: RoleService, private toaster: ToastrService) {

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
            if (this.selectedBusRoute) {
                this.selectedBusRoute = this.busRouteList.find((x) => x.routeId === this.selectedBusRoute.routeId);
            }
        }, error => {
            this.spinner.hide();
            if (error.status === 406 || error.status === 400) {
                this.busRouteList = [];
            }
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


    getBusRouteDetails(item:any) {

        this.selectedBusRoute = item;
        this.selectedBusConfigDetails  = []
        this.transportService.getAllBusrouteconfig(this.selectedBusRoute.routeId).subscribe((response) => {

            this.selectedBusConfigDetails = response;

        }, error => {
            this.spinner.hide();
        });
    }

    getBusRouteConfigDetails(item:any) {
        this.selectedBusRouteConfig = item;
    }

    addEditBusRoute(isEdit?: boolean, rowIndex?:number) {
        const userData = this.busRouteList[rowIndex];
        const initialState = {
            busRoute: { ...userData, isEdit: isEdit },
            isEdit: isEdit
        };
        this.userModalRef = this.modalService.show(AddEditBusRouteComponent, { initialState, class: 'modal-lg' });
        this.userModalRef.content.onClose.subscribe((result: string) => {
            if (result) {
                this.getAllBusroute();
            }
        });
    }

    addEditBusConfigRoute(isEdit?: boolean, rowIndex?:number) {
        const userData = this.selectedBusConfigDetails[rowIndex];
        const initialState = {
            busRoute: { ...userData,isEdit: isEdit,...this.selectedBusRoute },
            isEdit: isEdit
        };
        this.userModalRef = this.modalService.show(AddEditBusRouteConfigComponent, { initialState, class: 'modal-lg' });
        this.userModalRef.content.onClose.subscribe((result: string) => {
            if (result) {
                this.getBusRouteDetails(this.selectedBusRoute);
            }
        });
    }

    

    delete(filter: string, data: any) {
        console.log('data', data);
        this.spinner.show();
        let deleteService;
        deleteService = this.transportService.deleteBusroute(data.routeId);

        deleteService.subscribe((deleteRes) => {
            this.toaster.success('Request has been submitted successfully.','Success');
            this.getAllBusroute();
            this.spinner.hide();
        }, error => {
            //this.messageService.error(400, 'There is something wrong', 'Error');
            this.spinner.hide();
            if (error.status === 406 || error.status === 400) {
                this.toaster.error(error['error'].message);
              }
              else {
                  this.toaster.error('There is some error', 'Error');
              }
        });
    }

    deleteRouteConfig(filter: string, data: any) {
        console.log('data', data);
        this.spinner.show();
        let deleteService;
        deleteService = this.transportService.deleteBusrouteconfig(data.busRouteConfigId);

        deleteService.subscribe((deleteRes) => {
            this.toaster.success('Request has been submitted successfully.','Success');
            this.getBusRouteDetails(this.selectedBusRoute);
            this.spinner.hide();
        }, error => {
            //this.messageService.error(400, 'There is something wrong', 'Error');
            this.spinner.hide();
            if (error.status === 406 || error.status === 400) {
                this.toaster.error(error['error'].message);
              }
              else {
                  this.toaster.error('There is some error', 'Error');
              }
        });
    }

    securityRights(group: string) {
        return this.roleService.securityRights(group);
    }
}
