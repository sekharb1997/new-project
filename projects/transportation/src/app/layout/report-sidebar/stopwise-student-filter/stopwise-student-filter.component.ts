import { Component, EventEmitter, OnInit, Output } from "@angular/core";
import { CommonUtility, MessageService } from "projects/common/src/public-api";
import { TransportService } from "../../../core";

@Component({
    selector: "stopwise-student-filter",
    templateUrl: "./stopwise-student-filter.component.html",
    styleUrls: ["stopwise-student-filter.component.scss"],
})
export class StopwiseStudentFilterComponent implements OnInit {
    routeType: any = 'Inward';
    busStopId: any;
    busStops: any = [];
    @Output()
    reportClick: EventEmitter<Record<string, any>> = new EventEmitter();

    constructor(private toaster: MessageService, private transportService: TransportService) { }

    ngOnInit() {
        this.getAllBusStopsNoPage();
    }

    getAllBusStopsNoPage() {
        this.transportService.getAllBusStopsNoPage().subscribe((response) => {
            this.busStops = response;

        });
    }

    generateReport() {
        if (this.routeType == null || this.routeType == '') {
            this.toaster.error(400, "Error", "Please select filter");
            return;
        }
        if (this.busStopId == null || this.busStopId == '') {
            this.toaster.error(400, "Error", "Please select filter");
            return;
        }
        const data = {
            "routeType" : this.routeType,
            "busStopId": this.busStopId,
        };
        this.reportClick.emit(data);
    }
}
