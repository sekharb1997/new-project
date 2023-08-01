import { Component, OnInit, Input } from "@angular/core";
import { QuoteService } from "../../../core";


@Component({
    selector: 'processed-orders',
    templateUrl: './processed-orders.component.html',
    styleUrls: ['./processed-orders.component.scss']
})

export class ProcessedOrdersComponent implements OnInit {
    @Input()
    productType: any;
    isOpen = false;
    orders: any = [];
    supplierDetails: any = [];
    constructor(private quoteService: QuoteService) {

    }

    ngOnInit(): void {

        this.getProcessedDetails();
    }

    ngOnChanges(): void {
        this.selectedProduct();
    }

    selectedProduct() {

        this.getProcessedDetails();
    }

    onAccordianClick(order) {
        
        order.isOpen = !order.isOpen;;
        this.quoteService.getOrderedQuotationsbySupplier(this.productType, order?.orderId).subscribe((response) => {
            this.supplierDetails = response;
        }
        ,(error) => {

            this.supplierDetails = [];
        });
    }

    getProcessedDetails() {
        this.quoteService.getProcessedDetails(this.productType).subscribe((response) => {
            this.orders = response;

        },
            (error) => {
                if (error.status == 406) {
                    this.orders = [];
                }
            });
    }

}