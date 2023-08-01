import { Component, OnInit } from "@angular/core";

@Component({
    templateUrl: "./employee.component.html",
    styleUrls: ["employee.component.scss"],
})
export class EmployeeComponent implements OnInit {
    title: string = "Employee";

    constructor() {}

    ngOnInit() {}
}
