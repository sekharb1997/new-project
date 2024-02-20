import { Component, OnInit } from "@angular/core";
import { BsModalRef, BsModalService } from "ngx-bootstrap/modal";
import { RoleService } from "projects/common/src/lib";
import { RemarksService, ResultService } from "../../core/service";
import { AddEditRemarkComponent, AddEditResultComponent } from "../../shared/components";
import { ToastrService } from "ngx-toastr";

@Component({
    templateUrl: "./result.component.html",
    styleUrls: ["result.component.scss"],
})
export class ResultComponent implements OnInit {
    modalRef: BsModalRef;
    resultData: any[] = [];
    showNote = true;
    showInactive = false;

    constructor(private modalService: BsModalService, private resultService: ResultService, 
        private roleService: RoleService,
        private toastr: ToastrService) {}

    ngOnInit() {
        this.getResultData();
    }

    getResultData() {
        let data ={};
        if(this.showInactive) {
             data = {
                showInactive: true,
            };
        } else {
            data = {};
        }
        this.resultService.getStudentResultSetup(data).subscribe(
            (res) => {
                this.resultData = res;
            },
            (error) => {
                this.resultData = [];
            }
        );
    }

    addEditResult(rowIndex?: number) {
        const data = this.resultData[rowIndex];
        const initialState = {
            resultData: { ...data },
        };
        this.modalRef = this.modalService.show(AddEditResultComponent, { initialState });
        this.modalRef.content.onClose.subscribe((result) => {
            if (result) {
                this.getResultData();
            }
        });
    }

    deleteResult( index, id) {
        const data = {
            studentResultSetupId: id,
        };
        this.resultService.deleteStudentResultSetup(data).subscribe((deleteRes) => {
            this.toastr.success('Request has been submitted successfully.','Success');
            this.getResultData();
        });
    }

    securityRights(group: string) {
        return this.roleService.securityRights(group);
    }
}
