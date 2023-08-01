import { Injectable } from "@angular/core";
import { Observable, of } from "rxjs";
import { APIConstant, Images } from "../constant";
import {
    Book, BookSummary,
} from "models";
import { catchError, mergeMap } from 'rxjs/operators';
import { CRUDService, BaseService, CommonUtility } from 'projects/common/src/public-api';

@Injectable({
    providedIn: "root"
})
export class BookService extends CRUDService<Book>{

    constructor(protected baseService: BaseService) {
        super(baseService, APIConstant.books);
    }

    smartsearch(seach: string): Observable<Book[]> {
        const params = CommonUtility.convertObjectToParams({ searchString: seach });
        return this.baseService.get<Book[]>(`${APIConstant.bookSearch}?${params}`);
    }

    bookInfo(id: number): Observable<Book> {
        return this.baseService.get<Book>(`${APIConstant.books}${id}`);
    }

    summary(id: number): Observable<BookSummary> {
        return this.baseService.get<BookSummary>(`${APIConstant.books}${id}/summary`);
    }

    getImage(bookId: number): Observable<string> {
        const queryParams = CommonUtility.convertObjectToParams({
            fileName: bookId,
            httpMethod: 'GET'
        })
        return this.baseService.getWithResponseType<string>(`${APIConstant.books}${bookId}/image?${queryParams}`, "text").pipe(
            catchError(() => of(Images.book))
        );
    }

    uploadImage(bookId: number, file: File): Observable<any> {
        const queryParams = CommonUtility.convertObjectToParams({
            httpMethod: 'PUT',
            contentType: file.type
        })
        return this.baseService.getWithResponseType<string>(`${APIConstant.books}${bookId}/image?${queryParams}`, "text").pipe(
            mergeMap((url: string) => {
                return this.baseService.put(url, file);
            })
        );
    }

    totalCount(): Observable<number> {
        return this.baseService.getWithResponseType(APIConstant.bookCount, "text");
    }
}