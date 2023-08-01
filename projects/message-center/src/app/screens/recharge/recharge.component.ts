import { Component, OnInit } from '@angular/core';
import { PaymentGatewayService } from '@message-center-core';
import { School } from 'models';
import { NgxSpinnerService } from 'ngx-spinner';
import { NotificationService } from '../../core/service/notification.service';

@Component({
  selector: 'app-recharge',
  templateUrl: './recharge.component.html',
  styleUrls: ['./recharge.component.scss']
})
export class RechargeComponent implements OnInit {

  packages: any[] = [];
  selectedPackage: any = null;
  schoolProfile: School = null;
  paymentProperties: any = null;

  constructor(
    private notificationService: NotificationService,
    private paymentGateway: PaymentGatewayService,
    private spinner: NgxSpinnerService
  ) { }

  ngOnInit(): void {
    this.getSMSPackages();
    this.getSchoolProfile();
  }

  private getSMSPackages() {
    this.spinner.show();
    this.notificationService.getSMSPackages().subscribe((packages: any[]) => {
      if (packages.length > 0) {
        this.packages = packages;
      } else {
        this.packages = [];
      }
      this.spinner.hide();
    },
      error => {
        this.packages = [];
        this.spinner.hide();
      });
  }

  getaccordianClass(i) {
    return `panel-accordion-${(i + 1) % 9}`;
  }

  makePayment() {
    if (this.selectedPackage && this.schoolProfile) {
      const body = {
        gateway: "PayU",
        custId: "9175",
        custName: this.schoolProfile.schoolName,
        custEmail: this.schoolProfile.emailAddress1,
        custMobile: this.schoolProfile.phoneNumber1,
        product: "BULK_SMS",
        amount: this.selectedPackage?.packagePrice,
        smsCount: Number(this.selectedPackage?.smsCount)
      };
      this.spinner.show();
      this.notificationService.getRedirectProperties(body).subscribe((paymentProperties: any) => {
        console.log('paymentProperties'+paymentProperties.toString())
        if (paymentProperties) {
          sessionStorage.setItem('PAYU', paymentProperties?.ORDER_ID);
          this.paymentProperties = paymentProperties;
          this.hitGateWay(this.paymentProperties);
        } else {
          this.paymentProperties = null;
        }
        this.spinner.hide();
      },
        error => {
          this.paymentProperties = null;
          this.spinner.hide();
        });
    }
  }

  selectPackage(i) {
    this.selectedPackage = this.packages[i];
  }

  private getSchoolProfile() {
    this.spinner.show();
    this.notificationService.getSchoolProfile().subscribe((profile: School) => {
      if (profile) {
        this.schoolProfile = profile;
      } else {
        this.schoolProfile = null;
      }
      this.spinner.hide();
    },
      error => {
        this.schoolProfile = null;
        this.spinner.hide();
      });
  }

  private hitGateWay(Data: any) {
    //   var reqData = {
    //     key: Data.KEY,
    //     txnid: Data.ORDER_ID,
    //     amount: Data.TXN_AMOUNT,
    //     productinfo: Data.PRODUCT_INFO,
    //     firstname: Data.CUST_NAME,
    //     email: Data.EMAIL,
    //     phone: Data.MOBILE_NO,
    //     surl: Data.URL,
    //     furl: Data.URL,
    //     hash: Data.CHECKSUMHASH
    // }
    this.spinner.show();
    this.notificationService.hitGateWay(Data).subscribe(() => {
      this.spinner.hide();
    },
      error => {
        this.spinner.hide();
      });

  }

  getParam(name) {
    name = name.replace(/[\[]/, "\\[").replace(/[\]]/, "\\]");
    var regexS = "[\\?&]" + name + "=([^&#]*)";
    var regex = new RegExp(regexS);
    var results = regex.exec(window.location.href);
    if (results == null) return "";
    else return results[1];
  }

}
