import { Component, OnInit } from "@angular/core";
import { BsModalRef, BsModalService } from "ngx-bootstrap/modal";
import { ExcelExportService } from "projects/common/src/public-api";
import { QuoteService } from "../../core";
import { AddRestrictionCode } from "./add-restriction-code/add-restriction-code";
import { SelectionType } from '@swimlane/ngx-datatable';
import Swal from "sweetalert2";
import { ToastrService } from "ngx-toastr";

@Component({
    selector: 'restriction-code',
    templateUrl: './restriction-code.component.html',
    styleUrls: ['./restriction-code.component.scss']
})

export class RestrictionCodeComponent implements OnInit {
    itemModalRef: BsModalRef;
    classroomId: number;
    SelectionType = SelectionType;
    restrictionCodeDetails: any = [];
    loading: boolean = false;
    isSubmitted: boolean;
    selected: any[] =[];

    constructor(private modalService: BsModalService,
        private quoteService: QuoteService,
        private exportService: ExcelExportService,
        private toastr: ToastrService) {

    }
    ngOnInit(): void {

    }

    getRestrictionCodeDetails(classroomId) {
        this.loading = true;
        this.quoteService.getRestrictionCodeDetails(classroomId).subscribe((response) => {
            this.loading = false;
            this.restrictionCodeDetails = response;
        }, (error) => {
            this.loading = false;

            this.restrictionCodeDetails = [];

        })
    }

    addRestrictionCode(type) {
        const initialState = {
            type: type
        };
        this.itemModalRef = this.modalService.show(AddRestrictionCode, { initialState, class: "add-restriction-code modal-xl", backdrop: "static" });
    }

    onSelect({ selected }) {
        console.log('dsfds '+JSON.stringify(selected
          ))
        this.selected = selected;
      }
    

    classroomChangeEvent(item: number) {

        this.classroomId = item;
        this.isSubmitted = false;

    }

    submit() {
        this.getRestrictionCodeDetails(this.classroomId);
        this.isSubmitted = true;
    }

    
    download()
    {
        //this.exportService.exportAsExcelFileUsingTableDOM('restriction_codes_tables', "Restriction Codes Details");
        const data: any[] = this.restrictionCodeDetails.map(x => {
            const temp = {
                "First Name": x.firstName,
                "Last Name": x.lastName,
                "Roll Number": x.rollNbr,
                "Admission Number": x.admissionNumber,
                "Product Name": x.productName,
                "Mobile Number": x.primaryParentMobile,
                "Restriction Code": x.restrictionCode,
            };
            return temp;
        })
        this.exportService.exportAsExcelFile(data, "Restriction Code Details");
    }

    deleteRestrictionCode(rowIndex)
    {
        const selected = this.restrictionCodeDetails[rowIndex];
        this.quoteService.deleteRestrictionCode(selected?.restrictionCodeId).subscribe((response) => {
            this.toastr.success('Request has been submitted successfully.','Success');
            this.getRestrictionCodeDetails(this.classroomId);
        });
    }

    editRestrictionCode(rowIndex)
    {
        const selected = this.restrictionCodeDetails[rowIndex];
        selected['classroomId'] =  this.classroomId;
        const initialState = {
            selected :  selected,
            isEdit : true,
            type : 'studentwise',
        };
        this.itemModalRef = this.modalService.show(AddRestrictionCode, { initialState, class: "add-restriction-code modal-xl", backdrop: "static" });
    }

    sendSMS()
    {
        console.log('send sms '+this.selected);
        const ids = this.selected.map((entity) => {
             return entity.restrictionCodeId;
        })
        this.quoteService.sendSMS(ids).subscribe((response) => {
            Swal.fire({
                title: 'Success',
                text: 'SMS sent Successfully.',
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
            console.log('error'+JSON.stringify(error));
            
                Swal.fire({
                    text: error?.error?.message,
                    icon: 'error',
                    showCancelButton: false,
                    allowOutsideClick: false
                });
            

        });

    }

    sendWhatsappNotification()
    {
        console.log('send whatsapp '+this.selected);
        const ids = this.selected.map((entity) => {
             return entity.restrictionCodeId;
        })
        this.quoteService.sendWhatsappNotification(ids).subscribe((response) => {
            Swal.fire({
                title: 'Success',
                text: 'Whatsapp Notification Sent Successfully.',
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
            console.log('error'+JSON.stringify(error));
            
                Swal.fire({
                    text: error?.error?.message,
                    icon: 'error',
                    showCancelButton: false,
                    allowOutsideClick: false
                });
            

        });

    }
}