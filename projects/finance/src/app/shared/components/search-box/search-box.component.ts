import { Component, OnInit, EventEmitter, Output } from "@angular/core";
import { Observable, Subject } from "rxjs";

@Component({
    selector: "app-school-search-box",
    templateUrl: "./search-box.component.html",
    styleUrls: ["search-box.component.scss"],
})
export class SchoolSearchBoxComponent implements OnInit {
    @Output()
    onClick: EventEmitter<any> = new EventEmitter();

    isToggleItems: boolean = false;

    list$: Observable<any[]>;
    loading: boolean;
    input$ = new Subject<string>();

    constructor() {}

    ngOnInit() {
        this.getSearch();
    }

    toggleSearchItems() {
        this.isToggleItems = !this.isToggleItems;
    }

    private getSearch() {
        // this.employee$ = concat(
        //     of([]),
        //     this.employeeInput$.pipe(
        //         map((event: any) => {
        //             return event.target.value;
        //         }),
        //         filter(res => res.length > 0),
        //         debounceTime(500),
        //         distinctUntilChanged(),
        //         tap(() => this.employeeLoading = true),
        //         switchMap(search =>
        //             this.employeeService.search(search).pipe(
        //                 catchError(() => of([])), // empty list on error
        //                 tap(() => this.employeeLoading = false)
        //             ))
        //     )
        // );
    }

    itemClicked(event, item: any) {
        event.preventDefault();
        event.stopPropagation();
        this.onClick.emit(item);
        this.isToggleItems = false;
    }
}
