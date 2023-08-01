import { Component, EventEmitter, OnInit, Output } from "@angular/core";

@Component({
    selector: 'result-setting-filter',
    templateUrl: "./result.component.html",
    styleUrls: ["result.component.scss"],
})
export class ResultFilterComponent implements OnInit {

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
