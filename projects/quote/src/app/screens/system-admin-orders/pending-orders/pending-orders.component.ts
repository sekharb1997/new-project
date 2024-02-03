import { Component, OnInit } from "@angular/core";
import { NgxSpinnerService } from "ngx-spinner";
import { ToastrService } from "ngx-toastr";
import Swal from "sweetalert2";
import { QuoteService } from "../../../core";

@Component({
    selector: 'pending-orders',
    templateUrl: './pending-orders.component.html',
    styleUrls: ['./pending-orders.component.scss']    
})
export class PendingOrdersComponent implements OnInit
{
    products: any = ['Textbooks', 'Notebooks', 'Stationery'];
    productType: any = 'Textbooks';
    schoolColumns:any = [];
    school:any;
    selectedSchools: any = [];
    suppliers: any = [];
  errorExist: boolean;
  supplierDetails: any = [];

  errorMessage: any;
  selectedSupplier: any;

    constructor(private quoteService: QuoteService,
      private toaster: ToastrService,
      private spinner: NgxSpinnerService)
    {

    }

    ngOnInit(): void {
        this.getAllSchoolsInfo();

    }

    getAllSchoolsInfo()
    {
        this.quoteService.getAllSchoolsInfoPendingOrder(this.productType).subscribe((response) => {
            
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
        this.getPendingSuppliers();
        
      }
    

    filterChange(event) {

      console.log('event '+JSON.stringify(event));
      console.log('sc '+this.school);
      if(!event.isTrusted)
      {
        this.selectedSchools = [];
        this.schoolColumns.forEach( element => {
          if(this.school.includes(element.name) && !this.schoolColumns.includes(element.id))
          {
            this.selectedSchools.push(element.id);
          }
        });
        console.log(this.selectedSchools)
        this.getPendingSuppliers();
      }
    }

    getPendingSuppliers()
    {
      console.log('getPendingSuppliers');
      this.suppliers = [];
      this.quoteService.getSystemAdminPendingSuppliers(this.productType,this.selectedSchools).subscribe((response:[]) => {
          console.log('supplier ',response);
          const  supplier = response;
          supplier.forEach((item:any) => {


            const supp = {
                name: item.supplierName,
                ...item,
                isOpen: false,
            }
            
            this.suppliers.push(supp);
        });
      });
      console.log("--> this.sipploier"+this.suppliers)
    }

    submit()
    {
      this.getAllSchoolsInfo();
      this.getPendingSuppliers();
    }

    onAccordianClick($event, supplier) {
      console.log('onAccordianClick '+supplier)
      supplier.isOpen = !supplier.isOpen;;
      if(supplier.isOpen)
      {
        this.selectedSupplier = supplier?.name;
        this.quoteService.getSystemAdminQuotationsbySupplier(this.productType, supplier?.name, this.selectedSchools).subscribe((response) => {
            this.supplierDetails = response;
            this.errorExist = false;
            

        }, (error) => {
            if (error?.status == 406) {

                supplier.isOpen = false;
                this.errorExist = true;
                this.supplierDetails = [];
                this.errorMessage = error?.error?.message;
                this.toaster.error(error?.error?.message);
            }
        });
      } 
  }
  placeOrder(selectedSupplierDetails) {

    const productList = [];
    selectedSupplierDetails.forEach((detail) => {
        const input = {
            sku: detail.sku,
            qty: detail.quantity,
            packQty: 1,
            buyingPrice: detail.actualPrice,
            schoolCodes:this.selectedSchools,
        }
        productList.push(input);
    });
    const request = {
        supplierName: this.selectedSupplier,
        productList: productList,
    }

    this.quoteService.systemAdminPlaceOrder(request, this.productType).subscribe((response:any) => {
        
        Swal.fire({
          title: 'Success',
          text: 'Purchase order created. PO id is '+response.poId,
          icon: 'success',
          showCancelButton: false,
          confirmButtonText: 'Ok',
          confirmButtonColor: '#5B50FF',
          allowOutsideClick: false
      }).then((result) => {
          if (result.isConfirmed) {
            this.getPendingSuppliers();
          }
      });
  },(error) => {
      this.spinner.hide();
      Swal.fire({
          title: 'Error!',
          text: error?.error?.message,
          icon: 'error',
          showCancelButton: false,
          allowOutsideClick: false
      });
  });

}


}

    
