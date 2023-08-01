import { Component, Output, EventEmitter } from '@angular/core';
import { Apps } from 'models';
import { AppService } from 'projects/common/src/public-api';
import { RoleService, UploadService, UserAuthService } from 'projects/common/src/lib';
import { EmployeeDashboardService } from '../../core/service';
import { Images } from '../../core/constant';
@Component({
    selector: 'header-bar',
    templateUrl: './header-bar.component.html',
    styleUrls: ['header-bar.component.scss']
})

export class HeaderBarComponent {
    @Output()
    openSlider: EventEmitter<void> = new EventEmitter();
    @Output()
    openSetting: EventEmitter<void> = new EventEmitter();

    apps: Apps[];
    employeeName: string;
    image: any;

    constructor(private appService: AppService, private roleService: RoleService, private _store: EmployeeDashboardService, private uploadService: UploadService, private userService: UserAuthService) {
    }

    ngOnInit() {
        this.getAppData();
        this.employeeName = this.userService.getEmployeeName();
        this.getImage(this.userService.getEmployeeId());
    }

    getImage(employeeProfileId) {
        const params = {
            module: 'Employees',
            fileName: employeeProfileId,
            // contentType: 'image/jpeg'
        }
        this.uploadService.getDocument(params).subscribe((data) => {
            if(data.status != 406) {
                this.image = data ? data.URL : Images.user;
            } else {
                this.image = Images.user;
            }
        }, err => {
            this.image = Images.user;
        });
    }

    private getAppData() {
        this.appService.get().subscribe(result => {
            this.apps = result;
        })
    }

    securityRights(group: string) {
        return this.roleService.securityRights(group);
    }
}
