import { Component, EventEmitter, Output } from '@angular/core';
import { Apps } from 'models';
import { AppService, RoleService } from 'projects/common/src/public-api';

@Component({
    selector: 'header-bar',
    templateUrl: './header-bar.component.html',
    styleUrls: ['header-bar.component.scss']
})

export class HeaderBarComponent {

    @Output()
    openSlider: EventEmitter<void> = new EventEmitter();

    closeBtn:any;

    apps: Apps[];

    constructor(private appService: AppService, private roleService: RoleService) {
    }

    ngOnInit() {
        this.getAppData();
        this.sidenav()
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
}
