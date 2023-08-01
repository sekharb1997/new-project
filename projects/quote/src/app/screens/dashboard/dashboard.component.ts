import { Component, OnInit, ViewChild } from "@angular/core";
import { NgxSpinnerService } from "ngx-spinner";
import { ExcelExportService } from "projects/common/src/public-api";
import { QuoteService } from "../../core";

@Component({
    templateUrl: './dashboard.component.html',
    styleUrls: ['./dashboard.component.scss']
})

export class DashboardComponent implements OnInit {

    showSkuWise = false;
    colors = ["#1E55D3", "#BA7337", "#250852", "#1E5502", "#BA7337", "#510852", "#C8CEFF", "#E5C3FB", "#FFB2E5", "#FFB2B7", "#E2C7C7", "#E2C7C7", "#FFCFCF",
        "#77bbff", "#FFE9B2", "#C6F2D5", "#C6F2D5", "#C0F0E8", "#B2ECFF", "#C8CEFF", "#E5C3FB", "#FFB2E5", "#FFB2B7", "#E2C7C7", "#E2C7C7", "#FFCFCF",
    ];
    orderData: any = [];
    @ViewChild('myTable') table: any;
    completed: any = 0;
    ordered: any = 0;
    processing: any =0;
    partiallyShipped: any =0;


    constructor(private quoteService: QuoteService,
        private spinner: NgxSpinnerService,
        private exportService: ExcelExportService,) {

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
           
            this.orderData = response;
        this.orderData.forEach(order => {
            console.log(JSON.stringify(order))
                this.ordered = this.ordered + order.totalOrdered;
                this.completed = this.completed + order.totalCompleted;
                this.processing = this.processing + order.totalProcessing;
                this.partiallyShipped = this.partiallyShipped + order.totalPartiallyShipped;
        });
        this.spinner.hide();
        

        },(error) => {
            this.spinner.hide();
            if (error.status == 406) {
                this.orderData = [];
            }  
        })
    }

}