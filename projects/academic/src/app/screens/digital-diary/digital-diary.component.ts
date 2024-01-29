import { Component, OnInit } from '@angular/core';
import { AcademicTimetable, AcademicTimeTableList, Timetable, Weekday } from 'models';
import { BsModalRef, BsModalService } from 'ngx-bootstrap/modal';
import { NgxSpinnerService } from 'ngx-spinner';
import { DefaultDateOption, MessageService, RoleService } from 'projects/common/src/lib';
import Swal from 'sweetalert2';
import { TimetableService } from '../../core/service';
import { BsDatepickerConfig } from 'ngx-bootstrap/datepicker';
import { DigitalDiaryService } from '../../core/service/digital-diary.service';
import {
  CommonConstant
} from "projects/common/src/public-api";
import { AddEditDigitalDiaryComponent } from './add-edit-digital-diary/add-edit-digital-diary.component';
import * as moment from 'moment';
import { ToastrService } from 'ngx-toastr';
//import { AddEditPeriodComponent } from './add-edit-period/add-edit-period.component';
//import { AddNewPeriodComponent } from './add-new-period/add-new-period.component';

@Component({
  selector: 'app-digital-diary',
  templateUrl: './digital-diary.component.html',
  styleUrls: ['./digital-diary.component.scss']
})
export class DigitalDiaryComponent implements OnInit {

  classroomId: number;
  digitalDiaryTable = [];
  total = 0;
  modalRef: BsModalRef;
  timetable: any = {};
  bsConfig: Partial<BsDatepickerConfig> = {
    ...DefaultDateOption
  };
  fromDate: string;

  constructor(
    private digitalDiaryService: DigitalDiaryService,
    private spinner: NgxSpinnerService,
    private modalService: BsModalService,
    private messageService: MessageService,
    private roleService: RoleService,
    private toaster:ToastrService
  ) { }

  ngOnInit(): void { }

  get isBackDate(){
    const now = new Date();
    const fromDate = (new Date(this.fromDate));
    now.setHours(0,0,0,0);

    if(fromDate<now){
      return true;
    }
    return false;
  }

  filter() {
    this.getDigitalDiary();
  }

  getDigitalDiary() {
    if (!this.classroomId) {
      return;
    }
    if (!this.fromDate) {
      return;
    }

    this.digitalDiaryTable = [];
    this.total = 0;

    this.spinner.show();
    const params = {
      // classRoomId:4640,
      // schoolCode:1275,
      // date:"2024-01-09"
      classroomId: this.classroomId,
      date: moment(new Date(this.fromDate)).format('YYYY-MM-DD')
    }
    this.digitalDiaryService.getDigitalDiary(params).subscribe(
      (res) => {
        if (res) {
          this.total = res.length;
          this.digitalDiaryTable = res;
        }
        this.spinner.hide();
      },
      (error) => {
        this.toaster.error(error?.error?.message)
        this.spinner.hide();
      }
    );
  }

  add(){

    if(!this.classroomId || !this.fromDate){
      this.toaster.error("Please select filter");
      return;
    }

    const initialState = {
      classroomId:this.classroomId,
      fromDate:this.fromDate
    };

    this.modalRef = this.modalService.show(AddEditDigitalDiaryComponent, { initialState, class: "modal-lg" });
    this.modalRef.content.onClose.subscribe((result) => {
      if (result) {
        this.filter();
      }
    });
  }

  edit(row){

    if(!this.classroomId || !this.fromDate){
      this.toaster.error("Please select filter");
      return;
    }

    const initialState = {
      obj:row,
      classroomId:this.classroomId,
      fromDate:this.fromDate
    };

    this.modalRef = this.modalService.show(AddEditDigitalDiaryComponent, { initialState, class: "modal-lg" });
    this.modalRef.content.onClose.subscribe((result) => {
      if (result) {
        this.filter();
      }
    });
  }

  delete(modal, obj){
    
    this.digitalDiaryService.deleteDigitalDiary({digitalDiaryId:obj.digitalDiaryId}).subscribe((res:any) => {
      this.toaster.success(res.response);
      this.getDigitalDiary();
    });
  }

  publishToggle(modal, obj){
    obj.status = (obj.status == "PENDING")?'PUBLISHED':'PENDING';
    this.digitalDiaryService.updateDigitalDiary(obj).subscribe((res) => {
      this.getDigitalDiary();
    });
  }

  securityRights(group: string) {
    return this.roleService.securityRights(group);
  }
}
