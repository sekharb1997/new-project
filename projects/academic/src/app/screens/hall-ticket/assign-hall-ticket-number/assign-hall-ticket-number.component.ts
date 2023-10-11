import { Component, OnInit } from '@angular/core';
import { NgxSpinnerService } from 'ngx-spinner';
import { ToastrService } from 'ngx-toastr';
import { RoleService } from 'projects/common/src/lib';
import { HallTicketService } from '../../../core/service/hall-ticket.service';

@Component({
  selector: 'app-assign-hall-ticket-number',
  templateUrl: './assign-hall-ticket-number.component.html',
  styleUrls: ['./assign-hall-ticket-number.component.scss']
})
export class AssignHallTicketNumberComponent implements OnInit {

  isEditable = false;
  classroomId: number;
  columnMetaInfo: any;
  studentData: any[] = [];
  studentDataBackup: any[] = [];

  constructor(
    private spinner: NgxSpinnerService,
    private hallTicketService: HallTicketService,
    private roleService: RoleService,
    private toastr: ToastrService
  ) { }

  ngOnInit(): void {
  }

  edit() {
    this.isEditable = true;
  }

  cancel() {
    this.studentData = JSON.parse(JSON.stringify(this.studentDataBackup));
    this.isEditable = false;
  }

  classroomChangeEvent(event) {
    this.classroomId = event;
  }

  setColumnConfig(column) {
    this.columnMetaInfo = column;
    console.log(this.columnMetaInfo)
  }

  getAllStudentData() {
    this.studentData = [];
    this.isEditable = false;
    this.studentDataBackup = [];
    if (!this.classroomId) {
      return;
    }
    this.spinner.show();
    const searchParams = {
      classroomId: this.classroomId,
    }
    this.hallTicketService.getSubjectHallTicketMapping(searchParams).subscribe((result) => {
      this.studentData = result;
      this.studentDataBackup = JSON.parse(JSON.stringify(result));
      this.spinner.hide();
    }, (error) => {
      this.studentData = [];
      this.studentDataBackup = [];
      this.spinner.hide();
    });
  }

  save() {
    this.spinner.show();
    this.hallTicketService.addOrUpdateStudentHallTicketMapping(this.studentData).subscribe((result) => {
      this.getAllStudentData();
      this.cancel();
    }, (error) => {
      this.spinner.hide();
      if (error.status === 400) {
        this.toastr.error(error['error'].message, 'Error');
      } else {
        this.cancel();
      }
    });
  }

  securityRights(group: string) {
    return this.roleService.securityRights(group);
  }
}
