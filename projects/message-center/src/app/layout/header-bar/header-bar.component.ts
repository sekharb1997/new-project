import { Component, EventEmitter, Input, Output } from "@angular/core";
import { Apps, SmsSetup } from "models";
import { AppService, RoleService } from "projects/common/src/public-api";
import { Router } from "@angular/router";
import { NgxSpinnerService } from "ngx-spinner";
import { MessageService } from "@message-center-core";
import { SmsSetupService } from "../../core/service/sms-setup.service";
import Swal from "sweetalert2";

@Component({
    selector: "header-bar",
    templateUrl: "./header-bar.component.html",
    styleUrls: ["header-bar.component.scss"],
})
export class HeaderBarComponent {
    @Output()
    openSlider: EventEmitter<void> = new EventEmitter();
    @Output()
    openReport: EventEmitter<void> = new EventEmitter();
    apps: Apps[];
    credits = 0;
    _subscription: any;
    isSchool: boolean;

    constructor(private appService: AppService,
        private router: Router,
        private spinner: NgxSpinnerService,
        private messageService: MessageService,
        private smsSetupService: SmsSetupService,
        private roleService: RoleService) {
        this.messageService.creditMessages.subscribe((data) => {
            console.log('credit', data);
            this.credits = data;
        });
    }

    ngOnInit() {
        this.getAppData();
        this.getSMSCredits();
    }

    private getAppData() {
        this.appService.get().subscribe((result) => {
            this.apps = result;
        });
    }

    private getSMSCredits() {
        this.spinner.show();
        this.messageService.getSMSCredits().subscribe((credits: any) => {
            this.credits = credits;
            this.spinner.hide();
        },
            error => {
                this.credits = 0;
                this.spinner.hide();
            });
    }

    ngDestroy() {
        this._subscription.unsubscribe();
    }

    securityRights(group: string) {
        return this.roleService.securityRights(group);
    }

    addCredits()
    {
        this.smsSetupService.getSmsSetup().subscribe(
            (result: any) => {
                console.log('rresult '+JSON.stringify(result));
                const value = result?.clientId;
                if(value === null || value === '' || value === undefined)
                {
                    this.showSMSSetup(); 
                }
                else
                {
                    this.router.navigateByUrl("/recharge");
                }
            }, err => {
                if (err.status == 406) {
                   this.showSMSSetup();
                }
            }    
        )
    }

    showSMSSetup(){
        Swal.fire({
            title: 'Please read before you proceed',
            icon: 'warning',
            html: `<span style="font-size: medium;">Please check your SMS Setup before adding SMS credits.`,
            showCloseButton: true,
            showCancelButton: true,
            focusConfirm: false,
            confirmButtonText: 'Goto SMS Setup',
            cancelButtonText: 'Cancel',
            confirmButtonColor: '#3085d6',
            cancelButtonColor: '#d33',
        }).then((result) => {
            if (result.isConfirmed) {
                this.router.navigateByUrl("/sms-setup");
            } else if (result.isDismissed && result.dismiss === Swal.DismissReason.cancel) {
                Swal.close;
            }
        });
    }
}
