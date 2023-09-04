import { Component, OnInit } from "@angular/core";

@Component({
    templateUrl: "./screens.component.html",
    styleUrls: ["screens.component.scss"],
})
export class ScreensComponent implements OnInit {
    sidebarOpened: boolean = false;
    sidebarReportOpened: boolean = false;

    constructor() {}

    ngOnInit() {
        console.log("New Hiii")
    }
}
