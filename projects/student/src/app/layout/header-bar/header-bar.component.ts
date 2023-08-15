import { Component, Output, EventEmitter } from '@angular/core';
import { Apps } from 'models';
import { AppService } from 'projects/common/src/public-api';
import {RoleService} from 'projects/common/src/lib';
@Component({
    selector: 'header-bar',
    templateUrl: './header-bar.component.html',
    styleUrls: ['header-bar.component.scss']
})

export class HeaderBarComponent {

    @Output()
    openSlider: EventEmitter<void> = new EventEmitter();

    @Output()
    close: EventEmitter<void> = new EventEmitter();

    openReportsNavBar: boolean = false;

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
    const sidebar = document.querySelector(".sidebar");
      const closeBtn = document.querySelector("#btn");
      const searchBtn = document.querySelector(".bx-search")
  
      closeBtn.addEventListener("click",function(){
          sidebar.classList.toggle("open")
          menuBtnChange()
      })
  
      searchBtn.addEventListener("click",function(){
          sidebar.classList.toggle("open")
          menuBtnChange()
      })
  
      function menuBtnChange(){
          if(sidebar.classList.contains("open")){
              closeBtn.classList.replace("bx-menu","bx-menu-alt-right")
          }else{
              closeBtn.classList.replace("bx-menu-alt-right","bx-menu")
          }
      
  }
}
openReports(){
      this.openReportsNavBar= !this.openReportsNavBar
      if(this.openReportsNavBar) this.openSlider.emit()
      else this.close.emit()
}
  closeReports(){
    this.close.emit()
  }
}
