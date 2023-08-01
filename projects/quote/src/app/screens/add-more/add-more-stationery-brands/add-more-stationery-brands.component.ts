import { Component, EventEmitter, OnInit, Output } from '@angular/core';
import { BsModalRef } from 'ngx-bootstrap/modal';
import { Catergory, QuoteService } from '../../../core';

@Component({
    selector: 'add-more-stationery-brands',
    templateUrl: './add-more-stationery-brands.component.html',
    styleUrls: ['add-more-stationery-brands.component.scss']
})

export class AddMoreStationeryBrandsComponent implements OnInit {

    additionalBrands: any = [];
    selectedBrands: any = [];
    selected: any;
    isNextButtonDisabled: boolean;
    preferredBrands: any = [];
    constructor(private quoteService: QuoteService,
        private bsModelRef: BsModalRef) {

    }
    ngOnInit(): void {
        this.quoteService.getStationeryBrands().subscribe((response) => {


            this.additionalBrands = response;

            this.quoteService.getPreferencesByCategory(Catergory.Stationery_Brand).subscribe((response) => {
                this.preferredBrands = response;

                this.additionalBrands.forEach(brand => {

                    this.preferredBrands.forEach(preference => {

                        if (brand.brandName == preference.preferenceName) {
                            this.selectedBrands.push(brand);
                            brand['isSelected'] = true;
                        }
                    });
                });

            });

        });
    }

    addMoreStationeryBrands(tile: any, index: number) {


        if (this.selectedBrands.includes(tile)) {
            tile['isSelected'] = false;
            this.selectedBrands = this.selectedBrands.filter(brand => brand !== tile);
            this.additionalBrands.forEach(brand => {
                if (tile?.id === brand?.id) {
                    brand['isSelected'] = false;
                }
            });
        }
        else {
            this.selectedBrands.push(tile);
            this.additionalBrands.forEach(brand => {
                if (tile?.id === brand?.id) {
                    brand['isSelected'] = true;
                }
            });
        }
        this.selected = tile;

        if (this.additionalBrands && this.additionalBrands.length > 0) {
            this.isNextButtonDisabled = false;
        }
        else {
            this.isNextButtonDisabled = true;
        }
    }

    close() {
        this.bsModelRef.hide();
    }

    submit() {
        const request = [];
        this.selectedBrands.forEach(brand => {
            const input = {
                preferenceId: brand.id,
                preferenceName: brand.brandName,
            }
            request.push(input);
        });
        this.quoteService.addPreferences(request, Catergory.Stationery_Brand).subscribe(() => {
            this.bsModelRef.hide();
        });
    }
}