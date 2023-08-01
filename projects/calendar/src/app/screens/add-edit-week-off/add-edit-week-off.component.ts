import { ChangeDetectorRef, Component, Input } from "@angular/core";
import { ActivatedRoute, Router } from "@angular/router";
import { BsModalRef } from "ngx-bootstrap/modal";
import { NgxSpinnerService } from "ngx-spinner";
import { ToastrService } from "ngx-toastr";
import { RoleService } from "projects/common/src/lib";
import { CalendarService } from "../../core";

@Component({
    selector: "app-add-edit-week-off",
    templateUrl: "./add-edit-week-off.component.html",
    styleUrls: ["add-edit-week-off.component.scss"],
})
export class AddEditWeekOffComponent {
    weekOffList: any = [];
    days: any = [
        'SUNDAY',
        'MONDAY',
        'TUESDAY',
        'WEDNESDAY',
        'THURSDAY',
        'FRIDAY',
        'SATURDAY'
    ]
    date: any;
    newDay: any = '';
    newName: any = '';
    newWeek1: any = false;
    newWeek2: any = false;
    newWeek3: any = false;
    newWeek4: any = false;
    newWeek5: any = false;
    newClassroomIdList: any = [];
    classroomIdList: any = [];
    isWeekDay = false;
    isName = false;
    isClassroom = false;

    constructor(
        private bsModalRef: BsModalRef,
        private spinner: NgxSpinnerService,
        private roleService: RoleService,
        private calendarService: CalendarService,
        private toastr: ToastrService,
        private cd: ChangeDetectorRef
    ) { }

    ngOnInit() {
        this.getWeekOffs();
    }

    getWeekOffs() {
        this.spinner.show();
        this.calendarService.getWeekOffs(null).subscribe(res => {
            this.spinner.hide();
            if (res) {
                this.weekOffList = res;
                if(this.weekOffList && this.weekOffList.length > 0) {
                    this.weekOffList.forEach(item => {
                        item['isEdit'] = true;
                    })
                }
            }
        }, err => {
            this.spinner.hide();
        })
    }

    updateValue(event, cell, index) {
        if (cell === 'name' || cell === 'day') {
            this.weekOffList[index][cell] = event.target.value;
            this.weekOffList = [...this.weekOffList];
        } else {
            this.weekOffList[index][cell] = event.target.checked === true ? 'Y' : 'N';
            this.weekOffList = [...this.weekOffList];
        }
    }

    onEdit(row) {
        if(row.classrooms && row.classrooms.length > 0) {
            const classes = [];
            row.classrooms.forEach(item => {
                classes.push(item.classroomId);
            });
            this.classroomIdList = classes;
        }
        row.isEdit = false;
    }

    classroomChanged(item: number[]) {
        this.classroomIdList = item;
    }

    newClassroomChanged(item: number[]) {
        this.newClassroomIdList = item;
    }

    add() {
        // if (this.newDay === '') {
        //     this.isWeekDay = true;
        // } else {
        //     this.isWeekDay = false;
        // }
        // if (this.newName === '') {
        //     this.isName = true;
        // } else {
        //     this.isName = false;
        // }
        let classrooms = [];
        if (this.newClassroomIdList && this.newClassroomIdList.length > 0) {
            // this.isClassroom = false;
            this.newClassroomIdList.forEach(ele => {
                classrooms.push({
                    classroomId: ele
                })
            })
        }
        if (this.newDay === '' || this.newName === '' || this.newClassroomIdList.length === 0) {
            this.toastr.error('Please enter required fields', 'Error');
            return;
        }
        if (this.newWeek1 === false && this.newWeek2 === false && this.newWeek3 === false && this.newWeek4 === false && this.newWeek5 === false) {
            this.toastr.error('Please select atleast one week', 'Error');
            return;
        }
        const newRow = {
            day: this.newDay,
            name: this.newName,
            week1: this.newWeek1 && this.newWeek1 === true ? 'Y' : 'N',
            week2: this.newWeek2 && this.newWeek2 === true ? 'Y' : 'N',
            week3: this.newWeek3 && this.newWeek3 === true ? 'Y' : 'N',
            week4: this.newWeek4 && this.newWeek4 === true ? 'Y' : 'N',
            week5: this.newWeek5 && this.newWeek5 === true ? 'Y' : 'N',
            classrooms: classrooms
        };
        this.spinner.show();
        this.calendarService.addCalendarWeekOff(newRow).subscribe(res => {
            this.spinner.hide();
            this.getWeekOffs();
            this.newDay = '';
            this.newName = '';
            this.newWeek1 = '';
            this.newWeek2 = '';
            this.newWeek3 = '';
            this.newWeek4 = '';
            this.newWeek5 = '';
            // this.isClassroom = false;
            // this.isName = false;
            // this.isWeekDay = false;
            this.newClassroomIdList = [];
            this.classroomIdList = [];
            this.toastr.success('Week Off added successfully', 'Success');
            this.close();
        }, err => {
            this.spinner.hide();
            this.toastr.error('Error while adding week off', 'Error');
        });
    }

    delete(row, index) {
        this.calendarService.deleteCalendarWeekOff(row.id).subscribe(res => {
            this.weekOffList.splice(index, 1);
            this.spinner.hide();
            this.toastr.success('Week Off deleted successfully', 'Success');
            // this.close();
        }, err => {
            this.spinner.hide();
            this.toastr.error('Error while deleting week off', 'Error');
        });
    }

    save(index) {
        if (this.classroomIdList && this.classroomIdList.length > 0) {
            this.weekOffList[index].classrooms = this.classroomIdList;
        }
        this.calendarService.updateCalendarWeekOff(this.weekOffList[index]).subscribe(res => {
            this.spinner.hide();
            this.toastr.success('Week Off updated successfully', 'Success');
            this.close();
        }, err => {
            this.spinner.hide();
            this.toastr.error('Error while updating week off', 'Error');
        });
    }

    close() {
        this.bsModalRef.hide();
    }

    securityRights(group: string) {
        return this.roleService.securityRights(group);
    }
}
