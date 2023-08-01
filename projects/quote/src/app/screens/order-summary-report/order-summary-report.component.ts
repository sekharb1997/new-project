import { Component, OnInit, ViewChild } from "@angular/core";
import { NgxSpinnerService } from "ngx-spinner";
import { ExcelExportService } from "projects/common/src/public-api";
import { QuoteService } from "../../core";

@Component({
    templateUrl: './order-summary-report.component.html',
    styleUrls: ['./order-summary-report.component.scss']
})

export class OrderSummaryReport implements OnInit {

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
            var reportName = "Order Summary Report";
            if(schoolName)
            {
                reportName = schoolName+" - Order Summary Report";
            }
        this.exportService.exportAsExcelFileUsingTableDOM('academic-kit-table', reportName);

    }

    getOrderSummaryData()
    {
        this.spinner.show();
        this.quoteService.getOrderSummaryV2().subscribe((response) => {
            this.spinner.hide();
            this.orderData = response;
            
        },(error) => {
            this.spinner.hide();
            if (error.status == 406) {
                this.orderData = [];
            }  
        })
    }

}