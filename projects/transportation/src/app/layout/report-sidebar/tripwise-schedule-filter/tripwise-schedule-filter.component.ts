import { Component, EventEmitter, OnInit, Output } from "@angular/core";
import { CommonUtility, MessageService } from "projects/common/src/public-api";
import { TransportService } from "../../../core";

@Component({
    selector: "tripwise-schedule-filter",
    templateUrl: "./tripwise-schedule-filter.component.html",
    styleUrls: ["tripwise-schedule-filter.component.scss"],
})
export class TripwiseScheduleFilterComponent implements OnInit {
    tripId: any;
    busTrips: any = [];
    @Output()
    reportClick: EventEmitter<Record<string, any>> = new EventEmitter();

    constructor(private toaster: MessageService, private transportService: TransportService) { }

    ngOnInit() {
        this.getAllBusTrips();
    }

    getAllBusTrips() {
        this.busTrips = [];
        this.transportService.getAllBustrip().subscribe((response) => {
            this.busTrips = response;
        });
    }

    generateReport() {

        if (this.tripId == null || this.tripId == '') {
            this.toaster.error(400, "Error", "Please select filter");
            return;
        }
        const data = {
            "tripId": this.tripId,
        };
        this.reportClick.emit(data);
    }
}
