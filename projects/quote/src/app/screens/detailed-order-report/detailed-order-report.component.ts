import { Component, OnInit, ViewChild } from "@angular/core";
import { NgxSpinnerService } from "ngx-spinner";
import { ExcelExportService } from "projects/common/src/public-api";
import { QuoteService } from "../../core";

@Component({
    templateUrl: './detailed-order-report.component.html',
    styleUrls: ['./detailed-order-report.component.scss']
})

export class DetailedOrderReport implements OnInit {

    showSkuWise = false;
    orderData: any = [];
    @ViewChild('myTable') table: any;

    constructor(private quoteService: QuoteService,
        private spinner: NgxSpinnerService,
        private exportService: ExcelExportService) {

    }
    ngOnInit(): void {
        this.getOrderSummaryData();
    }

    download() {
            var schoolName = sessionStorage.getItem('school');
            var reportName = "Detailed Order Report";
            if(schoolName)
            {
                reportName = schoolName+" - Detailed Order Report";
            }
        this.exportService.exportAsExcelFileUsingTableDOM('academic-kit-table', reportName);

    }

    getOrderSummaryData()
    {
        this.spinner.show();
        this.quoteService.getDetailedSummary().subscribe((response) => {
            this.spinner.hide();
            this.orderData = response;
            this.orderData.map((order) => {
                order['orderId'] = parseInt(order.orderId);
            })
            
        },(error) => {
            this.spinner.hide();
            if (error.status == 406) {
                this.orderData = [];
            }  
        })
    }

}