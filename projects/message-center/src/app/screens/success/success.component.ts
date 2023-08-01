import { Component, OnInit } from '@angular/core';
import { PaymentGatewayService } from '@message-center-core';
import { NgxSpinnerService } from 'ngx-spinner';

@Component({
  selector: 'app-success',
  templateUrl: './success.component.html',
  styleUrls: ['./success.component.scss']
})
export class SuccessComponent implements OnInit {

  txnId = null;
  mId = null;
  smsCredits = null;
  message = null;
  transactionId: string = null;
  transactionStatus = null;

  constructor(
    private paymentGateway: PaymentGatewayService,
    private spinner: NgxSpinnerService
  ) { }

  ngOnInit(): void {
    this.postPayment();
  }

  private postPayment() {
    this.transactionId = localStorage.getItem('PAYU');
    localStorage.removeItem('PAYU');
    this.spinner.show();
    this.paymentGateway.processPayment(this.transactionId).subscribe((result: any) => {
      this.smsCredits = result?.newSmsBalance;
      this.transactionStatus = result?.transactionStatus;
      if(this.transactionStatus == "Completed")
      {
          this.message = "Successfully added SMS Credits. Your new SMS balance is "+this.smsCredits+".";
      } else if(this.transactionStatus == "Eror")
      {
          this.message = "We have received your payment but there is an error while adding SMS Credits. Please contact our support @ 8712-14-8712";
      }
      this.spinner.hide();
    },
      error => {
        this.spinner.hide();
      });

  }

}
