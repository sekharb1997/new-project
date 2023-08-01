import { Component, OnInit } from '@angular/core';
import { FinanceService } from '@finance-core';
import { NgxSpinnerService } from 'ngx-spinner';
import { NguCarouselConfig } from "@ngu/carousel";
import { RoleService } from 'projects/common/src/lib';
import { DateUtility } from "projects/common/src/public-api";
import _ from 'lodash';

@Component({
  selector: 'app-dashboard',
  templateUrl: './dashboard.component.html',
  styleUrls: ['./dashboard.component.scss']
})
export class DashboardComponent implements OnInit {

  constructor(private financeService: FinanceService,
    private roleService: RoleService,
    private spinner: NgxSpinnerService) { }

  feeSummaryList: any[];
  feeDueSummaryList: any[];
  feeHeadWiseSummaryList: any[];
  expenseSummaryList: any[];
  purchaseAmount: any;
  purchaseDueAmount: any;
  currentWeekSummaryList: any[];
  dateWiseSummaryList: any[];
  colorScheme = {
    domain: ['#5AA454', '#A10A28', '#C7B42C', '#AAAAAA']
  };
  colorScheme1 = {
    domain: ['#9D96FF']
  };
  colorScheme2 = {
    domain: ['#e46e6a']
  };
  randomColourScheme = { domain: [] };
  randomColourSchemeForAll = { domain: [] };
  colour: any;

  currAcademicYear: any;
  view: any[] = [700, 400];
  view1: any[] = [250, 200];

  public carouselTile: NguCarouselConfig = {
    grid: { xs: 1, sm: 1, md: 2, lg: 4, all: 0 },
    slide: 1,
    speed: 250,
    point: {
      visible: true
    },
    load: 2,
    velocity: 0,
    touch: true,
    easing: 'cubic-bezier(0, 0, 0.2, 1)'
  };
  public carouselTileLine: NguCarouselConfig = {
    grid: { xs: 1, sm: 1, md: 2, lg: 4, all: 0 },
    slide: 1,
    speed: 250,
    point: {
      visible: true
    },
    load: 1,
    velocity: 0,
    touch: true,
    easing: 'cubic-bezier(0, 0, 0.2, 1)'
  };

  // options
  showXAxis: boolean = true;
  showYAxis: boolean = true;
  gradient: boolean = true;
  showLegend: boolean = true;
  showXAxisLabel: boolean = false;
  showYAxisLabel: boolean = false;
  showLabels: boolean = true;
  isDoughnut: boolean = true;
  legendPosition: string = 'below';

  ngOnInit(): void {
    this.getCurrentAcademicYear();
    this.getFeeSummaryByDueDate();
    this.getFeeDueSummaryByDueDate();
    this.getFeeHeadWiseCollectionSummary();
    this.getExpenseSummary();
    this.getTotalPurchaseAmount();
    this.getTotalPurchaseDueAmount();
    this.getCurrentWeekWiseFeePaymentSummary();

  }

  getCurrentAcademicYear() {
    this.financeService.getCurrentAcademicYear().subscribe(res => {
      if (res) {
        this.currAcademicYear = res['academicYear'];
      }
    });
  }

  getFeeSummaryByDueDate() {
    this.spinner.show();
    this.financeService.getFeeSummaryByDueDate().subscribe(
      (result: any) => {
        console.log("feeSummaryList", result);

        this.feeSummaryList = result;
        this.spinner.hide();
      },
      (error) => {
        this.feeSummaryList = [];
        this.spinner.hide();
      }
    );
  }

  getFeeDueSummaryByDueDate() {
    this.spinner.show();
    this.financeService.getFeeDueSummaryByDueDate().subscribe(
      (result: any) => {
        console.log("feeDueSummaryList", result)
        this.feeDueSummaryList = result;
        this.spinner.hide();
      },
      (error) => {
        this.feeDueSummaryList = [];
        this.spinner.hide();
      }
    );
  }

  getDateWiseFeePaymentSummary() {
    this.spinner.show();
    this.dateWiseSummaryList = [];
    let fromDate;
    let toDate;
    let today = new Date();
    fromDate = new Date(today.setDate(today.getDate() - today.getDay() + 1)).toUTCString();
    toDate = new Date(today.setDate(today.getDate() - today.getDay() + 7)).toUTCString();
    let data = {
      fromDate: DateUtility.dateToString(fromDate),
      toDate: DateUtility.dateToString(toDate),
    }
    this.financeService.getDateWiseFeePaymentSummary(data).subscribe(
      (result: any) => {
        console.log("getDateWiseFeePaymentSummary", result)
        result.forEach((item: any, index) => {
          const dateWiseData: any[] = [];
          if (item) {
            const colourForEachItem = {
              domain: []
            };
            if (item.headwiseList) {
              item.headwiseList.forEach(record => {
                const val = _.find(this.colour, { name: record.feeHead });
                dateWiseData.push({
                  value: (parseInt(record.amount) ? parseInt(record.amount) : 0),
                  name: record.feeHead,
                  legend: record.feeHead,
                  colour: val.colour
                });
                colourForEachItem.domain.push(val.colour);
                this.randomColourSchemeForAll.domain.push(val?.colour);
              });
            }
            this.dateWiseSummaryList[index] = dateWiseData;
            this.dateWiseSummaryList[index].Name = item.paymentDate;
            this.dateWiseSummaryList[index].colour = colourForEachItem;
          }
        });
        this.spinner.hide();
      },
      (error) => {
        this.dateWiseSummaryList = [];
        this.spinner.hide();
      }
    );
  }

  getCurrentWeekWiseFeePaymentSummary() {
    this.spinner.show();
    this.currentWeekSummaryList = [];
    let fromDate;
    let toDate;
    let today = new Date();
    fromDate = new Date(today.setDate(today.getDate() - today.getDay() + 1)).toUTCString();
    toDate = new Date(today.setDate(today.getDate() - today.getDay() + 7)).toUTCString();
    let data = {
      fromDate: DateUtility.dateToString(fromDate),
      toDate: DateUtility.dateToString(toDate),
    }
    this.financeService.getCurrentWeekWiseFeePaymentSummary(data).subscribe(
      (result: any) => {
        console.log("getCurrentWeekWiseFeePaymentSummary", result);
        this.colour = [];
        result.forEach(item => {
          let obj = {
            value: (parseInt(item.value) ? parseInt(item.value) : 0),
            name: item.key,
            legend: item.key
          }
          let color = Math.floor(0x1000000 * Math.random()).toString(16);
          this.randomColourScheme.domain.push('#' + ('000000' + color).slice(-6));
          this.colour.push({
            colour: '#' + ('000000' + color).slice(-6),
            name: item?.key
          });
          this.currentWeekSummaryList.push(obj);
        });
        this.getDateWiseFeePaymentSummary();
        this.spinner.hide();
      },
      (error) => {
        this.currentWeekSummaryList = [];
        this.spinner.hide();
      }
    );
  }

  getFeeHeadWiseCollectionSummary() {
    this.spinner.show();
    this.feeHeadWiseSummaryList = [];

    this.financeService.getFeeHeadWiseCollectionSummary().subscribe(
      (result: any) => {
        if (result && result.length > 0) {
          result.forEach((item, index) => {

            let obj = {
              name: item.key,
              value: parseInt(item.value)
            }

            this.feeHeadWiseSummaryList.push(obj);

          });

          console.log("result", this.feeHeadWiseSummaryList);
        }

        this.spinner.hide();
      },
      (error) => {
        this.feeHeadWiseSummaryList = [];
        this.spinner.hide();
      }
    );
  }

  getExpenseSummary() {
    this.spinner.show();
    this.expenseSummaryList = [];
    this.financeService.getExpenseSummary().subscribe(
      (result: any) => {
        console.log("getExpenseSummary", result)
        if (result && result.length > 0) {
          result.forEach(item => {

            let obj = {
              name: item.key,
              value: parseInt(item.value)
            }

            this.expenseSummaryList.push(obj);
          });

          console.log("result", this.expenseSummaryList);
        }

        this.spinner.hide();
      },
      (error) => {
        this.expenseSummaryList = [];
        this.spinner.hide();
      }
    );
  }

  getTotalPurchaseAmount() {
    this.spinner.show();
    this.purchaseAmount = 0;
    this.financeService.getTotalPurchaseAmount().subscribe(
      (result: any) => {
        this.purchaseAmount = parseInt(result?.value);
        this.spinner.hide();
      },
      (error) => {
        this.purchaseAmount = 0;
        this.spinner.hide();
      }
    );
  }

  getTotalPurchaseDueAmount() {
    this.spinner.show();
    this.purchaseDueAmount = 0;
    this.financeService.getTotalPurchaseDueAmount().subscribe(
      (result: any) => {
        this.purchaseDueAmount = parseInt(result?.value);
        this.spinner.hide();
      },
      (error) => {
        this.purchaseDueAmount = 0;
        this.spinner.hide();
      }
    );
  }

  securityRights(group: string) {
    return this.roleService.securityRights(group);
  }

}
