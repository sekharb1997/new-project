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


    @Output()
    close: EventEmitter<void> = new EventEmitter();
    @Output()
    closeSetting: EventEmitter<void> = new EventEmitter();

    openSettingsNavBar: boolean = false;
    openReportsNavBar: boolean = false;

    apps: Apps[];
    closeBtn:any;
    employeeName: string;
    image: any;

    constructor(private appService: AppService, private roleService: RoleService, private _store: EmployeeDashboardService, private uploadService: UploadService, private userService: UserAuthService) {
    }

    ngOnInit() {
        this.getAppData();
        this.employeeName = this.userService.getEmployeeName();
        this.getImage(this.userService.getEmployeeId());
        this.sidenav()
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

    sidenav(){
        const sidebar = document.getElementById("sidebar_menu");
        this.closeBtn = document.querySelector("#btn");
            const searchBtn = document.querySelector(".bx-search")
          document.addEventListener('mousedown',(event:any)=>{
            const target= event.touches && event.touches.length>0? event.touches[0].target: event.target
              if(!sidebar.contains(target)){
                    sidebar.classList.remove('open')
                    this.closeBtn.classList.replace("bx-menu-alt-right","bx-menu")
              }
          })
    
        
            this.closeBtn.addEventListener("click",function(){
                sidebar.classList.toggle("open")
                menuBtnChange()
            })
        
            searchBtn.addEventListener("click",function(){
                sidebar.classList.toggle("open")
                menuBtnChange()
            })
        
            function menuBtnChange(){
                const closeBtn = document.querySelector("#btn");
                if(sidebar.classList.contains("open")){
                    closeBtn.classList.replace("bx-menu","bx-menu-alt-right")
                }else{
                    closeBtn.classList.replace("bx-menu-alt-right","bx-menu")
                }
        }
    }

  openSettings(){

    this.close.emit()
    this.openSettingsNavBar = !this.openSettingsNavBar
    if(this.openSettingsNavBar)this.openSetting.emit();
    else this.closeSetting.emit();

  }
  openReports(){
   this.closeSetting.emit()
   this.openReportsNavBar= !this.openReportsNavBar
   if(this.openReportsNavBar)this.openSlider.emit();
   else this.close.emit();
  }
  closeSettingReports(){
    this.close.emit()
    this.closeSetting.emit()
  }
}
