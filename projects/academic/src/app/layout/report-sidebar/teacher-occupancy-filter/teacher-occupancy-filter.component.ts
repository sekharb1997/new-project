import { Component, EventEmitter, OnInit, Output } from "@angular/core";
import { Weekday } from "models";

@Component({
    selector: 'teacher-occupancy-filter',
    templateUrl: "./teacher-occupancy-filter.component.html",
    styleUrls: ["teacher-occupancy-filter.component.scss"],
})
export class TeacherOccupancyFilterComponent implements OnInit {

    @Output() reportClick: EventEmitter<Record<string, any>> = new EventEmitter();
    weekday;
    weekdays = [
        Weekday.MONDAY,
        Weekday.TUESDAY,
        Weekday.WEDNESDAY,
        Weekday.THURSDAY,
        Weekday.FRIDAY,
        Weekday.SATURDAY,
        Weekday.SUNDAY
    ];

    ngOnInit() {

    }

    view() {
        this.reportClick.emit({
            weekDay: this.weekday
        });
    }

}
