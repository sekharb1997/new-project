import { Component, OnInit } from '@angular/core';
import { Shift } from 'models';
import { BsModalRef, BsModalService } from 'ngx-bootstrap/modal';
import { NgxSpinnerService } from 'ngx-spinner';
import { AttendanceService } from '@attendance-core';
import { AddEditShiftComponent } from './add-edit-shift/add-edit-shift.component';
import { MessageService } from 'projects/common/src/public-api';
import { RoleService, ThemeHelpersService } from 'projects/common/src/lib';
import { ProfileType } from "../../../../../model/enum/ProfileType";
import { ActivatedRoute } from "@angular/router";

@Component({
    templateUrl: './dashboard.component.html',
    styleUrls: ['dashboard.component.scss']
})

export class DashboardComponent implements OnInit {

    profileTypeOptions: string[] = [ProfileType.Employee, ProfileType.Student];
    selectedShift: Shift = null;
    shifts: Shift[] = [];
    timeToolTip: string = '';
    typeToolTip: string = '';
    shiftModalRef: BsModalRef;
    shiftSetupFor: string = 'Student';

    constructor(
        private attendanceService: AttendanceService,
        private modalService: BsModalService,
        private spinner: NgxSpinnerService,
        private messageService: MessageService,
        private roleService: RoleService,
        private themeHelper: ThemeHelpersService,
        private activedRoute: ActivatedRoute) {
            // this.themeHelper.listen().subscribe(data=>{
            //     if(data[0] === 'change:shift') {
            //         this.getShifts();
            //         setTimeout(()=>{
            //             const selectedShifts =  this.shifts.filter(ele=> ele.shiftId == this.selectedShift.shiftId);
            //             this.themeHelper.updateListener('select:shift', selectedShifts);
            //         },200);
            //     }
            // })
        }

    ngOnInit() {
        this.getQueryData();
    }

    private getQueryData() {
        this.activedRoute.queryParams.subscribe(result => {
            this.setData(result);
            this.getShifts();
        });
    }

    private setData(params) {
        this.selectedShift =  null;
        this.shiftSetupFor = params.profileType;
    }

    private getShifts() {
        this.shifts = [];
        this.spinner.show();
        this.attendanceService.getShifts(this.shiftSetupFor).subscribe((shifts: Shift[]) => {
            this.shifts = shifts;
                if(this.selectedShift && this.selectedShift.shiftId)
                {
                    const filterredShift = this.shifts.filter( x => x.shiftId == this.selectedShift.shiftId);
                    if(filterredShift && filterredShift[0])
                    {
                        this.selectedShift = filterredShift[0];
                    }
                }
            this.spinner.hide();
        },
            error => {
                this.shifts = [];
                this.spinner.hide();
                this.messageService.error(error?.error?.status, error?.error?.message, 'Error');
            });
    }

    setTimeTooltip(shift: Shift) {
        this.timeToolTip = `<span>Start Time : ${shift?.startTime}</span><br /><span>End Time : ${shift?.endTime}</span>`;
    }

    setTypeTooltip(shift: Shift) {
        this.typeToolTip = `<span>${shift?.profileType}</span>`;
    }

    actionButton(event) {
        event.stopPropagation();
    }

    selectShift(shift) {
        this.selectedShift = shift;
        this.getShifts();
    }

    edit(shift) {
        this.selectedShift = shift;
        const initialState = {
            shift
        };
        this.addEditShift(initialState);
    }

    add() {
        const initialState = {
            shift: {
                profileType: this.shiftSetupFor
            }
        }
        this.addEditShift(initialState);
    }

    private addEditShift(initialState) {
        this.shiftModalRef = this.modalService.show(AddEditShiftComponent, { initialState, class: "modal-lg" });
        this.shiftModalRef.content.onClose.subscribe(result => {
            if (result) {
                this.getShifts();
            }
        });
    }

    reset() {
        this.selectedShift = null;
        this.timeToolTip = '';
        this.typeToolTip = '';
    }

    shiftSetupForChanged() {
        this.shifts = [];
        this.selectedShift = null;
        this.getShifts();
    }

    securityRights(group: string) {
        return this.roleService.securityRights(group);
    }
}
