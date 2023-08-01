import { Component, OnInit, Output, EventEmitter } from '@angular/core';
import { Subject, Observable, concat, of } from 'rxjs';
import { distinctUntilChanged, tap, switchMap, catchError, debounceTime, filter, map } from 'rxjs/operators';
import { StudentService } from "@student-core";
import { Student } from "models";

@Component({
    selector: 'student-search-box',
    templateUrl: './search-box.component.html',
    styleUrls: ['search-box.component.scss']
})

export class StudentSearchBoxComponent implements OnInit {

    @Output()
    onClick: EventEmitter<Student> = new EventEmitter();

    isToggleItems: boolean = false;

    student$: Observable<Student[]>;
    studentLoading: boolean;
    studentInput$ = new Subject<string>();


    constructor(private studentService: StudentService) {
    }

    ngOnInit() {
        this.getSearch();
    }

    toggleSearchItems() {
        this.isToggleItems = !this.isToggleItems;
    }

    private getSearch() {
        this.student$ = concat(
            of([]),
            this.studentInput$.pipe(
                map((event: any) => {
                    return event.target.value;
                }),
                filter(res => res.length > 0),
                debounceTime(500),
                distinctUntilChanged(),
                tap(() => this.studentLoading = true),
                switchMap(search =>
                    this.studentService.search(search).pipe(
                        catchError(() => of([])), // empty list on error
                        tap(() => this.studentLoading = false)
                    ))
            )
        );
    }

    itemClicked(event, item: Student) {
        event.preventDefault();
        event.stopPropagation();
        this.onClick.emit(item);
        this.isToggleItems = false;
    }

}
