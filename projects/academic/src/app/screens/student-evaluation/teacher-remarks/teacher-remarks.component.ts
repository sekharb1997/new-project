import { RemarksService } from '@academic-core';
import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { Remarks } from 'models';
import { NgxSpinnerService } from 'ngx-spinner';
import { MessageService, RoleService } from 'projects/common/src/lib';
import { StudentEvaluationService } from '@academic-core';

@Component({
  selector: 'app-teacher-remarks',
  templateUrl: './teacher-remarks.component.html',
  styleUrls: ['./teacher-remarks.component.scss']
})
export class TeacherRemarksComponent implements OnInit {

  @Output()
  filledTableChanged: EventEmitter<number> = new EventEmitter();
  @Input()
  editable: boolean;
  @Input()
  queryParamObj: any;
  filterCalled: boolean = false;
  loading: boolean = false;
  saveClicked: boolean = false;
  teacherRemarks: Remarks[] = [];
  showTable: boolean = false;
  remarkSuggestion: any[] = [];
  isFiler: boolean = false;
  newRemark: any;
  constructor(
    private studentEvaluationService: StudentEvaluationService,
    private spinner: NgxSpinnerService,
    private messageService: MessageService,
    private remarksService: RemarksService,
    private roleService: RoleService
  ) { }

  ngOnInit(): void {
    this.getRemarksData();
    this.filledTableChanged.emit(this.teacherRemarks?.length);
  }

  makeEditable() {
    this.editable = true;
  }

  makeDisabled() {
    this.editable = false;
  }

  filterData(filterValues: any) {
    this.getTeacherRemarks(filterValues);
  }

  private getTeacherRemarks(filterValues) {
    if (!filterValues.classroomId || !filterValues.examId) {
      return;
    }
    this.isFiler = true;
    this.getAPIStart();
    filterValues.returnBlankResponse = true;
    const { size } = filterValues;
    const pagination = { size: size ?? 10, page: 0 };
    filterValues = { ...filterValues, ...pagination };
    this.studentEvaluationService.getTeacherRemarks(filterValues).subscribe((res: Remarks[]) => {
      this.getAPIEnd(res);
      this.checkForAllRemarks();
    }, error => {
      this.getAPIEnd([]);
      this.messageService.error(error?.error?.status, error?.error?.message, 'Error');
    });
  }

  private getAPIStart() {
    this.saveClicked = false;
    this.filterCalled = true;
    this.spinner.show();
    this.loading = true;
  }

  private getAPIEnd(res) {
    this.spinner.hide();
    this.loading = false;
    this.teacherRemarks = res;
    this.filledTableChanged.emit(this.teacherRemarks?.length);
  }

  private checkForAllRemarks() {
    let isRemarkExist: boolean = false;
    if (this.teacherRemarks && Array.isArray(this.teacherRemarks)) {
      for (const remark of this.teacherRemarks) {
        if (remark.remarks) {
          isRemarkExist = true;
        }
      }
    }
    if (isRemarkExist) {
      this.makeTableVisible();
    }
  }

  public save() {
    this.saveClicked = true;
    this.spinner.show();
    this.studentEvaluationService.saveTeacherRemarks(this.teacherRemarks).subscribe((res: any[]) => {
      this.spinner.hide();
      this.makeDisabled();
      this.saveClicked = false;
      this.teacherRemarks = res;
      this.checkForAllRemarks();
    }, error => {
      this.spinner.hide();
      this.messageService.error(error?.error?.status, error?.error?.message, 'Error');
    });
  }

  private getRemarksData() {
    const data = {
      activeFlag: true,
    };
    this.remarksService.getTeacherRemarkSetup(data).subscribe(
      (res) => {
        if (Array.isArray(res)) {
          for (const r of res) {
            this.remarkSuggestion.push(r.teacherRemarks);
          }
        }
      },
      (error) => {
        this.remarkSuggestion = [];
      }
    );
  }

  makeTableVisible() {
    this.showTable = true;
    this.filledTableChanged.emit(this.teacherRemarks?.length);
  }

  securityRights(group: string) {
    return this.roleService.securityRights(group);
  }

  saveRemark(remarks) {
    return new Promise((resolve) => {
      this.loading = true;
      // Simulate backend call.
      setTimeout(() => {
        this.remarksService.addTeacherRemarkSetup({
          teacherRemarks: remarks,
          isActive: "Y"
        }).subscribe(
          () => {
            this.loading = false;
            resolve({ value: remarks, tag: true, valid: true });
          },
          (error) => {
            console.log(error);
          }
        );
      }, 1000);
    })
  }
}
