import { Component, OnInit, Input, Output, EventEmitter } from '@angular/core';
import { Catergory, QuoteService } from '../../core';
import { Router } from "@angular/router";
import { BsModalRef } from 'ngx-bootstrap/modal';

@Component({
    selector: 'stationery-preferences',
    templateUrl: './stationery-preferences.component.html',
    styleUrls: ['./stationery-preferences.component.scss']
})
export class StationeryPreferenceComponent implements OnInit {

    @Input()
    isAddMoreTab: boolean;
    @Output()
    isUpdated: EventEmitter<boolean> = new EventEmitter();
    stationeries: any = [];
    filteredList: any = [];
    selectedstationeries: any = [];
    searchText: any;
    selected: any;
    isNextButtonDisabled: boolean = true;
    preferredItems: any = [];

    constructor(private quoteService: QuoteService,
        private router: Router,
        private bsModelRef: BsModalRef) {

    }
    ngOnInit(): void {
        this.getstationeries();
    }

    getstationeries() {
        this.quoteService.getstationeryItems().subscribe((response) => {
            this.stationeries = response;
            this.filteredList = response;
            if (this.isAddMoreTab) {

                this.quoteService.getPreferencesByCategory(Catergory.Stationery_Item).subscribe((response) => {
                    this.preferredItems = response;
                    this.filteredList.forEach((item) => {
                        this.preferredItems.forEach((preference) => {
                            if (item.itemName == preference.preferenceName) {
                                item['isSelected'] = true;
                                this.selectedstationeries.push(item);
                            }
                        });
                    });
                });
            }
        });
    }

    filterstationeries() {

        this.filteredList = [];
        this.stationeries.forEach(stationery => {
            if (stationery.itemName.toLowerCase().includes(this.searchText.toLowerCase())) {

                this.filteredList.push(stationery);
            }
        })

    }

    selectedStationery(tile: any, index: number) {

        if (this.selectedstationeries.includes(tile)) {
            this.selectedstationeries = this.selectedstationeries.filter(stationery => stationery !== tile);
            this.filteredList.forEach(stationery => {
                if (tile?.id === stationery?.id) {
                    stationery['isSelected'] = false;
                }
            });
        }
        else {
            this.selectedstationeries.push(tile);
            this.filteredList.forEach(stationery => {
                if (tile?.id === stationery?.id) {
                    stationery['isSelected'] = true;
                }
            });
        }
        this.selected = tile;

        if (this.selectedstationeries && this.selectedstationeries.length > 0) {
            this.isNextButtonDisabled = false;
        }
        else {
            this.isNextButtonDisabled = true;
        }
    }

    submit() {
        const request = [];
        this.selectedstationeries.forEach(stationery => {
            const input = {
                preferenceId: stationery.id,
                preferenceName: stationery.itemName,
            }
            request.push(input);
        });
        this.quoteService.addPreferences(request, Catergory.Stationery_Item).subscribe(() => {
            if (!this.isAddMoreTab) {
                this.router.navigateByUrl("/dashboard", {
                    preserveQueryParams: false,
                });
            }
            else {
                this.isUpdated.emit(true);
                this.bsModelRef.hide();
            }
        }, (error) => {
            this.router.navigateByUrl("/quotation", {
                preserveQueryParams: false,
            });

        }
        );

    }

    back() {
        this.router.navigateByUrl("/notebook-preferences", {
            preserveQueryParams: false,
        });
    }

    close() {
        this.bsModelRef.hide();
    }
}
