import { Component, OnInit, Input, Output, EventEmitter } from '@angular/core';
import { Catergory, QuoteService } from '../../core';
import { Router } from "@angular/router";
import { BsModalRef } from 'ngx-bootstrap/modal';
import { Subject } from 'rxjs/internal/Subject';

@Component({
    selector: 'notebook-preferences',
    templateUrl: './notebook-preferences.component.html',
    styleUrls: ['./notebook-preferences.component.scss']
})
export class NoteBookPreferenceComponent implements OnInit {

    @Input()
    isAddMoreTab: boolean;
    @Output()
    isUpdated: EventEmitter<boolean> = new EventEmitter();
    notebooks: any = [];
    filteredList: any = [];
    selectednotebooks: any = [];
    searchText: any;
    selected: any;
    isNextButtonDisabled: boolean = true;
    onClose: Subject<boolean> = new Subject();
    preferredRuling: any = [];

    constructor(private quoteService: QuoteService,
        private router: Router,
        private bsModalRef: BsModalRef) {

    }
    ngOnInit(): void {
        this.getnotebooks();
    }

    getnotebooks() {
        this.quoteService.getNoteBooksRulingTypes().subscribe((response) => {
            this.notebooks = response;
            this.filteredList = response;
            if (this.isAddMoreTab) {
                this.quoteService.getPreferencesByCategory(Catergory.NotebookType).subscribe((response) => {
                    this.preferredRuling = response;
                    this.filteredList.forEach((ruling) => {
                        this.preferredRuling.forEach((preference) => {
                            if (ruling.rulingType == preference.preferenceName) {
                                ruling['isSelected'] = true;
                                this.selectednotebooks.push(ruling);
                            }
                        });
                    });
                });


            }
        });
    }

    filternotebooks() {

        this.filteredList = [];
        this.notebooks.forEach(notebook => {
            if (notebook.rulingType.toLowerCase().includes(this.searchText.toLowerCase())) {

                this.filteredList.push(notebook);
            }
        })

    }

    selectednotebook(tile: any, rowIndex: number) {

        if (this.selectednotebooks.includes(tile)) {
            tile['isSelected'] = false;
            this.selectednotebooks = this.selectednotebooks.filter(notebook => notebook !== tile);
            this.filteredList.forEach(notebook => {
                if (tile?.id === notebook?.id) {
                    notebook['isSelected'] = false;
                }
            });
        }
        else {
            this.selectednotebooks.push(tile);
            this.filteredList.forEach(notebook => {
                if (tile?.id === notebook?.id) {
                    notebook['isSelected'] = true;
                }
            });
        }
        this.selected = tile;

        if (this.selectednotebooks && this.selectednotebooks.length > 0) {
            this.isNextButtonDisabled = false;
        }
        else {
            this.isNextButtonDisabled = true;
        }
    }

    submit() {
        const request = [];
        this.selectednotebooks.forEach(notebook => {
            const input = {
                preferenceId: notebook.id,
                preferenceName: notebook.rulingType,
            }
            request.push(input);
        });
        this.quoteService.addPreferences(request, Catergory.NotebookType).subscribe(
            (error) => {

            }
        );
        if (!this.isAddMoreTab) {
            this.router.navigateByUrl("/stationery-preferences", {
                preserveQueryParams: false,
            });
        }
        else {
            this.isUpdated.emit(true);
            this.bsModalRef.hide();
        }
    }

    back() {
        this.router.navigateByUrl("/publisher-preferences", {
            preserveQueryParams: false,
        });
    }

    close() {
        this.bsModalRef.hide();
    }

    handleImageSrc(i) {
        const temp = this.filteredList[i];
        temp.iconUrl = 'https://akshar-public-bucket.s3.ap-south-1.amazonaws.com/logo/Akshar+Logo.png';
    }
}
