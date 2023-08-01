import { Component, OnInit, Input, Output, EventEmitter } from "@angular/core";
import { NgxSpinnerService } from "ngx-spinner";
import { ToastrService } from "ngx-toastr";
import Swal from "sweetalert2";
import { QuoteService } from "../../../core";


@Component({
    selector: 'pending-orders',
    templateUrl: './pending-orders.component.html',
    styleUrls: ['./pending-orders.component.scss']
})

export class PendingOrdersComponent implements OnInit {
    @Input()
    productType: any;
    @Output()
    placedOrder: EventEmitter<void> = new EventEmitter();
    isOpen = false;
    suppliers: any = [];
    supplierDetails: any = [];
    errorExist: boolean;
    supplier: any = [];
    errorMessage: any;
    orderSuccess: boolean;
    selectedSupplier: any;
    constructor(private quoteService: QuoteService,
        private toaster: ToastrService,
        private spinner:NgxSpinnerService) {

    }

    ngOnInit(): void {

        this.suppliers
        //this.getSupplier();
    }

    selectedProduct() {

        this.suppliers = [];
        this.getSupplier();

    }

    onAccordianClick($event, supplier, index) {
        console.log(" index "+index);
        console.log('  supplier '+JSON.stringify(supplier))
        supplier.isOpen = !supplier.isOpen;;
        if(supplier.isOpen)
        {
            this.selectedSupplier = supplier?.supplierName;
            this.quoteService.getQuotationsbySupplier(this.productType, supplier).subscribe((response) => {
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

    ngOnChanges(): void {

        this.suppliers = [];
        this.selectedProduct();
    }


    getSupplier() {
        this.suppliers = [];
        this.supplier = [];

        this.quoteService.getPendingSuppliers(this.productType).subscribe((response) => {
            this.supplier = response;
            console.log(" supplier resp "+JSON.stringify(response))

            this.supplier.forEach((supplier) => {
                let supp = {};
                if(this.productType == 'Textbooks')
                {
                     supp = {
                        supplierName: supplier?.supplierName,     
                        publisherName: supplier?.publisherName,               
                        isOpen: false,
                    }
                }

                if(!(this.productType == 'Textbooks'))
                {
                     supp = {
                        supplierName: supplier,  
                        isOpen: false,
                    }
                }

                this.suppliers.push(supp);
            });
        },
            (error) => {
                if (error.status == 406) {
                    this.suppliers = [];
                }
            });
    }

    placeOrder(selectedSupplierDetails) {
        this.spinner.show();
        const productList = [];
        console.log('selectedSupplierDetails '+JSON.stringify(selectedSupplierDetails))
        selectedSupplierDetails.forEach((detail) => {
            const input = {
                sku: detail.sku,
                qty: detail.quantity,
                packQty: 1,
                buyingPrice: detail.actualPrice,
            }
            productList.push(input);
        });
        const request = {
            supplierName: this.selectedSupplier,
            productList: productList,
        }

        this.quoteService.placeOrder(request, this.productType).subscribe((response:any) => {
            this.getSupplier();
            this.spinner.hide();
            this.placedOrder.emit();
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
                    window.location.reload();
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