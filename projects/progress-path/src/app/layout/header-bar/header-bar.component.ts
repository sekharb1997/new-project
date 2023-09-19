import { Component, EventEmitter, Input, Output } from "@angular/core";
import { Apps } from "models";
import { AppService } from "projects/common/src/public-api";
import { Router } from "@angular/router";
import { RoleService, ThemeHelpersService } from "projects/common/src/lib";
@Component({
    selector: "header-bar",
    templateUrl: "./header-bar.component.html",
    styleUrls: ["header-bar.component.scss"],
})
export class HeaderBarComponent {
    apps: Apps[];
    closeBtn:any;
    @Output()
    openSlider: EventEmitter<void> = new EventEmitter();
    @Output()
    openReport: EventEmitter<void> = new EventEmitter();

    @Output()
    close: EventEmitter<void> = new EventEmitter();
    @Output()
    closeReport: EventEmitter<void> = new EventEmitter();
   

    isSchool: boolean;

    openSettingsNavBar: boolean = false;
    openReportsNavBar: boolean = false;


    constructor(private appService: AppService,
        private router: Router,
        private roleService: RoleService,
        private themeHelper: ThemeHelpersService) { }

    ngOnInit() {
        this.getAppData();
        this.sidenav();
        
    }

    private getAppData() {
        this.appService.get().subscribe((result) => {
            this.apps = result;
        });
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
        this.closeReport.emit()
        this.openSettingsNavBar=!this.openSettingsNavBar
        if(this.openSettingsNavBar)this.openSlider.emit()
        else this.close.emit()
    }

    openReports(){
        this.close.emit()
        this.openReportsNavBar=!this.openReportsNavBar
        if(this.openReportsNavBar)this.openReport.emit()
        else this.closeReport.emit()
    }

    closeSettingReports(){
      this.close.emit()
      this.closeReport.emit();
    }
}
