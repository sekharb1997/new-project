import { Component, OnInit, ViewChild } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { EmployeeBasicInfo } from 'models';
import { TabsetComponent } from 'ngx-bootstrap/tabs';
import { EmployeeDashboardService } from '@hr-core';
import { Images } from '@student-core';
import { RoleService, UploadService } from 'projects/common/src/lib';

@Component({
    templateUrl: './salary.component.html',
    styleUrls: ['salary.component.scss']
})
export class SalaryComponent implements OnInit {

    employeeData: EmployeeBasicInfo;
    employeeProfileId: number;
    defaultImage: string;
    image: any;

    @ViewChild("tabs", { static: true }) tabs: TabsetComponent;
    tab = 'setup';

    constructor(private router: Router, private activatedRoute: ActivatedRoute,
        private employeeDashboardService: EmployeeDashboardService, private roleService: RoleService,
        private uploadService: UploadService) {

    }

    ngOnInit() {
        this.getRouteParams();
    }


    private getRouteParams() {
        this.defaultImage = Images.user;
        const data: EmployeeBasicInfo = this.activatedRoute.snapshot.data.employeeData;
        if (!data) {
            //this.router.navigateByUrl("/payroll");
        } else {
            this.employeeData = data;
            // this.employeeData.imageUrl = this.employeeData.imageUrl == null ? this.defaultImage : this.employeeData.imageUrl;
            this.employeeProfileId = data.employeeProfileId;
            this.getImage();
            this.employeeDashboardService.setEmployeeData(data);
        }
    }

    setTab(index: number) {
        this.tabs.tabs[index].active = true;
    }

    getImage() {
        const params = {
            module: 'Employees',
            fileName: this.employeeProfileId,
            // contentType: 'image/jpeg'
        }
        this.uploadService.getDocument(params).subscribe((data) => {
            this.image = data ? data.URL : Images.user;
        }, err => {
            this.image = Images.user;
        });
    }

    securityRights(group: string) {
        return true;
        //return this.roleService.securityRights(group);
    }
}
