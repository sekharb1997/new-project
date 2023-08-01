import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { SelectionType } from '@swimlane/ngx-datatable';
import { Exam, Student } from 'models';
import { NgxSpinnerService } from 'ngx-spinner';
import { ToastrService } from 'ngx-toastr';
import { MessageService, UploadService } from 'projects/common/src/public-api';
import Swal from 'sweetalert2';
import { ExaminationService } from '../../../core/service/examination.service';
import { HallTicketService } from '../../../core/service/hall-ticket.service';

@Component({
  selector: 'app-print-hall-ticket',
  templateUrl: './print-hall-ticket.component.html',
  styleUrls: ['./print-hall-ticket.component.scss']
})
export class PrintHallTicketComponent implements OnInit {

  classroomId: number;
  examinationId: number;
  studentData: Student[] = [];
  columnMetaInfo: any;
  selected = [];
  SelectionType = SelectionType;
  examinations: Exam[] = [];

  constructor(
    private spinner: NgxSpinnerService,
    private hallTicketService: HallTicketService,
    private examinationService: ExaminationService,
    private messageService: MessageService,
    private toastr: ToastrService,
    private upload: UploadService,
    private router: Router
  ) { }

  ngOnInit() { }


  getAllStudentData() {
    this.studentData = [];
    this.selected = [];
    if (!this.classroomId) {
      return;
    }
    this.spinner.show();
    const searchParams = {
      classroomId: this.classroomId,
    }
    this.hallTicketService.getSubjectHallTicketMapping(searchParams).subscribe((result) => {
      this.studentData = result;
      this.spinner.hide();
    }, (error) => {
      this.spinner.hide();
    });
  }

  classroomChangeEvent(event) {
    this.classroomId = event;
    this.getExamination();
  }

  setColumnConfig(column) {
    this.columnMetaInfo = column;
  }

  getHallTicket = () => {
    const data = {
      module: 'HallTickets',
      fileName: `${this.classroomId}/${this.examinationId}/${this.examinationId}`,
    };
    this.spinner.show();
    this.upload.getDocument(data).subscribe((res: any) => {
      if (!res.URL) {
        this.generateHallTicket(true);
      } else {
        Swal.fire({
          title: 'Please read before you proceed',
          icon: 'warning',
          html: `
          <span style="font-size: medium;">
          Hall ticket has already been generated.
          </span> <br>
          <span style="font-size: medium;">
          Would you like to download now or regenerate new one
          </span>
          `,
          showCloseButton: true,
          showCancelButton: true,
          focusConfirm: false,
          confirmButtonText: '<i class="fa fa-download" aria-hidden="true"></i>  Download',
          cancelButtonText: '<i class="fa fa-refresh" aria-hidden="true"></i> Regenerate',
          confirmButtonColor: '#3085d6',
          cancelButtonColor: '#3085d6',
        }).then((result) => {
          if (result.isConfirmed) {
            window.open(res.URL, '_blank');
          } else if (result.isDismissed && result.dismiss === Swal.DismissReason.cancel) {
            this.generateHallTicket(true);
          }
        });
      }
      this.spinner.hide();
    }, (err) => {
      this.generateHallTicket(true);
      this.spinner.hide();
    });
  }

  generateHallTicket = (reGenerateFlag?: boolean) => {
    if (!this.classroomId) {
      this.toastr.error('Please select Class/Section');
      return;
    }
    if (!this.examinationId) {
      this.toastr.error('Please select Exam');
      return;
    }
    this.spinner.show();
    const searchParams = {
      classroomId: this.classroomId,
      examinationId: this.examinationId,
      reGenerateFlag
    };
    this.hallTicketService.downloadHallTickets(searchParams, this.studentData).subscribe((result) => {
      if (result?.url) {
        window.open(result?.url, '_blank');
      } else {
        this.toastr.error('Template is not avilable');
      }
      this.spinner.hide();
    }, (err) => {
      this.toastr.error(err.error.message, err?.error?.status, {
        timeOut: 10000
      }).onTap.subscribe(_ => this.router.navigateByUrl('/examination-setup', {
        state: {
          classroomId: this.classroomId
        }
      }));
      this.spinner.hide();
    });
  }

  getExamination() {
    this.examinationId = null;
    this.spinner.show();
    this.examinationService.getExaminationByClassroom({ classroomId: this.classroomId, status: true }).subscribe(
      (res: Exam[]) => {
        this.examinations = res;
        this.spinner.hide();
      },
      (error) => {
        this.examinations = [];
        this.spinner.hide();
      }
    );
  }

}
