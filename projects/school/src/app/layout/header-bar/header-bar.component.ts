import { Component, Input,Output,EventEmitter } from "@angular/core";
import { Apps } from "models";
import { AppService } from "projects/common/src/public-api";
import { Router } from "@angular/router";
import { RoleService, ThemeHelpersService } from "projects/common/src/lib";
import { SchoolService } from "../../core/service";
import { Type } from "../../core/constant";


@Component({
    selector: "header-bar",
    templateUrl: "./header-bar.component.html",
    styleUrls: ["header-bar.component.scss"],
})
export class HeaderBarComponent {
    apps: Apps[];

    @Output()
    openSlider: EventEmitter<void> = new EventEmitter();
    @Output()
    close: EventEmitter<void> = new EventEmitter();

    isSchool: boolean;
    closeBtn:any;
    isSettings: boolean= false;
    

    constructor(private appService: AppService,
        private router: Router,
        private roleService: RoleService,
        private schoolService: SchoolService,
        private themeHelper: ThemeHelpersService) {
            
         }

    ngOnInit() {
      
        
        this.schoolService.getSchoolProfileType().subscribe((response) => {
            this.isSchool = response.type === Type.school ? true : false;
            this.themeHelper.updateListener('school:type', this.isSchool);
            // this.router.navigateByUrl(response.type === Type.school ? "/class-section" : "/degree-department", {
            //     preserveQueryParams: false,
            // });
        });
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
            //   console.log(!sidebar.contains(target))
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

    settingFunc(){
      this.isSettings= !this.isSettings
      if(this.isSettings){
        this.openSlider.emit()
      }else{
        this.close.emit()
      }
    }

    closeSettings(){
        this.close.emit()
    }
}
