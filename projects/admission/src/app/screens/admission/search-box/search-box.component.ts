import { Component, OnInit, Output, EventEmitter } from '@angular/core';
import { Subject, Observable, concat, of } from 'rxjs';
import { distinctUntilChanged, tap, switchMap, catchError, debounceTime, filter, map } from 'rxjs/operators';
import { AdmissionService } from "@admission-core";
import { Admission } from "models";

@Component({
    selector: 'admission-search-box',
    templateUrl: './search-box.component.html',
    styleUrls: ['search-box.component.scss']
})

export class AdmissionSearchBoxComponent implements OnInit {
    @Output()
    onClick: EventEmitter<Admission> = new EventEmitter();
    @Output()
    searchString = new EventEmitter<string>();
    public static yourString: Subject<String> = new Subject<string>();
    isToggleItems: boolean = false;

    enquiry$: Observable<any>;
    enquiryLoading: boolean;
    enquiryInput$ = new Subject<string>();
    searchStr = '';

    constructor(private admissionService: AdmissionService) {
        AdmissionSearchBoxComponent.yourString.subscribe(res => {
            this.enquiryInput$ = null;
            this.searchStr = '';
        });
        
    }

    ngOnInit() {
        this.getSearch();
    }

    toggleSearchItems() {
        this.isToggleItems = !this.isToggleItems;
    }

    searchEnquiry(search) {
        this.searchString.emit(search);
    }

    private getSearch() {
        this.enquiry$ = concat(
            of([]),
            this.enquiryInput$.pipe(
                map((event: any) => {
                    this.searchEnquiry(event.target.value);
                    return event.target.value;
                }),
                filter(res => res.length > 0),
                debounceTime(500),
                distinctUntilChanged(),
                tap(() => this.enquiryLoading = true),
                switchMap((search: any) =>
                    this.admissionService.search({
                        searchString: search,
                        requestForPaginatedData: false
                    }).pipe(
                        catchError(() => of([])), // empty list on error
                        tap(() => this.enquiryLoading = false)
                    ))
            )
        );
    }

    itemClicked(event, item: Admission) {
        event.preventDefault();
        event.stopPropagation();
        this.onClick.emit(item);
        this.isToggleItems = false;
    }
}
