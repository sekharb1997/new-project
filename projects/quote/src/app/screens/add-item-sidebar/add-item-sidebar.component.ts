import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';

import { BsModalRef } from 'ngx-bootstrap/modal';
import { Subject } from 'rxjs/internal/Subject';
import { Catergory, QuoteService } from '../../core';
import { ToastrService } from 'ngx-toastr';
import { LookupCategory } from 'models';
import { AddTextbookComponent } from './add-textbook/add-textbook.component';
import { AddPublisherComponent } from './add-publisher/add-publisher.component';

@Component({
    selector: 'add-item-sidebar',
    templateUrl: './add-item-sidebar.component.html',
    styleUrls: ['add-item-sidebar.component.scss']
})

export class AddItemSidebar implements OnInit {

    subjectsList: any = [];
    isFormSubmitted: boolean;
    isEditForm: any;
    selectedSubjectId: any;
    selectedCourse: any;
    addItemForm: FormGroup;
    textbookDetails: any = [];
    publisherPreferenesList: any = [];
    selectedTextbook: any;
    productType: any;
    noteBookRulingPreferences: unknown;
    noteBookBrands: unknown;
    noteBookPagesCount: unknown;
    noteBookPageSize: unknown;
    notebooks: any;
    notebookDetails: any = [];
    stationeryItems: any;
    stationeryProductDetails: unknown;
    stationeryBrands: unknown;
    onClose: Subject<boolean> = new Subject();
    inputData: any;
    isEditMode: any;
    selectedItem: any;
    notebookType: any;
    stationeryItemType: any;
    maxSchoolDiscount: any;
    showExceedError: boolean;
    showSpError: boolean;
    noProductMsg: boolean = false;
    selectedStationeryProduct: any = [];
    selectedTextBook: any = [];
    isSubmitted: any = false;
    notebookProductDetails: any = [];
    showDiscountError: boolean = false;
    showQuantityError: boolean = false;
    showDiscountValueError: boolean = false;
    lookupCategory: any = LookupCategory;
    AddTextbookComponent = AddTextbookComponent;
    AddPublisherComponent = AddPublisherComponent;

    constructor(private formBuilder: FormBuilder,
        private quoteService: QuoteService,
        private bsModalRef: BsModalRef,
        private toaster: ToastrService) {
    }

    ngOnInit(): void {
        
        
        this.createForm();

        if (this.productType == "Textbooks") {
            if (this.productType == 'Textbooks') {
                this.quoteService.getPreferencesByCategory(this.selectedCourse?.courseName).subscribe((response) => {
                    this.subjectsList = response;
                })
            }
            this.getPreferedPublishers();
        }
        if (this.productType == "Notebooks") {
            this.getNotebookTypePreferences();
            this.getNoteBookBrandPreferences();
            this.getNoteBookPagesCount();
            this.getNoteBookSizes();
        }
        if (this.productType == "Stationery") {
            this.getStationeryItems();
            this.getStationeryBrands();
        }
        if (this.isEditMode) {
            this.setFormData();
        }

    }

    private createForm() {
        console.log(this.selectedSubjectId);
        this.addItemForm = this.formBuilder.group({
            subjectId: [this.selectedSubjectId, [Validators.required]],
            publisherName: [null, [Validators.required]],
            textbookName: [null, [Validators.required]],
            //id: [null, [Validators.required]],
            mrp: [null, [Validators.required]],
            studentDiscount: [null, [Validators.required]],
            aksharProposedDiscount: [null,[Validators.required]],
            notebookType: [this.notebookType, [Validators.required]],
            brand: [null, [Validators.required]],
            pages: [null, [Validators.required]],
            quantity: [1, [Validators.min(0), Validators.required]],
            size: [null, [Validators.required]],
            itemType: [this.stationeryItemType, [Validators.required]],
            productName: [null, [Validators.required]],
            notebookName: [null, [Validators.required]],
        });
    }

    private setFormData() {


        if (this.productType == "Textbooks") {
            this.selectedTextBook['maxSchoolDiscount'] = this.selectedItem?.maxSchoolDiscount;
            this.selectedTextBook['aksharDiscount'] = this.selectedItem?.aksharDiscount;
            this.selectedTextBook['supplierName'] = this.selectedItem?.supplierName;
            this.selectedTextBook['quoteStatus'] = this.selectedItem?.quoteStatus;
            this.selectedTextBook['sku'] = this.selectedItem?.sku;
        }
        if (this.productType == "Notebooks") {
            this.addItemForm.get('notebookType').setValue(this.selectedItem?.notebookType);
            this.addItemForm.get('brand').setValue(this.selectedItem?.brand);
            this.addItemForm.get('size').setValue(this.selectedItem?.size);
            this.addItemForm.get('pages').setValue(this.selectedItem?.pages);
            this.addItemForm.get('notebookName').setValue(this.selectedItem?.sku);
            this.notebookDetails['maxSchoolDiscount'] = this.selectedItem?.maxSchoolDiscount;
            this.notebookDetails['aksharDiscount'] = this.selectedItem?.aksharDiscount;
            this.notebookDetails['supplierName'] = this.selectedItem?.supplierName;
            this.notebookDetails['notebookName'] = this.selectedItem?.sku;
            this.notebookDetails['quoteStatus'] = this.selectedItem?.quoteStatus;
            this.notebookDetails['sku'] = this.selectedItem?.sku;
        }
        if (this.productType == "Stationery") {
            this.addItemForm.get('mrp').setValue(this.selectedItem?.mrp);
            //this.addItemForm.get('studentDiscount').setValue(this.selectedItem?.mrp);
            this.selectedStationeryProduct['sku'] = this.selectedItem?.sku;
            this.selectedStationeryProduct['maxSchoolDiscount'] = this.selectedItem?.maxSchoolDiscount;
            this.selectedStationeryProduct['aksharDiscount'] = this.selectedItem?.aksharDiscount;
            this.selectedStationeryProduct['supplierName'] = this.selectedItem?.supplierName;
            this.selectedStationeryProduct['quoteStatus'] = this.selectedItem?.quoteStatus;
        }
        this.addItemForm.patchValue(this.selectedItem);
    }

    getPreferedPublishers() {
        this.quoteService.getPreferedPublishers(Catergory.Publisher).subscribe((response:any) => {

            response = response.map(e=>({...e,key:e.id,value:e.name}));

            this.publisherPreferenesList = response;
        }, (error) => {
            if (error.status == 406) {
                this.publisherPreferenesList = [];
            }
        });
    }

    getTextBooksDetails() {
        this.noProductMsg = false;
        this.addItemForm.get('textbookName').setValue('');
        //this.addItemForm.get('id').setValue('');
        const selectedPublisher = this.addItemForm.get('publisherName').value;

        const subject = this.subjectsList.filter(sub => {
            return sub.preferenceId === this.addItemForm.get('subjectId').value
        });

        const subjectName = subject[0]?.preferenceName;
        const courseName = this.selectedCourse.courseName;

        if (selectedPublisher && subjectName && courseName) {
            this.quoteService.getTextbookDetails(courseName, subjectName, selectedPublisher).subscribe((response:any) => {
                
                response = response.map(e=>({...e,key:e.id,value:e.textbookName+" ("+e.sku+")"}));

                this.textbookDetails = response;

            }, (error) => {
                if (error.status == 406) {
                    this.textbookDetails = [];
                    this.addItemForm.get('mrp').setValue('');
                    this.addItemForm.get('studentDiscount').setValue('');
                    this.maxSchoolDiscount = '';
                    this.addItemForm.get('textbookName').setValue('');
                    //this.addItemForm.get('id').setValue('');
                }
            });
        }
        else {

        }
    }

    close() {
        this.bsModalRef.hide();
    }


    saveClose() {
        this.onClose.next(true);
        this.bsModalRef.hide();
    }
    selectedTextBooks(textbook) {
        //console.log('textbook',textbook)
        this.selectedTextBook = this.textbookDetails.find(e=>e.textbookName+" ("+e.sku+")" == textbook)//textbook;

        this.addItemForm.get('mrp').setValue(this.selectedTextBook['mrp']);
        //this.addItemForm.get('textbookName').setValue(this.selectedTextBook['textbookName']);
        //this.addItemForm.get('studentDiscount').setValue(this.selectedTextBook['mrp']);
        this.maxSchoolDiscount = this.selectedTextBook['maxSchoolDiscount'];
    }

    submit() {
        console.log(" --> submit ");
        this.isFormSubmitted = true;
        this.isSubmitted = true;
        if (this.productType === 'Textbooks') {
            this.validateDiscount();
            if (!this.addItemForm.value.subjectId || !this.addItemForm.value.publisherName ||
                !this.addItemForm.value.textbookName || !this.addItemForm.value.mrp || 
                !this.isNumberExist(this.addItemForm.value.studentDiscount) || !this.isNumberExist(this.addItemForm.value.aksharProposedDiscount)
                
                ){

                this.isSubmitted = false;
                return;
            }
            
            if (!this.showExceedError && !this.showSpError) {

                const subject = this.subjectsList.filter(sub => sub.preferenceId === this.addItemForm.get('subjectId').value);
                const subjectName = subject[0]?.preferenceName;
                const publisherId = this.getPublisherId();
                const textbookQuotation = {
                    productId:this.selectedTextBook.id,
                    publisherName: this.addItemForm.get('publisherName').value,
                    publisherId: publisherId,
                    sku: this.selectedTextBook['sku'],
                    subjectId: this.addItemForm.get('subjectId').value,
                    subjectName: subjectName,
                    courseId: this.selectedCourse.courseId,
                    courseName: this.selectedCourse.courseName,
                    //id: this.addItemForm.get('id').value,
                    textbookName: this.addItemForm.get('textbookName').value,
                    maxSchoolDiscount: this.selectedTextBook['maxSchoolDiscount'],
                    aksharDiscount: this.selectedTextBook['aksharDiscount'],
                    supplierName: this.selectedTextBook['supplierName'],
                    quoteStatus: this.selectedTextBook['quoteStatus'],
                    //textBookName: this.selectedTextBook['textBookName'],
                    aksharProposedDiscount: this.addItemForm.get('aksharProposedDiscount').value,
                    studentDiscount: this.addItemForm.get('studentDiscount').value,
                    mrp: this.addItemForm.get('mrp').value,
                    sellingPrice: this.addItemForm.get('mrp').value
                };

                textbookQuotation.sellingPrice = this.getSellingPrice(Number(textbookQuotation?.mrp), Number(textbookQuotation?.studentDiscount), Number(textbookQuotation?.aksharProposedDiscount));

                if (!this.isEditMode) {
                    this.quoteService.addTextBookQuotation(textbookQuotation).subscribe((response) => {
                        this.onClose.next(true);
                        this.bsModalRef.hide();
                    });
                }
                else {
                    textbookQuotation['id'] = this.selectedItem.id;
                    this.quoteService.updateTextBookQuotation(textbookQuotation).subscribe((response) => {
                        this.onClose.next(true);
                        this.bsModalRef.hide();
                    }, (error) => this.toaster.error("There are some server side issue"));
                }
            }
        }
        if (this.productType === 'Notebooks') {
            console.log("--> Notebooks "+this.addItemForm.value.aksharProposedDiscount)
            console.log(" -- > value  "+JSON.stringify(this.addItemForm.value));
            this.validateDiscount();
            if (!this.addItemForm.value.notebookType || !this.addItemForm.value.brand || !this.addItemForm.value.notebookName ||
                !this.addItemForm.value.size || !this.addItemForm.value.pages || !this.addItemForm.value.mrp ||
                !this.addItemForm.value.quantity || !this.isNumberExist(this.addItemForm.value.studentDiscount) || !this.isNumberExist(this.addItemForm.value.aksharProposedDiscount)
                ){
                    console.log(" -- > false  "); 
                this.isSubmitted = false;
                return;
            }
            
            if (!this.showExceedError && !this.showSpError) {
                const NotebookQuotation = {
                    sku: this.notebookDetails['sku'],
                    courseId: this.selectedCourse.courseId,
                    courseName: this.selectedCourse.courseName,
                    maxSchoolDiscount: this.notebookDetails['maxSchoolDiscount'],
                    aksharDiscount: this.notebookDetails['aksharDiscount'],
                    aksharProposedDiscount: this.addItemForm.get('aksharProposedDiscount').value,
                    studentDiscount: this.addItemForm.get('studentDiscount').value,
                    size: this.addItemForm.get('size').value,
                    mrp: this.addItemForm.get('mrp').value,
                    pages: this.addItemForm.get('pages').value,
                    notebookType: this.addItemForm.get('notebookType').value,
                    quantity: this.addItemForm.get('quantity').value,
                    brand: this.addItemForm.get('brand').value,
                    supplierName: this.notebookDetails['supplierName'],
                    quoteStatus: this.notebookDetails['quoteStatus'],
                    sellingPrice: this.addItemForm.get('mrp').value
                };
                NotebookQuotation.sellingPrice = this.getSellingPrice(Number(NotebookQuotation?.mrp), Number(NotebookQuotation?.studentDiscount), Number(NotebookQuotation?.aksharProposedDiscount));
                if (!this.isEditMode) {
                    this.quoteService.addNoteBookQuotation(NotebookQuotation).subscribe((response) => {
                        this.onClose.next(true);
                        this.bsModalRef.hide();
                    })
                }
                else {
                    NotebookQuotation['id'] = this.selectedItem.id;
                    this.quoteService.updateNoteBookQuotation(NotebookQuotation).subscribe((response) => {
                        this.onClose.next(true);
                        this.bsModalRef.hide();
                    }, (error) => this.toaster.error("There are some server side issue"));
                }
            }
        }
        if (this.productType === 'Stationery') {
            this.validateDiscount();
            if (!this.addItemForm.value.itemType || !this.addItemForm.value.brand ||
                !this.addItemForm.value.productName ||
                !this.addItemForm.value.quantity || !this.isNumberExist(this.addItemForm.value.studentDiscount)  || !this.isNumberExist(this.addItemForm.value.aksharProposedDiscount)
                ){

                this.isSubmitted = false;
                return;
            }

            
            if (!this.showExceedError && !this.showSpError) {

                const stationeryProduct = {
                    sku: this.selectedStationeryProduct['sku'],
                    courseId: this.selectedCourse.courseId,
                    courseName: this.selectedCourse.courseName,
                    maxSchoolDiscount: this.selectedStationeryProduct['maxSchoolDiscount'],
                    aksharDiscount: this.selectedStationeryProduct['aksharDiscount'],
                    aksharProposedDiscount: this.addItemForm.get('aksharProposedDiscount').value,
                    studentDiscount: this.addItemForm.get('studentDiscount').value,
                    mrp: this.addItemForm.get('mrp').value,
                    itemType: this.addItemForm.get('itemType').value,
                    quantity: this.addItemForm.get('quantity').value,
                    brand: this.addItemForm.get('brand').value,
                    productName: this.addItemForm.get('productName').value,
                    supplierName: this.selectedStationeryProduct['supplierName'],
                    quoteStatus: this.selectedStationeryProduct['quoteStatus'],
                    sellingPrice: this.addItemForm.get('mrp').value
                }
                stationeryProduct.sellingPrice = this.getSellingPrice(Number(stationeryProduct?.mrp), Number(stationeryProduct?.studentDiscount), Number(stationeryProduct?.aksharProposedDiscount));
                if (!this.isEditMode) {
                    this.quoteService.addStationeryQuotation(stationeryProduct).subscribe((response) => {
                        this.onClose.next(true);
                        this.bsModalRef.hide();
                    })
                }
                else {
                    stationeryProduct['id'] = this.selectedItem.id;
                    this.quoteService.updateStationeryQuotation(stationeryProduct).subscribe((response) => {
                        this.onClose.next(true);
                        this.bsModalRef.hide();
                    }, (error) => this.toaster.error("There are some server side issue"));
                }
            }
        }
    }

    private getSellingPrice(mrp, studentDiscount, aksharProposedDiscount) {
        if (studentDiscount || aksharProposedDiscount) {
            const totalDiscount = studentDiscount + aksharProposedDiscount;
            return mrp - (Number(mrp * totalDiscount) / 100);
        }
        return mrp;
    }

    getNoteBookRulingType() {
        this.quoteService.getPreferencesByCategory(Catergory.NoteBooK).subscribe((response) => {

            this.noteBookRulingPreferences = response;
        }, (error) => {
            if (error.status == 406) {
                this.noteBookRulingPreferences = [];
                this.selectedItem = {};
            }
        });
    }

    getNotebookTypePreferences() {
        this.quoteService.getAllPreferencesByCategory(Catergory.NotebookType).subscribe((response) => {
            this.notebooks = response;

        }, (error) => {
            if (error.status == 406) {
                this.notebooks = [];
                this.selectedItem = {};
            }
        });
    };

    getNoteBookBrandPreferences() {
        this.quoteService.getAllPreferencesByCategory(Catergory.Notebook_Brand).subscribe((response) => {
            this.noteBookBrands = response;
        }, (error) => {
            if (error.status == 406) {
                this.noteBookBrands = [];
                this.selectedItem = {};
            }
        });
    }

    getNoteBookPagesCount() {
        this.quoteService.getNotebooksPageCount().subscribe((response) => {
            this.noteBookPagesCount = response;
        }, (error) => {
            if (error.status == 406) {
                this.noteBookPagesCount = [];
                this.selectedItem = {};
            }
        });
    }

    getNoteBookSizes() {
        this.quoteService.getNotebookSizes().subscribe((response) => {
            this.noteBookPageSize = response;
        }, (error) => {
            if (error.status == 406) {
                this.noteBookPageSize = [];
                this.selectedItem = {};
            }
        });
    }

    getNotebookDetails() {
        this.noProductMsg = false;
        const selectedPageCount = this.addItemForm.get('pages').value;
        const selectedSize = this.addItemForm.get('size').value;
        const selectedBrand = this.addItemForm.get('brand').value;
        const selectedRuling = this.addItemForm.get('notebookType').value;

        if (selectedPageCount && selectedSize && selectedBrand && selectedRuling) {
            this.quoteService.getAllNoteBookDetails(selectedPageCount, selectedRuling, selectedSize, selectedBrand).subscribe((response) => {
                this.noProductMsg = false;

                this.notebookProductDetails = response;

            }, (error) => {
                if (error.status == 406) {
                    this.noProductMsg = true;
                    this.notebookProductDetails = [];
                    this.notebookDetails = [];
                    this.selectedItem = {};
                    this.addItemForm.get('mrp').setValue('');
                    this.addItemForm.get('studentDiscount').setValue('');
                    this.maxSchoolDiscount = '';
                   // this.addItemForm.get('sku').setValue('');
                }
            });

        }
    }

    getStationeryItems() {
        this.noProductMsg = false;
        this.quoteService.getAllPreferencesByCategory(Catergory.Stationery_Item).subscribe((response) => {
            this.noProductMsg = false;
            this.stationeryItems = response;

        }, (error) => {
            if (error.status == 406) {
                this.noProductMsg = true;
                this.stationeryItems = [];
                this.selectedItem = {};
                this.addItemForm.get('mrp').setValue('');
                this.addItemForm.get('studentDiscount').setValue('');
                this.maxSchoolDiscount = '';
                this.addItemForm.get('sku').setValue('');
            }
        });
    }

    getStationeryBrands() {
        this.quoteService.getAllPreferencesByCategory(Catergory.Stationery_Brand).subscribe((response) => {
            this.stationeryBrands = response;
        }, (error) => {
            if (error.status == 406) {
                this.stationeryBrands = [];
                this.selectedItem = {};
            }
        });
    }

    getAllStationeryDetails() {
        const item = this.addItemForm.get('itemType').value;
        const brand = this.addItemForm.get('brand').value;

        this.quoteService.getAllStationeryDetails(item, brand).subscribe((response) => {
            this.stationeryProductDetails = response;
        }, (error) => {
            if (error.status == 406) {
                this.stationeryProductDetails = [];
                this.selectedItem = {};
                this.addItemForm.get('mrp').setValue('');
                this.addItemForm.get('studentDiscount').setValue('');
                this.maxSchoolDiscount = '';
                this.addItemForm.get('sku').setValue('');
            }
        });
    }

    selectedStationery(product) {
        this.selectedStationeryProduct = product;
        const mrp = product.mrp;
        this.addItemForm.get('mrp').setValue(mrp);
        //this.addItemForm.get('studentDiscount').setValue(mrp);

    }

    selectedNotebook(notebook) {
        this.notebookDetails = notebook;
        const mrp = notebook.mrp;
        this.addItemForm.get('mrp').setValue(mrp);
        //this.addItemForm.get('studentDiscount').setValue(mrp);

    }


    validateDiscount() {

        let maxSchoolDiscount;
        let aksharDiscount;
        if (this.productType === 'Textbooks') {
            if (this.selectedTextBook) {
                maxSchoolDiscount = this.selectedTextBook['maxSchoolDiscount'];
                aksharDiscount = this.selectedTextBook['aksharDiscount'];
            }
        }
        if (this.productType === 'Notebooks') {

            if (this.notebookDetails) {
                maxSchoolDiscount = this.notebookDetails['maxSchoolDiscount'];
                aksharDiscount = this.notebookDetails['aksharDiscount'];
            }
        }
        if (this.productType === 'Stationery') {

            if (this.selectedStationeryProduct) {
                maxSchoolDiscount = this.selectedStationeryProduct['maxSchoolDiscount'];
                aksharDiscount = this.selectedStationeryProduct['aksharDiscount'];
            }
        }
        const inputDiscount = this.addItemForm.get('aksharProposedDiscount').value;

        if(inputDiscount == '' || inputDiscount == ' ')
        {
            this.isSubmitted = false; 
            this.showDiscountError = true;
        }
        else
        {
            this.showDiscountError = false;
        }
        // if(inputDiscount <0)
        // {
        //     this.isSubmitted = false; 
        //     this.showDiscountValueError = true;
        // }
        // else
        // {
        //     this.showDiscountValueError = false;
        // }

        if (inputDiscount > maxSchoolDiscount) {
            this.showExceedError = true;
            this.isSubmitted = false;
        }
        else {
            this.showExceedError = false;
        }

        const studentDiscount = this.addItemForm.get('studentDiscount').value;
        //const mrp = this.addItemForm.get('mrp').value;


        if (studentDiscount > aksharDiscount) {
            this.showSpError = true;
            this.isSubmitted = false;
        }
        else {
            this.showSpError = false;
        }

    }

    getPublisherId()
    {
        if(this.publisherPreferenesList)
        {
            const preferenceId = this.publisherPreferenesList.filter(pref => pref.name = this.addItemForm.get('publisherName').value);
            return preferenceId[0].id;
        }
    }

    isNumberExist(num) {
        if (num || num == 0) {
            return true;
        }
        return false;
    }
}