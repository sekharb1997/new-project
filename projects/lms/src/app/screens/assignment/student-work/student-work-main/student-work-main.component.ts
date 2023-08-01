import { Component, OnInit, Input } from '@angular/core';
import { AssignmentStudentMapping, Assignment , StudentWorkAccordion} from 'models';
import { BsModalRef } from 'ngx-bootstrap/modal';
import { NgxSpinnerService } from 'ngx-spinner';
import { MessageService, ThemeHelpersService } from 'projects/common/src/public-api';
import { RoleService } from 'projects/common/src/lib';
import { AssignmentService } from "projects/lms/src/app/core/service/assignment.service";

@Component({
  selector: 'app-student-work-main',
  templateUrl: './student-work-main.component.html',
  styleUrls: ['./student-work-main.component.scss']
})
export class StudentWorkMainComponent implements OnInit {

  @Input()
  studentMappings: AssignmentStudentMapping[];
  
  dueStudentMappings: AssignmentStudentMapping[] = [];
  submittedStudentMappings: AssignmentStudentMapping[] = [];
  reviewedStudentMappings: AssignmentStudentMapping[] = [];

  assignment: Assignment;

  selectedStudent: AssignmentStudentMapping = null;
  studentMappingModalRef: BsModalRef;
  updateStudentInfo : boolean = false;
  leftPannelAccordion: StudentWorkAccordion;

  constructor( private assignmentService: AssignmentService,
    private spinner: NgxSpinnerService,
    private messageService: MessageService,
    private roleService: RoleService,
    private themeHelper: ThemeHelpersService) { }

  ngOnInit(): void {
    this.resetStudentWorkLeftPannelAccordion();
    if ( this.studentMappings &&  this.studentMappings.length > 0) {
      this.assignment = this.studentMappings[0].assignment;
      this.dueStudentMappings =  this.studentMappings.filter(student => (student.status == "DUE" || student.status == "INPROGRESS"));
      this.submittedStudentMappings =  this.studentMappings.filter(student => student.status == "SUBMITTED");
      this.reviewedStudentMappings =  this.studentMappings.filter(student => student.status == "REVIEWED");  
    }
  }

  resetStudentWorkLeftPannelAccordion() {
    this.leftPannelAccordion = {
      due: false,
      submitted: false,
      reviewed: false,
    }
  }

  updateStudentMappingList(feedbackResp: any) {
    
    if (this.selectedStudent && this.selectedStudent.assignment && this.selectedStudent.assignment.assignmentId && this.selectedStudent.assignment.classroomId) {
      this.getStudentsMappingByAssignmentId(this.selectedStudent.assignment.classroomId, this.selectedStudent.assignment.assignmentId);
    }
    if (!feedbackResp || !feedbackResp.updateStudentInfo) {
      this.selectedStudent = null;
    }
    
  }

  private getStudentsMappingByAssignmentId(classroomId, assignmentId) {
    this.studentMappings = [];
    this.spinner.show();
    let data = {
      classroomId: classroomId,
      assignmentId: assignmentId
    }
     this.assignmentService.getStudentsByAssignmentId(data).subscribe((resp: any) => {
      console.log("studentMapping", resp)
      // this.studentMappings = studentMapping;
      this.studentMappings = resp;
      if ( this.studentMappings &&  this.studentMappings.length > 0) {
        this.assignment = this.studentMappings[0].assignment;
        this.dueStudentMappings =  this.studentMappings.filter(student => (student.status == "DUE" || student.status == "INPROGRESS"));
        this.submittedStudentMappings =  this.studentMappings.filter(student => student.status == "SUBMITTED");
        this.reviewedStudentMappings =  this.studentMappings.filter(student => student.status == "REVIEWED");  
      }
      if (this.updateStudentInfo && this.selectedStudent && this.selectedStudent.studentAssignmentId) {
        this.selectedStudent =  this.studentMappings.find(student => student.studentAssignmentId == this.selectedStudent.studentAssignmentId);
      } else {
        this.selectedStudent = null;
      }
     
      this.spinner.hide();
    },
        error => {
            this.studentMappings = [];
            this.spinner.hide();
            this.messageService.error(error?.error?.status, error?.error?.message, 'Error');
        });
  }

  actionButton(event) {
    event.stopPropagation();
  }

  selectedStudentInfo(student) {
    console.log("selected student", student);
    this.selectedStudent = student;
    this.updateStudentInfo = false;
    this.themeHelper.updateListener('select:studentwork', student);
  }

  closeNonSubmittedAccordion() {
    console.log("closeNonSubmittedAccordion");
    this.selectedStudent = null;
    this.resetStudentWorkLeftPannelAccordion();
    this.leftPannelAccordion.submitted = true;
  }

  closeNonDueAccordion() {
    console.log("closeNonDueAccordion");
    this.selectedStudent = null;
    this.resetStudentWorkLeftPannelAccordion();
    this.leftPannelAccordion.due = true;
  }


  closeNonReviewedAccordion() {
    console.log("closeNonReviewedAccordion");
    this.selectedStudent = null;
    this.resetStudentWorkLeftPannelAccordion();
    this.leftPannelAccordion.reviewed = true;
  }

  securityRights(group: string) {
    return this.roleService.securityRights(group);
  }

}
