import { Component, OnInit } from "@angular/core";
import { BsModalRef, BsModalService } from "ngx-bootstrap/modal";
import { RoleService } from "projects/common/src/lib";
import { RemarksService } from "../../core/service";
import { AddEditRemarkComponent } from "../../shared/components";
import { ToastrService } from "ngx-toastr";

@Component({
    templateUrl: "./remarks.component.html",
    styleUrls: ["remarks.component.scss"],
})
export class RemarksComponent implements OnInit {
    modalRef: BsModalRef;
    teacherRemarkData: any[] = [];
    showNote = true;
    showInactive = false;

    constructor(private modalService: BsModalService, private remarksService: RemarksService, 
        private roleService: RoleService,private toastr: ToastrService) { }

    ngOnInit() {
        this.getRemarkData();
    }

    getRemarkData() {
        let data ={};
        if(this.showInactive) {
             data = {
                showInactive: true,
            };
        } else {
            data = {};
        }
        this.remarksService.getTeacherRemarkSetup(data).subscribe(
            (res) => {
                this.teacherRemarkData = res;
            },
            (error) => {
                this.teacherRemarkData = [];
            }
        );
    }

    addEditRemark(rowIndex?: number) {
        const data = this.teacherRemarkData[rowIndex];
        const initialState = {
            teacherRemarkData: { ...data },
        };
        this.modalRef = this.modalService.show(AddEditRemarkComponent, { initialState });
        this.modalRef.content.onClose.subscribe((result) => {
            if (result) {
                this.getRemarkData();
            }
        });
    }

    deleteRemark( index, id) {
        const data = {
            teacherRemarksId: id,
        };
        this.remarksService.deleteTeacherRemarkSetup(data).subscribe((deleteRes) => {
            this.toastr.success('Request has been submitted successfully.','Success');
            this.getRemarkData();
        });
    }

    securityRights(group: string) {
        return this.roleService.securityRights(group);
    }
}
