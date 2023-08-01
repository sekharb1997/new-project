import { Component, OnInit } from '@angular/core';
import { PaymentGatewayService } from '@message-center-core';
import { NgxSpinnerService } from 'ngx-spinner';

@Component({
  selector: 'app-failure',
  templateUrl: './failure.component.html',
  styleUrls: ['./failure.component.scss']
})
export class FailureComponent implements OnInit {

  constructor(
    private paymentGateway: PaymentGatewayService,
    private spinner: NgxSpinnerService
  ) { }

  ngOnInit(): void {
    this.postPayment();
  }

  private postPayment() {
    const data = localStorage.getItem('PAYU');
    localStorage.removeItem('PAYU');
    this.spinner.show();
    this.paymentGateway.processPayment(data).subscribe((result) => {
      this.spinner.hide();
    },
      error => {
        this.spinner.hide();
      });

  }

}
