import { Component, OnInit } from '@angular/core';
import { AssignmentStudentMapping, Assignment} from 'models';
import { BsModalRef } from 'ngx-bootstrap/modal';
import { NgxSpinnerService } from 'ngx-spinner';
import { MessageService } from 'projects/common/src/public-api';
import { RoleService } from 'projects/common/src/lib';
import { AssignmentService } from "projects/lms/src/app/core/service/assignment.service";

@Component({
  selector: 'app-student-work',
  templateUrl: './student-work.component.html',
  styleUrls: ['./student-work.component.scss']
})
export class StudentWorkComponent implements OnInit {

  queryParamObj: any;
  studentMappings: AssignmentStudentMapping[] = [];
  assignment: Assignment;
  studentMappingModalRef: BsModalRef;
  emptyAssignmentMsg: any;

  constructor(
   
    private assignmentService: AssignmentService,
    private spinner: NgxSpinnerService,
    private messageService: MessageService,
    private roleService: RoleService) { 

  }

  ngOnInit(): void {
    
    this.queryParamObj = {
      disableFilters : {
        addAssignment: true
      }
    }

   this.emptyAssignmentMsg = "Please select above inputs fileds.";
  }



  filterData(filterValues: any) {
    console.log("filterValues", filterValues)
   
    if (filterValues.classroomId && filterValues.assignmentId) {
      this.emptyAssignmentMsg = "Student not found for given inputs.";
      this.getStudentsMappingByAssignmentId(filterValues.classroomId, filterValues.assignmentId);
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
      }
     
      this.spinner.hide();
    },
        error => {
            this.studentMappings = [];
            this.spinner.hide();
            this.messageService.error(error?.error?.status, error?.error?.message, 'Error');
        });
  }


  securityRights(group: string) {
      return this.roleService.securityRights(group);
  }

  updateStudentMappingList(feedbackResp: any) {
    if (feedbackResp &&  feedbackResp.assignmentId && feedbackResp.classroomId) {
      this.getStudentsMappingByAssignmentId(feedbackResp.classroomId, feedbackResp.assignmentId);
    }
  }

}
