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
import { BusConfigurationComponent } from "./bus-configuration/bus-configuration.component";
import { AddEditBusProfleComponent } from "../../shared/components/add-edit-busProfile/add-edit-busProfile.component";
//import { AddEditYearComponent } from "../../shared/components/add-edit-year/add-edit-year.component";
import Swal from 'sweetalert2';
import { ToastrService } from "ngx-toastr";

@Component({
    templateUrl: "./bus-config.component.html",
    styleUrls: ["bus-config.component.scss"],
})
export class BusConfigComponent implements OnInit {

    @ViewChild(BusConfigurationComponent) busConfig: BusConfigurationComponent;
    selectedBus: Bus;
    busList: Bus[] = [];
    busListBack: Bus[] = [];
    classModalRef: BsModalRef;
    searchDegree: string;
    showInactive = false;
    selectedBusDetails: any = {
        bus: [],
        insurance: [],
        maintenance: []
    };

    constructor(private roleService: RoleService,private modalService: BsModalService, private spinner: NgxSpinnerService, private transportService: TransportService, private themeHelper: ThemeHelpersService,
         private router: Router,
         private toaster: ToastrService,) {

    }

    ngOnInit() {
        //this.spinner.show();
        this.getAllBus();
    }

    getAllBus() {
        this.selectedBus = null;
        this.spinner.show();
        this.transportService.getAllBus().subscribe((response) => {
            this.spinner.hide();
            this.busList = [...response];
            this.busListBack = [...response];
            if (this.selectedBus) {
                this.selectedBus = this.busList.find((x) => x.busProfileId === this.selectedBus.busProfileId);
            }
        }, error => {
            this.spinner.hide();
            if (error.status === 406 || error.status === 400) {
                this.busList = [];
            }
        });
    }

    searchSelectionEvent() {
        if (this.searchDegree && this.searchDegree !== "") {
            this.busList = this.busListBack.filter((x) =>
                x.busNumber.toLocaleLowerCase().match(this.searchDegree.toLocaleLowerCase())
            );
        } else {
            this.busList = [...this.busListBack];
        }
        this.selectedBus = null;
    }


    getBusConfigDetails(item: any) {

        this.selectedBusDetails.bus = item;
        this.selectedBusDetails.maintenance = [];
        this.selectedBusDetails.insurance = [];
        this.selectedBus = item;
        this.transportService.getAllBusMaintenance(this.selectedBus.busProfileId).subscribe((response) => {

            this.selectedBusDetails.maintenance = response;
        }, error => {
            this.spinner.hide();
        });

        this.transportService.getAllBusinsurance(this.selectedBus.busProfileId).subscribe((response) => {
            this.selectedBusDetails.insurance = response;
        }, error => {
            this.spinner.hide();
        });
    }

    getBusConfigDetailsEmit() {
        this.getBusConfigDetails(this.selectedBus)
    }

    addEditBusConfig(isAdd?: boolean, item?: Bus) {
        const initialState = {
            busProfile: isAdd ? {} : { ...item, isEdit: !isAdd },
            isEdit: !isAdd
        };
        this.classModalRef = this.modalService.show(AddEditBusProfleComponent, { initialState, class: 'modal-lg' });
        this.classModalRef.content.onClose.subscribe((result) => {
            if (result) {
                this.getAllBus();
            }
        });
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



    delete(modal: any, filter: string, data: any) {
        this.spinner.show();
        this.transportService.deleteBus(data.busProfileId).subscribe(
            () => {
                this.spinner.hide();
                Swal.fire({
                    title: 'Deleted!',
                    text: 'Bus Config has been deleted.',
                    icon: 'success',
                    allowOutsideClick: false
                });

                this.getAllBus();
            },
            (error) => {
                this.spinner.hide();
                if (error.status === 406 || error.status === 400) {
                    this.toaster.error(error['error'].message);
                }
                else {
                    this.toaster.error('There is some error', 'Error');
                }
                    //Swal.fire({
                    //    title: 'Error!',
                    //    text: error.message,
                    //    icon: 'error',
                    //    allowOutsideClick: false
                    //});
            }
        );
    }

    securityRights(group: string) {
        return this.roleService.securityRights(group);
    }
}
