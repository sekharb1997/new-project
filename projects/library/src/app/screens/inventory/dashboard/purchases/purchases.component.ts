import { Component, OnInit, Input, Output, EventEmitter } from '@angular/core';
import { Transaction, Purchase } from 'models';
import { PurchaseService } from '@library-core';
import { BsModalRef, BsModalService } from 'ngx-bootstrap/modal';
import { AddEditPurchasePopupComponent } from '../../add-edit-purchase-popup/add-edit-purchase-popup.component';
import { ExcelExportService } from 'projects/common/src/public-api';
import { ToastrService } from 'ngx-toastr';

@Component({
    selector: 'book-dashboard-purchases',
    templateUrl: './purchases.component.html',
    styleUrls: ['purchases.component.scss']
})

export class BookDashboardPurchasesComponent implements OnInit {

    @Input()
    bookId: number;

    @Output()
    updatePurchases: EventEmitter<void> = new EventEmitter();

    purchaseData: Purchase[];
    loading: boolean;
    purchaseModalRef: BsModalRef;

    constructor(private modalService: BsModalService, private purchaseService: PurchaseService,
        private excelExportService: ExcelExportService,private toastr: ToastrService) {
    }

    ngOnInit() {
        this.getPurchaseData();
    }

    getPurchaseData() {
        this.loading = true;
        this.purchaseService.book(this.bookId).subscribe(x => {
            this.purchaseData = x.map((item, index) => {
                const t = item;
                t.index = index;
                return t;
            });
            this.loading = false;
        }, () => {
            this.loading = false;
        })
    }

    deletePurchase(item: Transaction) {
        this.purchaseService.remove(item.id).subscribe(() => {
            this.toastr.success('Request has been submitted successfully.','Success');
            this.getPurchaseData();
            this.updatePurchases.emit();
        })
    }

    download() {
        const data: any[] = this.purchaseData.map(x => {
            const temp = {
                "Sr No": x.index + 1,
                "Purchase Date": x.purchaseDate,
                "Supplier": x.supplier,
                "Quantity": x.quantity,
                "Price": x.price,
                "Remarks": x.remarks
            };
            return temp;
        })
        this.excelExportService.exportAsExcelFile(data, "Purchase");
    }

    editPurchase(item: Purchase) {
        const initialState = {
            purchase: { ...item },
            isEditMode: true
        };
        this.purchaseModalRef = this.modalService.show(AddEditPurchasePopupComponent, { initialState });
        this.purchaseModalRef.content.onClose.subscribe(result => {
            if (result) {
                this.getPurchaseData();
                this.updatePurchases.emit();
            }
        })
    }

    addPurchase() {
        const initialState = {
            purchase: {
                bookBasicInfo: {
                    bookId: this.bookId
                }
            }
        };
        this.purchaseModalRef = this.modalService.show(AddEditPurchasePopupComponent, { initialState });
        this.purchaseModalRef.content.onClose.subscribe(result => {
            if (result) {
                this.getPurchaseData();
                this.updatePurchases.emit();
            }
        })
    }

}
