import { Component, Output, EventEmitter } from "@angular/core";
import { ActivatedRoute } from "@angular/router";
import {
    CommonConstant,
} from "projects/common/src/public-api";
import { NgxSpinnerService } from "ngx-spinner";
import { StudentService } from "@student-core";
import { Student, FeedBackRequest } from "models";
import { BsModalRef, BsModalService } from 'ngx-bootstrap/modal';
import { AddEditFeedbackPopupComponent } from './add-edit-popup/add-edit-popup.component';
import { RoleService } from "projects/common/src/lib";
import { ToastrService } from "ngx-toastr";
@Component({
    templateUrl: "./feedback.component.html",
    styleUrls: ["feedback.component.scss"],
})
export class StudentFeedbackComponent {
    title: string = "Feedback";
    studentData: Student[] = [];
    feedbackRequestData: FeedBackRequest[] = [];
    loading: boolean;
    studentProfileId: number;
    search: { [key: string]: any } = {
        orderBy: "rollNbr",
        direction: "desc",
        size: CommonConstant.defaultPageSize,
        page: 0,
    };
    total: number;
    private student: Student;
    leaveModalRef: BsModalRef;
    classrooms: any = [];
    classroomId: number;

    @Output()
    change: EventEmitter<any> = new EventEmitter();

    constructor(
        private activatedRoute: ActivatedRoute,
        private spinner: NgxSpinnerService,
        private studentService: StudentService,
        private modalService: BsModalService,
        private roleService: RoleService,
        private toastr: ToastrService
    ) {
    }

    ngOnInit() {
        this.student = this.activatedRoute.snapshot.parent.data.studentData;
        // this.classroomId ??= this.classrooms[0].classroomId;
        // this.getStudentFeedback();
        this.getClassrooms();
    }

    getStudentFeedback() {
        this.loading = true;
        this.spinner.show();
        this.studentService.getFeedback(this.student.studentProfileId, this.classroomId).subscribe(
            (result) => {
                this.total = result.totalElements;
                this.feedbackRequestData = result.content;
                this.loading = false;
                this.spinner.hide();
            },
            () => {
                this.loading = false;
                this.spinner.hide();
            }
        );
    }
    //
    // addEditLeaveRequest(rowIndex?: number) {
    //     const feedbackData = this.feedbackRequestData[rowIndex];
    //     const initialState = {
    //         feedbackRequestData: { ...feedbackData },
    //         studentProfileId: this.student.studentProfileId
    //     };
    //     this.leaveModalRef = this.modalService.show(AddEditFeedbackPopupComponent, { initialState, class: "modal-lg" });
    //     this.leaveModalRef.content.onClose.subscribe((result) => {
    //         if (result) {
    //             this.getStudentFeedback();
    //         }
    //     });
    // }

    deleteLeaveRequest(index: number, feedbackId: number) {
        this.loading = true;
        this.studentService.deleteFeedback(feedbackId).subscribe(
            (deleteRes) => {
                this.loading = false;
                this.toastr.success('Request has been submitted successfully.','Success');
                this.getStudentFeedback();
            },
            () => (this.loading = false)
        );
    }

    setPage(pageInfo) {
        this.search.page = pageInfo.offset;
        this.getStudentFeedback();
    }

    onSort(event) {
        const sort = event.sorts[0];
        this.search.orderBy = sort.prop;
        this.search.direction = sort.dir;
        this.setPage({ offset: 0 });
    }

    filterChanged() {
        this.setPage({ offset: 0 });
    }

    getClassrooms() {
        this.spinner.show();
        this.studentService.getStudentClasses(this.student.studentProfileId).subscribe(res => {
            this.spinner.hide();
            if (res) {
                this.classrooms = res;
                if (!this.classroomId) {
                    this.classroomId = this.classrooms[0].classroomId;
                    this.getStudentFeedback();
                }
            }
        }, error => {
            this.spinner.hide();
        });
    }

    securityRights(group: string) {
        return this.roleService.securityRights(group);
    }
}
