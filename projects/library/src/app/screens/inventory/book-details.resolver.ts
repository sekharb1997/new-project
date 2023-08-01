import { Injectable } from '@angular/core';
import { Resolve } from '@angular/router';
import { ActivatedRouteSnapshot } from '@angular/router';
import { BookService } from '@library-core';
import { catchError } from 'rxjs/operators';
import { empty, Observable } from 'rxjs';
import { Book } from 'models';

@Injectable({
    providedIn: "root"
})
export class BookDetailsResolver implements Resolve<any> {

    constructor(private bookService: BookService) { }

    resolve(route: ActivatedRouteSnapshot): Observable<Book> {
        const id = route.paramMap.get('id');
        if (id) {
            return this.bookService.bookInfo(+id).pipe(
                catchError(() => {
                    return empty();
                })
            );
        }
        return empty();
    }
}
