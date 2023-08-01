import { Component, OnInit, Output, EventEmitter } from '@angular/core';
import { Subject, Observable, concat, of } from 'rxjs';
import { distinctUntilChanged, tap, switchMap, catchError, debounceTime, filter, map } from 'rxjs/operators';
import { EmployeeBasicInfo } from "models";
import { EmployeeService } from '@hr-core';

@Component({
    selector: 'employee-search-box',
    templateUrl: './search-box.component.html',
    styleUrls: ['search-box.component.scss']
})

export class EmployeeSearchBoxComponent implements OnInit {

    @Output()
    onClick: EventEmitter<EmployeeBasicInfo> = new EventEmitter();

    isToggleItems: boolean = false;

    employee$: Observable<EmployeeBasicInfo[]>;
    employeeLoading: boolean;
    employeeInput$ = new Subject<string>();

    constructor(private employeeService: EmployeeService) {
    }

    ngOnInit() {
        this.getSearch();
    }

    toggleSearchItems() {
        this.isToggleItems = !this.isToggleItems;
    }

    private getSearch() {
        this.employee$ = concat(
            of([]),
            this.employeeInput$.pipe(
                map((event: any) => {
                    return event.target.value;
                }),
                filter(res => res.length > 0),
                debounceTime(500),
                distinctUntilChanged(),
                tap(() => this.employeeLoading = true),
                switchMap(search =>
                    this.employeeService.search(search).pipe(
                        catchError(() => of([])), // empty list on error
                        tap(() => this.employeeLoading = false)
                    ))
            )
        );
    }

    itemClicked(event, item: EmployeeBasicInfo) {
        event.preventDefault();
        event.stopPropagation();
        this.onClick.emit(item);
        this.isToggleItems = false;
    }

}
