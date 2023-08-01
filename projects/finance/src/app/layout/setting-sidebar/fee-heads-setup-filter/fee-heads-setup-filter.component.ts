import { Component, EventEmitter, OnInit, Output } from "@angular/core";

@Component({
    selector: 'fee-heads-setup-filter',
    templateUrl: "./fee-heads-setup-filter.component.html",
    styleUrls: ["fee-heads-setup-filter.component.scss"],
})
export class FeeHeadsSettingFilterComponent implements OnInit {

    @Output() reportClick: EventEmitter<Record<string, any>> = new EventEmitter();
    searchheadName: string;

    constructor() {
    }

    ngOnInit() {

    }

    searchSelectionEvent() {
        if (this.searchheadName && this.searchheadName !== "") {
            this.reportClick.emit({
                searchheadName: this.searchheadName
            });
        }
    }
}
