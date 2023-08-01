import { Component, OnInit } from '@angular/core';
import { BookService, } from '@library-core';
import { Book, LookupCategory } from 'models';
import { FormGroup, FormBuilder, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { MessageService, LookupService } from 'projects/common/src/public-api';

@Component({
    templateUrl: './add-edit.component.html',
    styleUrls: ['add-edit.component.scss']
})

export class BookAddEditComponent implements OnInit {

    bookData: Book;
    bookId: number;
    frmBook: FormGroup;
    isFormSubmitted: boolean;
    isEditMode: boolean;
    lookupCategory: any = LookupCategory;
    memberTypeData: string[] = [];
    image: string;
    uploadedImage: File;

    constructor(private activatedRoute: ActivatedRoute, private router: Router, private formBuilder: FormBuilder,
        private bookService: BookService, private lookupService: LookupService, private messageService: MessageService) {
        this.createForm();
    }

    ngOnInit() {
        this.getRouteParams();
        this.getMemberTypeData();
    }

    private createForm() {
        this.frmBook = this.formBuilder.group({
            isbn: ['', [Validators.required]],
            title: ['', [Validators.required]],
            author: ['', [Validators.required]],
            category: [null, [Validators.required]],
            description: '',
            subject: null,
            language: null,
            publisher: null,
            publishedYear: null,
            edition: '',
            readingTimeInMin: [null, [Validators.min(0)]],
            supplier: null,
            memberType: [null, [Validators.required]],
            isFinable: false,
            price: [null, [Validators.min(0)]],
            pageCount: [null, [Validators.min(0)]],
            remarks: '',
            actualQty: [null, [Validators.required, Validators.min(0)]],
            availableQty: [null, [Validators.min(0)]],
            tags: null
        });
    }

    private getRouteParams() {
        this.activatedRoute.params.subscribe(param => {
            if (param["id"]) {
                this.bookId = parseInt(param["id"], 10);
                this.isEditMode = true;
                this.getBookData();
                this.getImage();
            } else {
                this.isEditMode = false;
            }
        })
    }

    private getImage() {
        this.bookService.getImage(this.bookId).subscribe(x => {
            this.image = x;
        })
    }


    private getMemberTypeData() {
        this.lookupService.lookup(LookupCategory.MemberType).subscribe(result => {
            this.memberTypeData = result;
            this.memberTypeData.unshift('All');
        })
    }

    private getBookData() {
        this.bookService.getById(this.bookId).subscribe(result => {
            this.bookData = result;
            this.setFormData();
        })
    }

    private setFormData() {
        const book = { ...this.bookData };
        book.tags = book.tags ? book.tags.split(',') : [];
        this.frmBook.patchValue(book);
    }

    cancel() {
        if (this.isEditMode) {
            this.router.navigate(['../..', 'dashboard', this.bookId], { relativeTo: this.activatedRoute });
        } else {
            this.router.navigate(['..', 'list'], { relativeTo: this.activatedRoute });
        }
    }

    private upload() {
        if (this.uploadedImage) {
            this.bookService.uploadImage(this.bookId, this.uploadedImage).subscribe(() => {
                this.cancel();
            })
        } else {
            this.cancel();
        }
    }

    private create(book: Book) {
        this.bookService.add(book).subscribe(x => {
            this.upload();
        }, (error) => {
            if (error.status === 400) {
                this.messageService.error(400,'Error', 'Error while add book')
            }
        })
    }

    private update(book: Book) {
        this.bookService.update(book.bookId, book).subscribe(x => {
            this.upload();
        }, (error) => {
            if (error.status === 400) {
                this.messageService.error(400,'Error', 'Error while update book')
            }
        })
    }

    save() {
        this.isFormSubmitted = true;
        if (this.frmBook.invalid) {
            return;
        }
        const formData = this.frmBook.value;
        const book: Book = Object.assign(this.bookData || {}, formData, {
            tags: formData.tags.length > 0 ? formData.tags.join(',') : ''
        });
        if (this.isEditMode) {
            this.update(book);
        } else {
            this.create(book);
        }
    }

    uploadedFile(file: File) {
        this.uploadedImage = file;
    }
}