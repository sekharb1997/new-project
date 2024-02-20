import { Component, Input, SimpleChanges, ViewChild } from "@angular/core";
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { Supplier, SupplierContact } from 'models';
import { NgxSpinnerService } from 'ngx-spinner';
import { ToastrService } from 'ngx-toastr';
import { RoleService, ThemeHelpersService } from "projects/common/src/lib";
import { PurchasePaymentService } from 'projects/finance/src/app/core/service/purchase-payment.service';

@Component({
    selector: 'supplier-profile',
    templateUrl: "./supplier-profile.component.html",
    styleUrls: ["supplier-profile.component.scss"],
})
export class SupplierProfileComponent {
    @Input() supplierId: number;
    @Input() selectedPageSize: number;
    supplierData: Supplier;
    supplierForm: FormGroup;
    isFormSubmitted: boolean;
    isEditMode: boolean;
    isEdit: boolean;
    isUpdate: boolean;
    isAdd: boolean = false;
    isEditButton: boolean = true;
    supplierContactData: any = [];
    contactName: string;
    email: string;
    mobile: string;
    designation: string;
    invalidPhoneNumber = false;
    @ViewChild("myFieldSet", { static: false }) myFieldSet;
    @ViewChild("myContactFieldSet", { static: false }) myContactFieldSet;

    constructor(
        private activatedRoute: ActivatedRoute,
        private router: Router,
        private formBuilder: FormBuilder,
        private spinner: NgxSpinnerService,
        private toastr: ToastrService,
        private roleService: RoleService,
        private purchasePaymentService: PurchasePaymentService,
        private themeHelper: ThemeHelpersService) {
        this.createForm();
    }

    ngOnInit() {
        this.getRouteParams();
    }

    ngOnChanges(changes: SimpleChanges): void {
        this.getRouteParams();
    }

    private createForm() {
        this.supplierForm = this.formBuilder.group({
            supplierId: [0],
            companyName: ["", [Validators.required]],
            description: [""],
            address: this.formBuilder.group({
                addressLine1: [''],
                addressLine2: [''],
                city: [''],
                state: [''],
                district: [''],
                postalcode: [''],
                country: ['']
            })
        });
    }

    getSupplierDetailData() {
        this.spinner.show();
        this.purchasePaymentService.getSupplier(this.supplierId).subscribe(result => {
            this.spinner.hide();
            this.supplierData = result;
            this.setFormData();
            this.getSupplierContact();
        });
    }

    private setFormData() {
        const supplierData: any = { ...this.supplierData };
        this.supplierForm.patchValue(supplierData);
    }

    cancel() {
        if(this.supplierId == 0)
        {
            window.location.reload();
        }
        else
        {   
            this.isEditButton = true;
            this.myFieldSet.nativeElement.disabled = true;
        }
    }
    

    enableDiv() {
        this.isEditButton = false;
        this.myFieldSet.nativeElement.disabled = false;
        if (this.supplierId) {
            this.myContactFieldSet.nativeElement.disabled = false;
        }
    }

    private getRouteParams() {
        if (this.supplierId != 0) {
            this.isEditMode = true;
            this.getSupplierDetailData();
        } else {
            this.isEditMode = false;
            this.createForm();
            setTimeout(() => {
                this.enableDiv();
            }, 300);
        }
    }

    getSupplierContact() {
        this.spinner.show();
        this.purchasePaymentService.getSupplierContact(this.supplierId).subscribe(result => {
            this.spinner.hide();
            if (result.status != 406) {
                this.supplierContactData = result;
            } else {
                this.supplierContactData = [];
            }
        }, err => {
            this.spinner.hide();
            if (err.status == 406) {
                this.supplierContactData = [];
            } else if (err.status == 400) {
                this.supplierContactData = [];
            }
        });
    }

    private create(supplier: Supplier) {
        this.purchasePaymentService.addSupplier(supplier).subscribe(x => {
            this.supplierId = x.supplierId;
            this.spinner.hide();
            this.toastr.success('Supplier created successfully');
            this.themeHelper.updateListener('select:supplier', this.supplierId);
             this.isEditMode = true;
             this.isEditButton = true;
        }, err => {
            this.spinner.hide();
        });
    }

    private update(supplier: Supplier) {
        this.purchasePaymentService.updateSupplier(supplier).subscribe(x => {
            this.spinner.hide();
            this.toastr.success('Supplier updated successfully');
            this.isEditButton = true;
            this.myFieldSet.nativeElement.disabled = true;
            this.myContactFieldSet.nativeElement.disabled = true;
        }, err => {
            this.spinner.hide();
        });
    }

    save() {
        this.isFormSubmitted = true;
        if (this.supplierForm.invalid) {
            return;
        }
        this.spinner.show();
        const formData = this.supplierForm.value;
        const suppliers: Supplier = Object.assign(this.supplierData || {}, formData);
        if (this.isEditMode) {
            this.update(suppliers);
        } else {
            this.create(suppliers);
        }
        this.isEditMode = false;
    }

    delete() {
        const initialState = {
            supplierId: this.supplierId
        };
        this.purchasePaymentService.deleteSupplier(initialState).subscribe(x => {
            window.location.reload();
        }, err => {
            this.toastr.error('Error while deleting supplier');
        });
    }

    deleteContact(contactId: number) {
        this.spinner.show();
        this.purchasePaymentService.deleteSupplierContact({ contactId: contactId }).subscribe(
            (deleteRes) => {
                this.spinner.hide();
                this.isUpdate = true;
                this.toastr.success('Request has been submitted successfully.','Success');
                this.getSupplierContact();
            },
            () => (this.spinner.hide())
        );
    }

    add() {
        this.isAdd = true;
        this.contactName = '';
        this.designation = '';
        this.email = '';
        this.mobile = '';
    }

    editContact(item: SupplierContact) {
        item.newContactName = item.contactName;
        item.newDesignation = item.designation;
        item.newMobile = item.mobile;
        item.newEmail = item.email;
        item.editMode = true;
    }

    cancelContact(item: SupplierContact) {
        item.newContactName = '';
        item.newDesignation = '';
        item.newMobile = '';
        item.newEmail = '';
        item.editMode = false
    }

    updateContact(item: SupplierContact) {
        item.contactName = item.newContactName;
        item.designation = item.newDesignation;
        item.mobile = item.newMobile;
        item.email = item.newEmail;

        if (item.mobile && String(item.mobile).match(/^\d{10}$/)) {
            // this.invalidPhoneNumber = false;
        } else {
           return false;
        }

        this.purchasePaymentService.updateSupplierContact(item).subscribe(() => {
            item.editMode = false;
            this.isUpdate = true;
        });
    }

    addContact(contactName, designation, mobile, email) {
        if(this.invalidPhoneNumber) {
            return false;
        }
        const params = {
            supplierId: this.supplierId,
            contactName,
            designation,
            mobile,
            email
        }

        this.purchasePaymentService.addSupplierContact(params).subscribe((res) => {
            this.isAdd = false;
            this.isUpdate = true;
            this.getSupplierContact();
        });
    }

    cancelAdd() {
        this.isAdd = false;
        this.contactName = '';
        this.designation = '';
        this.email = '';
        this.mobile = '';
    }

    onKeyUp(event, index) {
        if (event.target.value && String(event.target.value).match(/^\d{10}$/)) {
            this.supplierContactData[index].invalidPhoneNumber = false;
        } else {
            this.supplierContactData[index].invalidPhoneNumber = true;
        }
    }

    onKeyUpAdd(event) {
        if (event.target.value && String(event.target.value).match(/^\d{10}$/)) {
            this.invalidPhoneNumber = false;
        } else {
            this.invalidPhoneNumber = true;
        }
    }

    securityRights(group: string) {
        return this.roleService.securityRights(group);
    }
}
