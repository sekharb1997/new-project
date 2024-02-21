import { Component, OnInit } from '@angular/core';
import { Assignment } from 'models';
import { BsModalRef, BsModalService } from 'ngx-bootstrap/modal';
import { NgxSpinnerService } from 'ngx-spinner';
import { AddEditAssignmentComponent} from "../add-edit-assignment/add-edit-assignment.component";
import { MessageService, ThemeHelpersService } from 'projects/common/src/public-api';
import { RoleService } from 'projects/common/src/lib';
import { AssignmentService } from "projects/lms/src/app/core/service/assignment.service";
import {AssignmentStudentMappingPopupComponent} from "./assignment-student-mapping-popup/assignment-student-mapping-popup.component";
import { ToastrService } from 'ngx-toastr';


@Component({
  selector: 'app-draft',
  templateUrl: './draft.component.html',
  styleUrls: ['./draft.component.scss']
})
export class DraftComponent implements OnInit {


  queryParamObj: any;
  selectedAssignment: Assignment = null;
  assignments: Assignment[] = [];
  assignmentModalRef: BsModalRef;
  emptyAssignmentMsg: any = "";
  constructor(
   
    private assignmentService: AssignmentService,
    private modalService: BsModalService,
    private spinner: NgxSpinnerService,
    private messageService: MessageService,
    private roleService: RoleService,
    private themeHelper: ThemeHelpersService,
    private toastr: ToastrService
    ) { 

    }
  

  ngOnInit(): void {
    this.queryParamObj = {
      disableFilters : {
        academicYear: true,
        assignmentId: true
      }
    }
    this.emptyAssignmentMsg = "Please select above inputs fileds.";
  }

  filterData(filterValues: any) {
    console.log("filterValues", filterValues)
    if (filterValues.chapterId) {
      this.emptyAssignmentMsg = "Assignments not found for given inputs.";
      this.getAssignments(filterValues.chapterId);
    }
  }


  private getAssignments(chapterId) {
      this.assignments = [];
      this.spinner.show();
      let data = {
         chapterId: chapterId,
         status: "DRAFT"
      }
       this.assignmentService.getAssignmentsByChapterId(data).subscribe((assignmentList: Assignment[]) => {
          this.assignments = assignmentList;
          if (this.selectedAssignment) {
            this.selectedAssignment = this.assignments.find((assignment) => assignment.assignmentId === this.selectedAssignment.assignmentId);
          }
          this.spinner.hide();
      },error => {
              this.assignments = [];
              this.spinner.hide();
              this.messageService.error(error?.error?.status, error?.error?.message, 'Error');
      });
  }

  actionButton(event) {
      event.stopPropagation();
  }

  selectAssignment(assignment) {
      this.selectedAssignment = assignment;
      this.themeHelper.updateListener('reload:draft:details', assignment);
  }

  deleteAssignment( assignment) {
    const data = {
      assignmentId: assignment.assignmentId
    };
    this.assignmentService.removeByParams(data).subscribe((res) => {
      this.toastr.success('Request has been submitted successfully.','Success');
      if (assignment.chapterId) {
        this.getAssignments(assignment.chapterId);
      }
      if (this.selectedAssignment && this.selectedAssignment.assignmentId == assignment.assignmentId) {
        this.selectedAssignment = null;
      }
       
    });
  }

  editAssignment(assignment) {
      const initialState = {
        assignmentData: { ...assignment },
      };
      this.addEditAssignment(initialState);
  }

  private addEditAssignment(initialState) {
       this.assignmentModalRef = this.modalService.show(AddEditAssignmentComponent, { initialState, class: "modal-lg" });
      this.assignmentModalRef.content.onClose.subscribe(result => {
          if (result) {
            console.log("result", result)
            if (initialState.assignmentData.chapterId) {
              this.getAssignments(initialState.assignmentData.chapterId);
            }
          }
      });
  }

  pushAssignment(selectedAssignment) {

    if (!selectedAssignment) {
      return;
    }

    let initialState;
    initialState = {
      assignmentData: { ...selectedAssignment },
      isUnPublish: false
    };
    this.assignmentModalRef = this.modalService.show(AssignmentStudentMappingPopupComponent, { initialState, class: "modal-lg" });
    this.assignmentModalRef.content.onClose.subscribe((result) => {
        if (result) {
          if(initialState.assignmentData.chapterId) {
            this.selectedAssignment = null;
            this.getAssignments(initialState.assignmentData.chapterId);
          }
          // if (this.group.value.chapterId) {
          //   this.filter.emit(this.group.value);
          // }
        }
    });

  }

  securityRights(group: string) {
      return this.roleService.securityRights(group);
  }

}
