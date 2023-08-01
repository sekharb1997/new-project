import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { Category } from 'models';
import { BsModalRef } from 'ngx-bootstrap/modal';
import { Subject } from 'rxjs';
import { Catergory, QuoteService } from '../../../core';

@Component({
    selector: 'add-more-subjetcs',
    templateUrl: './add-more-subjects.component.html',
    styleUrls: ['add-more-subjects.component.scss']
})

export class AddMoreSubjectsComponent implements OnInit {

    @Input()
    courseName: any;

    @Output()
    isUpdated: EventEmitter<boolean> = new EventEmitter();
    additionalSubjects: any = [];
    selectedSubjects: any = [];
    selected: any;
    isNextButtonDisabled: boolean;

    preferredSubjects: any = [];
    constructor(private quoteService: QuoteService,
        private bsModalRef: BsModalRef) {

    }
    ngOnInit(): void {

        this.quoteService.getMoreSubjects().subscribe((response) => {
            this.additionalSubjects = response;


            this.quoteService.getPreferencesByCategory(this.courseName).subscribe((response) => {
                this.preferredSubjects = response;

                this.additionalSubjects.forEach(subject => {

                    this.preferredSubjects.forEach(preference => {

                        if (subject.subjectName == preference.preferenceName) {
                            this.selectedSubjects.push(subject);
                            subject['isSelected'] = true;
                        }
                    });
                });

            });
        });



    }


    close() {
        this.bsModalRef.hide();
    }

    addMoreSubjects(tile: any, index: number) {

        if (this.selectedSubjects.includes(tile)) {
            tile['isSelected'] = false;
            this.selectedSubjects = this.selectedSubjects.filter(notebook => notebook !== tile);
            this.additionalSubjects.forEach(subject => {
                if (tile?.subjectName === subject?.subjectName) {
                    subject['isSelected'] = false;
                }
            });
        }
        else {
            this.selectedSubjects.push(tile);
            this.additionalSubjects.forEach(subject => {
                if (tile?.subjectId === subject?.subjectId) {
                    subject['isSelected'] = true;
                }
            });
        }
        this.selected = tile;

        if (this.additionalSubjects && this.additionalSubjects.length > 0) {
            this.isNextButtonDisabled = false;
        }
        else {
            this.isNextButtonDisabled = true;
        }
    }

    submit() {
        let preferenceList = [];
        this.selectedSubjects.forEach(subject => {
            const subjectPreference = {
                preferenceId: subject.subjectId,
                preferenceName: subject.subjectName,
            }
            preferenceList.push(subjectPreference);
        });
        this.quoteService.addPreferences(preferenceList, this.courseName).subscribe((response) => {

            this.isUpdated.emit(true);
        });
        this.bsModalRef.hide();
    }
}