import { Component, OnInit } from "@angular/core";
import { BsModalService, BsModalRef } from "ngx-bootstrap/modal";
import { Course, Classroom } from "models";
import { NgxSpinnerService } from "ngx-spinner";
import { RoleService, ThemeHelpersService } from "projects/common/src/lib";
import { ActivatedRoute, Router } from "@angular/router";
import { ToastrService } from "ngx-toastr";
import { ProgressPathService } from "../../../core/service/progress-path.service";
import { AddEditDepartmentWiseStatusComponent } from "./departmentwise-status-setup-creation/departmentwise-status-setup-creation.component";
import { CdkDragDrop, moveItemInArray } from "@angular/cdk/drag-drop";

@Component({
    templateUrl: "./departmentwise-status-setup.component.html",
    styleUrls: ["departmentwise-status-setup.component.scss"],
})
export class DepartmentWiseStatusSetupComponent implements OnInit {
    departmentOptions: any = [];
    department: any;
    selectedDepartment: any;
    statusList: any = [];
    classModalRef: BsModalRef;

    constructor(
        private modalService: BsModalService,
        private progressPathService: ProgressPathService,
        private spinner: NgxSpinnerService,
        private roleService: RoleService,
        private themeHelper: ThemeHelpersService,
        private toastr: ToastrService,
        private activedRoute: ActivatedRoute,
        private router: Router) {
    }

    ngOnInit() {
        this.getQueryData();
        this.getDepartmentOptions();
    }

    private getQueryData() {
        this.activedRoute.queryParams.subscribe(params => {
            this.department = params.department;
            this.getDepartments(this.department);
        });
    }

    submit() {
        this.getDepartments(this.department);
    }

    getDepartmentOptions() {
        this.progressPathService.getDepartments().subscribe((x) => {
            this.departmentOptions = x;
        });
    }

    addEditStatus(data?: any) {
        const initialState = {
            department: this.selectedDepartment,
            statusData: data
        };
        console.log(initialState);
        this.classModalRef = this.modalService.show(AddEditDepartmentWiseStatusComponent, { initialState });
        this.classModalRef.content.onClose.subscribe((result) => {
            if (result) {
                this.spinner.show();
                this.getDepartments(this.selectedDepartment);
            }
        });
    }

    deleteStatus(data: any) {
        this.spinner.show();
        this.progressPathService.deleteStatus(data.statusId, this.selectedDepartment).subscribe((deleteRes) => {
            this.toastr.success('Request has been submitted successfully.','Success');
            this.spinner.hide();
            this.getDepartments(this.selectedDepartment);
        }, error => {
            this.spinner.hide();
            if (error.status === 400) {
                this.toastr.error(error['error'].message, 'Error');
            }
        });
    }

    getDepartments(department) {
        this.selectedDepartment = department;
        this.department = department;
        this.spinner.show();
        this.progressPathService.getStatusByDepatment(this.selectedDepartment).subscribe((response) => {
            this.spinner.hide();
            this.statusList = response;
        }, error => {
            this.spinner.hide();
            if (error.status == 406) {
                this.statusList = [];
            }
        });
    }

    statusDrop(event: CdkDragDrop<string[]>) {
        const data: any = { ...this.statusList[event.currentIndex] };
        this.progressPathService.changeStatusOrder(data.departmentName, event.previousIndex + 1, event.currentIndex + 1).subscribe((res) => {
            console.log(res);
        });
        moveItemInArray(this.statusList, event.previousIndex, event.currentIndex);
    }

    securityRights(group: string) {
        return this.roleService.securityRights(group);
    }
}
