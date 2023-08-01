import { Component, EventEmitter, Input, Output } from "@angular/core";
import { Apps } from "models";
import { AppService } from "projects/common/src/public-api";
import { Router } from "@angular/router";
import { NgxSpinnerService } from "ngx-spinner";
import { MessageService } from "@message-center-core";

@Component({
    selector: "header-bar",
    templateUrl: "./header-bar.component.html",
    styleUrls: ["header-bar.component.scss"],
})
export class HeaderBarComponent {
    apps: Apps[];

    constructor(private appService: AppService,
        private router: Router,
        private spinner: NgxSpinnerService,
        private messageService: MessageService) { }

    ngOnInit() {
        this.getAppData();
    }

    private getAppData() {
        this.appService.get().subscribe((result) => {
            this.apps = result;
        });
    }
}
