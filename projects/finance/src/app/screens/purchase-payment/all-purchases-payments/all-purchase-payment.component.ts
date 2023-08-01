import { Component, OnInit, SimpleChanges, ViewChild } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { LookupCategory } from 'models';
import { TabsetComponent } from 'ngx-bootstrap/tabs';
import { RoleService, ThemeHelpersService } from 'projects/common/src/lib';
import { PurchasePaymentService } from '../../../core/service/purchase-payment.service';

@Component({
    templateUrl: './all-purchase-payment.component.html',
    styleUrls: ['all-purchase-payment.component.scss']
})
export class AllPurchasePaymentComponent implements OnInit {

    supplierId: number;
    @ViewChild("tabs", { static: true }) tabs: TabsetComponent;
    tab = 'purchase';
    suppliers: any = [];
    hasDate = false;

    constructor(private purchasePaymentService: PurchasePaymentService,
        private roleService: RoleService, private themeHelper: ThemeHelpersService) {
        this.themeHelper.listen().subscribe(data => {
            if (data[0] === 'select:supplier') {
                this.getSuppliers();
                setTimeout(() => {
                    this.supplierId = parseInt(data[1]);
                }, 500);
            }
        });
    }

    dateChange = (date: {
        start: string;
        end: string;
    }) => {
        if (date.start && date.end) {
            this.hasDate = true;
        }
    }

    ngOnInit() {
        this.getSuppliers();
    }

    getSuppliers() {
        this.purchasePaymentService.getSuppliers().subscribe(res => {
            if (res) {
                this.suppliers = res;
            } else {
                this.suppliers = []
            }
        });
    }

    filterPurchaseData(item: any) {
        this.supplierId = item.supplierId;
    }

    activeTabs(tab) {
        this.tab = tab;
    }

    addSupplier() {
        this.supplierId = 0;
        this.tab = 'supplier';
    }

    securityRights(group: string) {
        return this.roleService.securityRights(group);
    }
}
