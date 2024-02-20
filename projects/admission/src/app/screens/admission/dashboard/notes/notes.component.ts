import { EnquiryNotesService } from '@admission-core';
import { Component } from "@angular/core";
import { ActivatedRoute } from '@angular/router';
import { EnquiryNotes } from 'models';
import { BsModalRef, BsModalService } from 'ngx-bootstrap/modal';
import { NgxSpinnerService } from 'ngx-spinner';
import { ToastrService } from 'ngx-toastr';
import { RoleService } from 'projects/common/src/lib';
import { AddEditNoteComponent } from './add-edit/add-edit.component';

@Component({
    templateUrl: "./notes.component.html",
    styleUrls: ["notes.component.scss"],
})
export class AdmissionNotesComponent {
    notesData: EnquiryNotes[] = [];
    loading: boolean;
    enquiryId: any;
    total: number;
    isAdd: boolean = false;
    addValue: string;
    editNoteId: number;
    noteModalRef: BsModalRef;
    enquiryStatus: any;

    constructor(
        private activatedRoute: ActivatedRoute,
        private spinner: NgxSpinnerService,
        private enquiryNotesService: EnquiryNotesService,
        private toastr: ToastrService,
        private modalService: BsModalService,
        private roleService: RoleService
    ) {
    }

    ngOnInit() {
        this.getRouteParams();
    }

    private getRouteParams() {
        this.enquiryId = this.activatedRoute.parent.snapshot.queryParams.id;
        this.enquiryStatus = this.activatedRoute.parent.snapshot.queryParams.enquiryStatus;
        this.get();
    }

    private get() {
        this.loading = true;
        this.spinner.show();
        this.enquiryNotesService.getNotes(this.enquiryId).subscribe((result) => {
            this.notesData = result;
            this.total = this.notesData.length;
            this.loading = false;
            this.spinner.hide();
        }, (error) => {
            this.loading = false;
            this.spinner.hide();
            if (error.status == 406) {
                this.total = 0;
                this.notesData = [];
            }
        });
    }

    // delete(item: EnquiryNotes) {
    //     const result = confirm("Are you sure, you want to delete?");
    //     if (result) {
    //         this.spinner.show();
    //         this.enquiryNotesService.removeByParams({ noteId: item.noteId }).subscribe(() => {
    //             this.spinner.hide();
    //             this.notesData = this.notesData.filter(x => x.noteId !== item.noteId);
    //         });
    //     }
    // }

    // edit(item: EnquiryNotes) {
    //     item.description = item.description;
    //     this.editNoteId = item.noteId;
    // }

    // cancel(item: EnquiryNotes) {
    //     item.description = item.description;
    //     this.editNoteId = 0;
    // }

    // update(item: EnquiryNotes) {
    //     item.description = item.description;
    //     item.noteId = item.noteId;

    //     this.spinner.show();
    //     this.enquiryNotesService.addOrUpdateNote(item).subscribe(() => {
    //         this.spinner.hide();
    //         this.toastr.success('Note Updated Successfully');
    //         item.description = item.description;
    //         this.editNoteId = 0;
    //         this.get();
    //     })
    // }

    // add(addValue) {
    //     const data = {
    //         description: addValue,
    //         enquiryId: this.enquiryId,
    //         noteId: 0
    //     }

    //     this.spinner.show();
    //     this.enquiryNotesService.addOrUpdateNote(data).subscribe((res) => {
    //         this.spinner.hide();
    //         this.toastr.success('Note Added Successfully');
    //         this.cancelAdd();
    //         this.get();
    //     });
    // }

    // cancelAdd() {
    //     this.isAdd = false;
    //     this.addValue = '';
    // }

    delete(rowIndex: number, row: any) {
        this.enquiryNotesService.removeByParams({ noteId: row.noteId }).subscribe(() => {
            this.toastr.success('Request has been submitted successfully.','Success');
            // this.notesData.splice(rowIndex, 1);
            this.notesData = this.notesData.filter(x => x.noteId !== row.noteId);
        });
    }

    addEditNote(rowIndex?: number) {
        let initialState;
        if (rowIndex !== undefined && rowIndex !== null) {
            const notesData = this.notesData[rowIndex];
            notesData['enquiryId'] = this.enquiryId;
            notesData['enquiryStatus'] = this.enquiryStatus;
            initialState = {
                notesData: { ...notesData },
            };
        } else {
            const notesData = { 'enquiryId': this.enquiryId, 'enquiryStatus': this.enquiryStatus };
            initialState = {
                notesData: { ...notesData },
            };
        }

        this.noteModalRef = this.modalService.show(AddEditNoteComponent, { initialState, class: "modal-lg" });
        this.noteModalRef.content.onClose.subscribe((result) => {
            if (result) {
                this.get();
            }
        });
    }

    securityRights(group: string) {
        return this.roleService.securityRights(group);
    }
}
