import { Component, OnInit } from "@angular/core";
import { QuoteService } from "../../../core";

@Component({
    selector: 'completed-orders',
    templateUrl: './completed-orders.component.html',
    styleUrls: ['./completed-orders.component.scss']    
})
export class CompletedOrders implements OnInit
{
    products: any = ['Textbooks', 'Notebooks', 'Stationery'];
    productType: any = 'Textbooks';
    schoolColumns:any = [];
    school:any;
    selectedSchools: any = [];
    orders: any = [];
    supplierDetails :any = [];

    constructor(private quoteService: QuoteService)
    {

    }

    ngOnInit(): void {
        this.getAllSchoolsInfo();
        this.getProcessedOrders();
    }

    getAllSchoolsInfo()
    {
        this.quoteService.getAllSchoolsInfoProcessedOrder(this.productType).subscribe((response) => {
            
            this.schoolColumns = Object.keys(response).map(key => 
                {
                    const input = {
                       name: response[key],
                       id:key,
                       isVisible: true
                    }
                    return input;
                });
                const key = 'name';
            this.schoolColumns = [...new Map(this.schoolColumns.map(item =>
                [item[key], item])).values()];
            this.selectAllForDropdownItems(this.schoolColumns);
            this.school = [...new Set(this.schoolColumns.map(item => item.name))];
                console.log(this.schoolColumns)
            })
    }

    selectAllForDropdownItems(items: any[]) {
      console.log('--> selectAllForDropdownItems '+JSON.stringify(items))
      const ids = [];
        let allSelect = items => {
          items.forEach(element => {
            ids.push(element.id);
            element['selectedAllGroup'] = 'selectedAllGroup';
          });
        };
        allSelect(items);
        this.selectedSchools = ids;
        console.log('-- col '+this.selectedSchools);
        this.getProcessedOrders();
      }
    

    filterChange() {
      console.log('sc '+this.school);
      this.selectedSchools = [];
      this.schoolColumns.forEach( element => {
        if(this.school.includes(element.name) && !this.schoolColumns.includes(element.id))
        {
          this.selectedSchools.push(element.id);
        }
      });
      console.log(this.selectedSchools)
      this.getProcessedOrders();
    }
    
    submit()
    {
      this.getAllSchoolsInfo();
    }

    getProcessedOrders()
    {
      this.quoteService.getSystemAdminProcessedDetails(this.productType,this.selectedSchools).subscribe((response) => {
        this.orders = response;

      },
          (error) => {
              if (error.status == 406) {
                  this.orders = [];
              }
          });  
    }

    onAccordianClick(order) {

      order.isOpen = !order.isOpen;;
      this.quoteService.getSystemAdminOrderDetails(this.productType, order?.orderId,this.selectedSchools).subscribe((response) => {
          this.supplierDetails = response;
      })
  }
}