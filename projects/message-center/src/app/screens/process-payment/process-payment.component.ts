import { Component, OnInit } from '@angular/core';
import { PaymentGatewayService } from '@message-center-core';
import { NgxSpinnerService } from 'ngx-spinner';
import { Router } from "@angular/router";

@Component({
  selector: 'app-process-payment',
  templateUrl: './process-payment.component.html',
  styleUrls: ['./process-payment.component.scss']
})
export class ProcessPaymentComponent implements OnInit {

  constructor(
    private paymentGateway: PaymentGatewayService,
    private spinner: NgxSpinnerService,
    private router: Router,
  ) { }

  ngOnInit(): void {
    this.spinner.show();
    this.postPayment();
  }

  private postPayment() {
    const data = localStorage.getItem('PAYU');
    console.log(' PAYU '+data);
    //localStorage.removeItem('PAYU');
   
    this.paymentGateway.processPayment(data).subscribe((result: any) => {
      if(result?.transactionStatus == 'Success')
      {
        this.spinner.show();
          this.router.navigateByUrl("/recharge-success", {
            preserveQueryParams: false,
        });
      }
      else
      {
        this.spinner.show();
        this.router.navigateByUrl("/recharge-failure", {
          preserveQueryParams: false,
      });
      }
    },
      error => {
       
      });

  }

}
