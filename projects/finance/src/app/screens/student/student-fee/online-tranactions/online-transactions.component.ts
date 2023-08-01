import { Component, OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { FinanceService } from '@finance-core';
import { Student } from 'models';



@Component({
    selector: 'online-transactions',
    templateUrl: './online-transactions.component.html',
    styleUrls: ['./online-transactions.component.scss']
  })
export class OnlineTransactionsComponent implements OnInit {

    studentProfileId: number;
    transactionData: any = [];

    constructor(private financeService : FinanceService,
                private activatedRoute : ActivatedRoute)
    {

    }

    ngOnInit(): void {

        const data: Student = this.activatedRoute.snapshot.parent.data.studentData;
        if (data) {
          this.studentProfileId = data.studentProfileId;
        }

        this.getAllPayuTransactionsByCustID();
    }

    getAllPayuTransactionsByCustID()
    {
        
        this.financeService.getAllPayuTransactionsByCustID(this.studentProfileId).subscribe(response => {
            this.transactionData = response;
        })
    }
}

