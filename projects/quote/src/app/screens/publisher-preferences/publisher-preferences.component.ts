import { Component, OnInit, Input } from '@angular/core';
import { Catergory, QuoteService } from '../../core';
import { Router } from "@angular/router";
import { SchoolService } from "@school-core";
import { BsModalRef } from 'ngx-bootstrap/modal';
import { RoleService } from 'projects/common/src/public-api';

@Component({
    selector: 'publisher-preferences',
    templateUrl: './publisher-preferences.component.html',
    styleUrls: ['./publisher-preferences.component.scss']
})
export class PublisherPreferenceComponent implements OnInit {

    @Input()
    isAddMoreTab: boolean;
    publishers: any = [];
    filteredList: any = [];
    selectedPublishers: any = [];
    searchText: any;
    selected: any;
    isSelected: boolean = false;
    isNextButtonDisabled: boolean = true;
    preferredPublishers: any = [];

    constructor(private quoteService: QuoteService,
        private router: Router,
        private schoolService: SchoolService,
        private bsModelRef: BsModalRef,
        private roleService: RoleService) {

    }
    ngOnInit(): void {

        this.getPublishers();

    }

    getPublishers() {
        this.quoteService.getPublishers().subscribe((response) => {
            this.publishers = response;
            this.filteredList = response;

            if (this.isAddMoreTab) {
                this.quoteService.getPreferencesByCategory(Catergory.Publisher).subscribe((response) => {
                    this.preferredPublishers = response;
                    this.filteredList.forEach((publisher) => {
                        this.preferredPublishers.forEach((preference) => {
                            if (publisher.name == preference.preferenceName) {
                                publisher['isSelected'] = true;
                                this.selectedPublishers.push(publisher);
                            }
                        })
                    });
                });
            }
        })
    };

    filterPublishers() {

        this.filteredList = [];
        this.publishers.forEach(publisher => {
            if (publisher.name.toLowerCase().includes(this.searchText.toLowerCase())) {

                this.filteredList.push(publisher);
            }
        })

    }

    selectedPublisher(tile: any, rowIndex: number) {

        //this.filteredList.splice(rowIndex,1);
        if (this.selectedPublishers.includes(tile)) {
            //tile['isSelected'] = false;
            this.selectedPublishers = this.selectedPublishers.filter(publisher => publisher !== tile)
            this.filteredList.forEach(publisher => {
                if (tile?.id === publisher?.id) {
                    publisher['isSelected'] = false;
                }
            });
        }
        else {
            //  tile['isSelected'] = true;
            this.selectedPublishers.push(tile);
            this.filteredList.forEach(publisher => {
                if (tile?.id === publisher?.id) {
                    publisher['isSelected'] = true;
                }
            });
        }
        this.selected = tile;
        this.filterPublishers = this.selectedPublishers;
        //this.filteredList =[...this.selectedPublishers];


        if (this.selectedPublishers && this.selectedPublishers.length > 0) {
            this.isNextButtonDisabled = false;
        }
        else {
            this.isNextButtonDisabled = true;
        }
    }


    submit() {
        const request = [];
        this.selectedPublishers.forEach(publisher => {
            const input = {
                preferenceId: publisher.id,
                preferenceName: publisher.name,
            }
            request.push(input);
        });
        this.quoteService.addPreferences(request, Catergory.Publisher).subscribe(
            (error) => {

            }
        );
        if (!this.isAddMoreTab) {
            this.router.navigateByUrl("/notebook-preferences", {
                preserveQueryParams: false,
            });
        }
        else {
            this.bsModelRef.hide();
        }
    }

    skip() {
        this.router.navigateByUrl("/quotation", {
            preserveQueryParams: false,
        });
    }

    close() {
        this.bsModelRef.hide();
    }

    handleImageSrc(i) {
        const temp = this.filteredList[i];
        temp.iconUrl = 'https://akshar-public-bucket.s3.ap-south-1.amazonaws.com/logo/Akshar+Logo.png';
    }

    
    securityRights(group: string) {
        return this.roleService.securityRights(group);
    }
}
