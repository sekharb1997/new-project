import { Component, OnInit, Output, EventEmitter } from '@angular/core';
import { MemberService } from '@library-core';
import { MemberSearchResult } from 'models';
import { Subject, Observable, concat, of } from 'rxjs';
import { distinctUntilChanged, tap, switchMap, catchError, debounceTime, filter, map } from 'rxjs/operators';

@Component({
    selector: 'member-search-box',
    templateUrl: './search-box.component.html',
    styleUrls: ['search-box.component.scss']
})

export class MemberSearchBoxComponent implements OnInit {

    @Output()
    onClick: EventEmitter<MemberSearchResult> = new EventEmitter();

    isToggleItems: boolean = false;

    member$: Observable<MemberSearchResult[]>;
    memberLoading: boolean;
    memberInput$ = new Subject<string>();

    constructor(private memberService: MemberService) {
    }

    ngOnInit() {
        this.getSearch();
    }

    toggleSearchItems() {
        this.isToggleItems = !this.isToggleItems;
    }

    private getSearch() {
        this.member$ = concat(
            of([]),
            this.memberInput$.pipe(
                map((event: any) => {
                    return event.target.value;
                }),
                filter(res => res.length > 0),
                debounceTime(500),
                distinctUntilChanged(),
                tap(() => this.memberLoading = true),
                switchMap(search =>
                    this.memberService.smartsearch(search).pipe(
                        catchError(() => of([])), // empty list on error
                        tap(() => this.memberLoading = false)
                    ))
            )
        );
    }

    itemClicked(event, item: MemberSearchResult) {
        event.preventDefault();
        event.stopPropagation();
        this.onClick.emit(item);
        this.isToggleItems = false;
    }

}
