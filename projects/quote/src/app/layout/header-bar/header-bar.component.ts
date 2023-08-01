import { Component, EventEmitter, Input, Output } from "@angular/core";
import { Apps } from "models";
import { AppService } from "projects/common/src/public-api";
import { Router } from "@angular/router";
import { RoleService, ThemeHelpersService } from "projects/common/src/lib";
import { BsModalRef, BsModalService } from "ngx-bootstrap/modal";
import { AddEditSchoolStatus } from "../../screens/school-status/add-edit-school-status";
import { QuoteService } from "../../core";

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
    openSetting: EventEmitter<void> = new EventEmitter();
    
    isSchool: boolean;
    status: string= 'Pending';
    itemModalRef: BsModalRef;
    
    constructor(private appService: AppService,
        private router: Router,
        private roleService: RoleService,
        private themeHelper: ThemeHelpersService,
        private modalService: BsModalService,
        private quoteService: QuoteService) { }

    ngOnInit() {
        
        this.getAppData();
        this.getSchoolStatus();
 
    }

    private getAppData() {
        this.appService.get().subscribe((result) => {
            this.apps = result;
        });
    }

    securityRights(group: string) {
        return this.roleService.securityRights(group);
    }
    getSchoolStatus()
    {
           this.quoteService.getSchoolStatus().subscribe((response : any)=> {
            console.log(" resp "+JSON.stringify(response));
            if(response?.schoolStatus)
            {
                 this.status = response.schoolStatus;
            }
          
        });
    }


    changeSchoolStatus()
    {
        const initialState = {};
        this.itemModalRef = this.modalService.show(AddEditSchoolStatus, { initialState, class: "add-restriction-code modal-sm", backdrop: "static" });
        this.itemModalRef.content.onClose.subscribe((response)=>{
            this.getSchoolStatus();
            window.location.reload();
        })
    }
}
