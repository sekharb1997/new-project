import { Component, OnInit } from "@angular/core";
import { LeaveService } from "@hr-core";
import { BsModalRef, BsModalService } from "ngx-bootstrap/modal";
import { RoleService } from "projects/common/src/lib";
import { AddEditLeavePolicyComponent } from "../add-edit-leave-policy/add-edit-leave-policy.component";
import { ToastrService } from "ngx-toastr";

@Component({
    templateUrl: "./leave-policy-setup.component.html",
    styleUrls: ["leave-policy-setup.component.scss"],
})
export class LeavePolicySetupComponent implements OnInit {
    leavePolicyData: any[];
    leavePolicyModalRef: BsModalRef;

    constructor(private leaveService: LeaveService, private modalService: BsModalService, private roleService: RoleService,
        private toastr: ToastrService) {}

    ngOnInit() {
        this.getLeavePolicyData();
    }

    private getLeavePolicyData() {
        this.leavePolicyData = [];
        this.leaveService.getLeavePolicy().subscribe((res) => {
            for (const key in res) {
                if (Object.prototype.hasOwnProperty.call(res, key)) {
                    const element = res[key];
                    const designation = key.toLocaleLowerCase();
                    this.leavePolicyData.push({
                        designation: designation,
                        title: `${key}: ${element.length}`,
                        leaves: {
                            casual: this.calcLeaves(element.filter((x) => x.leaveType === "Casual")),
                            sick: this.calcLeaves(element.filter((x) => x.leaveType === "Sick")),
                            earned: this.calcLeaves(element.filter((x) => x.leaveType === "Earned")),
                        },
                        term: element.length > 0 ? element[0].frequency : "",
                        data: element,
                    });
                }
            }
        });
    }

    private calcLeaves(data) {
        let calc = 0;
        data.forEach((element) => {
            calc += element.numberOfLeaves;
        });
        return calc;
    }

    addEditLeavePolicy(rowIndex?: number, designationIndex?: number) {
        let initialState;
        if (rowIndex !== undefined && rowIndex !== null) {
            const leaveData = this.leavePolicyData[designationIndex].data[rowIndex];
            initialState = {
                leavePolicyData: { ...leaveData },
            };
        } else {
            initialState = {
                leavePolicyData: null,
            };
        }

        this.leavePolicyModalRef = this.modalService.show(AddEditLeavePolicyComponent, { initialState, class: "modal-lg" });
        this.leavePolicyModalRef.content.onClose.subscribe((result) => {
            if (result) {
                this.getLeavePolicyData();
            }
        });
    }

    deleteLeavePolicy(designationIndex: number, index: number, leaveRequestId: number) {
        this.leaveService.deleteLeavePolicy(leaveRequestId).subscribe((deleteRes) => {
            if (deleteRes) {
                this.toastr.success('Request has been submitted successfully.','Success');
                this.getLeavePolicyData();
            }
        });
    }

    securityRights(group: string) {
        return this.roleService.securityRights(group);
    }
}
