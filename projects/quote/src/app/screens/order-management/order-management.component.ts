import { Component, OnInit, ViewChild, Output, EventEmitter } from "@angular/core"
import { TabsetComponent } from "ngx-bootstrap/tabs";
import { QuoteService } from "../../core";
import { ProcessedOrdersComponent } from "./processed-orders/processed-orders.component";


@Component({
    selector: 'order-management',
    templateUrl: './order-management.component.html',
    styleUrls: ['./order-management.component.scss']
})

export class OrderManagementComponent implements OnInit {
    products: any = ['Textbooks', 'Notebooks', 'Stationery'];
    productType: any = 'Textbooks';
    suppliers: any = [];
    supplierDetails: any = [];
    @Output()
    changeProductType: EventEmitter<Record<string, any>> = new EventEmitter();

    @ViewChild('tabs', { static: true }) tabs: TabsetComponent;
    @ViewChild(ProcessedOrdersComponent, { static: true }) processedOrdersComponent: ProcessedOrdersComponent;
    constructor(private quoteService: QuoteService) {

    }

    ngOnInit(): void {

    }

    selectedProduct() {

        this.changeProductType.emit({
            productType: this.productType,
        })

    }


    setTab(index: number) {
        this.tabs.tabs[index].active = true;
    }

    placedOrder() {
        this.processedOrdersComponent.getProcessedDetails();
    }
}