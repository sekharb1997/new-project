import { Component, OnInit } from '@angular/core';
import * as moment from 'moment';
import { BsDatepickerConfig } from 'ngx-bootstrap/datepicker';
import { BsModalRef } from 'ngx-bootstrap/modal';
import { NgxSpinnerService } from 'ngx-spinner';
import { DefaultDateOption, MessageService, RoleService } from 'projects/common/src/lib';
import { Enquiry } from 'projects/model/enquiry';
import { Notes } from 'projects/model/notes';
import { Subject } from 'rxjs';
import { EnquiryService } from '../../../core/service/enquiry.service';

@Component({
  selector: 'app-enquiry-details',
  templateUrl: './enquiry-details.component.html',
  styleUrls: ['./enquiry-details.component.scss']
})
export class EnquiryDetailsComponent implements OnInit {

  statusUpdated: Subject<boolean> = new Subject();

  isFormSubmitted: boolean;
  error: string;
  enquiry: Enquiry;
  enquiryId: number;
  enquiryStatus: any[] = [];
  bsConfig: Partial<BsDatepickerConfig> = {
    ...DefaultDateOption,
  };
  nextFollowUpDate;
  noteDescription;
  notesList: Notes[] = [];
  isDate = false;
  showAdmittedSection = false;
  classroomId: number;
  isAdmittedSection = false;

  constructor(
    private bsModalRef: BsModalRef,
    private enquiryService: EnquiryService,
    private spinner: NgxSpinnerService,
    private messageService: MessageService,
    private roleService: RoleService) { }

  ngOnInit(): void {
    this.initialize();
  }

  private initialize() {
    this.getEnquiryById();
    this.getEnquriesNotes();
  }

  close() {
    this.bsModalRef.hide();
  }

  private getEnquiryById() {
    this.spinner.show();
    this.enquiryService.getEnquiryById(this.enquiryId).subscribe(
      (result: Enquiry) => {
        console.log(result);
        this.enquiry = result;
        this.spinner.hide();
      },
      (error) => {
        this.enquiry = null;
        this.spinner.hide();
      }
    );
  }
  change(data:any){
    console.log(data)
  }

  enquiryChangeEvent() {
      if (this.enquiry.enquiryStatus && this.enquiry.enquiryStatus == 'Admitted') {
      
      if (this.classroomId == null) {
        this.isAdmittedSection = true;
      } else {
        this.isAdmittedSection = false;
      }
    } else {
      this.isAdmittedSection = false;
    }
    if (this.enquiry.enquiryStatus === 'Admitted' && !this.classroomId) {
      this.showAdmittedSection = true;
    } else {
      this.spinner.show();
      const payload = { enquiryId: this.enquiryId, enquiryStatus: this.enquiry.enquiryStatus };
      this.classroomId && (payload['classroomId'] = this.classroomId);
      this.enquiryService.updateEnquiryStatus(payload).subscribe((_result) => {
        this.spinner.hide();
        this.messageService.success('Enquiry status has been updated', 'Success');
        this.statusUpdated.next(true);
      }, (error) => {
        this.spinner.hide();
        this.messageService.error(error?.error?.status, error?.error?.message, 'Error');
      }
      );
    }
  }

  nextFollowupDateChangeEvent(event) {
    if (event && moment(this.enquiry.nextFollowUpDate).format('YYYY-MM-DD') !== moment(event).format('YYYY-MM-DD')) {
      this.spinner.show();
      this.enquiryService.updateEnquiryFollowupDate(this.enquiryId, moment(event).format('YYYY-MM-DD')).subscribe(
        (result) => {
          this.spinner.hide();
          this.messageService.success('Next followup date has been updated', 'Success');
        },
        (error) => {
          this.spinner.hide();
          this.messageService.error(error?.error?.status, error?.error?.message, 'Error');
        }
      );
    }
  }

  addEnquriesNotes() {
    if (!this.noteDescription || this.noteDescription && this.noteDescription === '') {
      return;
    }
    if (this.nextFollowUpDate == null) {
      this.isDate = true;
      return;
    } else {
      this.isDate = false;
    }
    const note: Notes = {
      enquiryId: this.enquiryId,
      description: this.noteDescription,
      nextFollowUpDate: moment(this.nextFollowUpDate).format('YYYY-MM-DD')
    }
    this.spinner.show();
    this.enquiryService.addEnquriesNotes(note).subscribe(
      (result: Notes) => {
        this.spinner.hide();
        this.noteDescription = null;
        this.nextFollowUpDate = null;
        this.getEnquriesNotes();
        this.messageService.success('Enquiry note has been added successfully', '');
      },
      (error) => {
        this.spinner.hide();
        this.messageService.error(error?.error?.status, error?.error?.message, 'Error');
      }
    );
  }

  getEnquriesNotes() {
    this.spinner.show();
    this.enquiryService.getNotes(this.enquiryId).subscribe(
      (result: Notes[]) => {
        this.notesList = result;
        this.spinner.hide();
      },
      (error) => {
        this.spinner.hide();
      }
    );
  }

  securityRights(group: string) {
    return this.roleService.securityRights(group);
  }
}
