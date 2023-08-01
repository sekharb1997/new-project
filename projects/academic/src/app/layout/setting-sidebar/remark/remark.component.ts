import { Component, EventEmitter, OnInit, Output } from "@angular/core";

@Component({
    selector: 'remark-setting-filter',
    templateUrl: "./remark.component.html",
    styleUrls: ["remark.component.scss"],
})
export class RemarkFilterComponent implements OnInit {

    @Output()
    reportClick: EventEmitter<Record<string, any>> = new EventEmitter();

    constructor() {
    }

    ngOnInit() {
    }

    generateReport() {
        this.reportClick.emit({

        });
    }
}
