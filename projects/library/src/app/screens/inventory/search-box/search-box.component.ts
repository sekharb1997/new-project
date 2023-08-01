import { Component, OnInit, Output, EventEmitter } from '@angular/core';
import { BookService } from '@library-core';
import { Book } from 'models';
import { Subject, Observable, concat, of } from 'rxjs';
import { distinctUntilChanged, tap, switchMap, catchError, debounceTime, filter, map } from 'rxjs/operators';

@Component({
    selector: 'book-search-box',
    templateUrl: './search-box.component.html',
    styleUrls: ['search-box.component.scss']
})

export class BookSearchBoxComponent implements OnInit {

    @Output()
    onClick: EventEmitter<Book> = new EventEmitter();

    isToggleItems: boolean = false;

    book$: Observable<Book[]>;
    bookLoading: boolean;
    bookInput$ = new Subject<string>();

    constructor(private bookService: BookService) {
    }

    ngOnInit() {
        this.getSearch();
    }

    toggleSearchItems() {
        this.isToggleItems = !this.isToggleItems;
    }

    private getSearch() {
        this.book$ = concat(
            of([]),
            this.bookInput$.pipe(
                map((event: any) => {
                    return event.target.value;
                }),
                filter(res => res.length > 0),
                debounceTime(500),
                distinctUntilChanged(),
                tap(() => this.bookLoading = true),
                switchMap(search =>
                    this.bookService.smartsearch(search).pipe(
                        catchError(() => of([])), // empty list on error
                        tap(() => this.bookLoading = false)
                    ))
            )
        );
    }

    itemClicked(event, item: Book) {
        event.preventDefault();
        event.stopPropagation();
        this.onClick.emit(item);
        this.isToggleItems = false;
    }

}
