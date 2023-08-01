import { Component, OnInit } from '@angular/core';
import { AssignmentStudentMapping, StudentWorkAccordion } from 'models';
import { BsModalService } from 'ngx-bootstrap/modal';
import { NgxSpinnerService } from 'ngx-spinner';
import { MessageService } from 'projects/common/src/public-api';
import { RoleService, ThemeHelpersService } from 'projects/common/src/lib';
import { AssignmentService } from "projects/lms/src/app/core/service/assignment.service";


@Component({
  selector: 'app-student-assignment',
  templateUrl: './student-assignment.component.html',
  styleUrls: ['./student-assignment.component.scss']
})
export class StudentAssignmentComponent implements OnInit {

  queryParamObj: any;
  selectedAssignment: AssignmentStudentMapping = null;
  assignments: AssignmentStudentMapping[] = [];
  dueStudentMappings: AssignmentStudentMapping[] = [];
  submittedStudentMappings: AssignmentStudentMapping[] = [];
  reviewedStudentMappings: AssignmentStudentMapping[] = [];

  emptyAssignmentMsg: any;
  leftPannelAccordion: StudentWorkAccordion;

  constructor(
    private assignmentService: AssignmentService,
    private modalService: BsModalService,
    private spinner: NgxSpinnerService,
    private messageService: MessageService,
    private roleService: RoleService,
    private themeHelper: ThemeHelpersService) {

    }


  ngOnInit(): void {
    this.resetStudentWorkLeftPannelAccordion();
    this.queryParamObj = {
      disableFilters : {
        academicYear: true,
        assignmentId: true
      }
    }
    this.emptyAssignmentMsg = "Please select above inputs fileds.";

    // this.getAssignments("2019-20", "4642", "3217", "15104");

    if ( this.assignments &&  this.assignments.length > 0) {
      this.dueStudentMappings =  this.assignments.filter(student => (student.status == "DUE" || student.status == "INPROGRESS"));
      this.submittedStudentMappings =  this.assignments.filter(student => student.status == "SUBMITTED");
      this.reviewedStudentMappings =  this.assignments.filter(student => student.status == "REVIEWED");  
    }
  }

  ngAfterContentChecked(): void {
    if ( this.assignments &&  this.assignments.length > 0) {
      this.dueStudentMappings =  this.assignments.filter(student => (student.status == "DUE" || student.status == "INPROGRESS"));
      this.submittedStudentMappings =  this.assignments.filter(student => student.status == "SUBMITTED");
      this.reviewedStudentMappings =  this.assignments.filter(student => student.status == "REVIEWED");  
    }
  }


  filterData(filterValues: any) {
    console.log("filterValues", filterValues)

    if (filterValues.academicYear && filterValues.classroomId && filterValues.subjectId) {
      this.emptyAssignmentMsg = "Assignments not found for given inputs.";
      let studentProfileId = window.sessionStorage.getItem('studentProfileId');
    //  filterValues.subjectId = "3217"
      this.getAssignments(filterValues.academicYear, filterValues.classroomId, filterValues.subjectId, studentProfileId);
    }

  }

  updateStudentMappingList(feedbackResp: any) {
    if (this.selectedAssignment && this.selectedAssignment.assignment && this.selectedAssignment.studentProfile && this.selectedAssignment.assignment.academicYear && this.selectedAssignment.assignment.classroomId && this.selectedAssignment.assignment.subjectId && this.selectedAssignment.studentProfile.studentProfileId) {
      this.getAssignments(this.selectedAssignment.assignment.academicYear,this.selectedAssignment.assignment.classroomId, this.selectedAssignment.assignment.subjectId, this.selectedAssignment.studentProfile.studentProfileId);
    }
  }


  private getAssignments(academicYear, classroomId, subjectId, studentProfileId) {
      this.assignments = [];
      this.spinner.show();
      let data = {
        academicYear: academicYear,
        classroomId: classroomId,
        subjectId: subjectId,
        studentProfileId: studentProfileId
      }
       this.assignmentService.getAssignmentsByStudentProfileId(data).subscribe((assignments: AssignmentStudentMapping[]) => {
          this.assignments = assignments;
          this.spinner.hide();
      },
          error => {
              this.assignments = [];
              this.spinner.hide();
              this.messageService.error(error?.error?.status, error?.error?.message, 'Error');
      });
  }


  selectAssignment(assignment) {
    console.log("selected student", assignment)
      this.selectedAssignment = assignment;
      this.themeHelper.updateListener('select:assignment', assignment);
  }

  closeNonSubmittedAccordion() {
    console.log("closeNonSubmittedAccordion");
    this.selectedAssignment = null;
    this.resetStudentWorkLeftPannelAccordion();
    this.leftPannelAccordion.submitted = true;
  }

  closeNonDueAccordion() {
    console.log("closeNonDueAccordion");
    this.selectedAssignment = null;
    this.resetStudentWorkLeftPannelAccordion();
    this.leftPannelAccordion.due = true;
  }


  closeNonReviewedAccordion() {
    console.log("closeNonReviewedAccordion");
    this.selectedAssignment = null;
    this.resetStudentWorkLeftPannelAccordion();
    this.leftPannelAccordion.reviewed = true;
  }

  resetStudentWorkLeftPannelAccordion() {
    this.leftPannelAccordion = {
      due: false,
      submitted: false,
      reviewed: false,
    }
  }

  securityRights(group: string) {
      return this.roleService.securityRights(group);
  }

}
