import { ResultService } from '@academic-core';
import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { NgxSpinnerService } from 'ngx-spinner';
import { MessageService, RoleService } from 'projects/common/src/lib';
import { StudentEvaluationService } from '@academic-core';

@Component({
  selector: 'app-result-entry',
  templateUrl: './result-entry.component.html',
  styleUrls: ['./result-entry.component.scss']
})
export class ResultEntryComponent implements OnInit {
  @Output()
  filledTableChanged: EventEmitter<number> = new EventEmitter();
  @Input()
  editable: boolean;
  @Input()
  queryParamObj: any;
  filterCalled: boolean = false;
  loading: boolean = false;
  saveClicked: boolean = false;
  results: any[] = [];
  showTable: boolean = false;
  resultSuggestions: string[] = [];
  isFiler: boolean = false;

  constructor(
    private studentEvaluationService: StudentEvaluationService,
    private spinner: NgxSpinnerService,
    private messageService: MessageService,
    private resultService: ResultService,
    private roleService: RoleService
  ) { }

  ngOnInit(): void {
    console.log('this.queryParamObj ResultEntryComponent', this.queryParamObj);
    this.getResultData();
    this.filledTableChanged.emit(this.results?.length);
  }

  makeEditable() {
    this.editable = true;
  }

  makeDisabled() {
    this.editable = false;
  }

  filterData(filterValues: any) {
    this.getResults(filterValues);
  }

  private getResults(filterValues) {
    if (!filterValues.classroomId || !filterValues.examId) {
      return;
    }
    this.isFiler = true;
    this.getAPIStart();
    filterValues.returnBlankResponse = true;
    const { size } = filterValues;
    const pagination = { size: size ?? 10, page: 0 };
    filterValues = { ...filterValues, ...pagination };
    this.studentEvaluationService.getStudentResults(filterValues).subscribe((res: any[]) => {
      this.getAPIEnd(res);
      this.checkForAllResults();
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
    this.results = res;
    this.filledTableChanged.emit(this.results?.length);
  }

  private checkForAllResults() {
    let isResultExist: boolean = false;
    if (this.results && Array.isArray(this.results)) {
      for (const result of this.results) {
        if (result.result) {
          isResultExist = true;
        }
      }
    }
    if (isResultExist) {
      this.makeTableVisible();
    }
  }

  public save() {
    this.saveClicked = true;
    this.spinner.show();
    this.studentEvaluationService.saveStudentResults(this.results).subscribe((res: any[]) => {
      this.spinner.hide();
      this.makeDisabled();
      this.saveClicked = false;
      this.results = res;
      this.checkForAllResults();
    }, error => {
      this.spinner.hide();
      this.messageService.error(error?.error?.status, error?.error?.message, 'Error');
    });
  }

  makeTableVisible() {
    this.showTable = true;
    this.filledTableChanged.emit(this.results?.length);
  }

  private getResultData() {
    this.makeDisabled();
    const data = {
      activeFlag: true,
    };
    this.resultService.getStudentResultSetup(data).subscribe(
      (res) => {
        if (Array.isArray(res)) {
          for (const r of res) {
            this.resultSuggestions.push(r.studentResult);
          }
        }
      },
      (error) => {
        this.resultSuggestions = [];
        this.messageService.error(error?.error?.status, error?.error?.message, 'Error');
      }
    );
  }

  securityRights(group: string) {
    return this.roleService.securityRights(group);
  }

  saveResult(results) {
    return new Promise((resolve) => {
      this.loading = true;
      // Simulate backend call.
      setTimeout(() => {
        this.resultService.addStudentResultSetup({
          studentResult: results,
          isActive: "Y"
        }).subscribe(
          () => {
            this.loading = false;
            resolve({ value: results, tag: true, valid: true });
          },
          (error) => {
            console.log(error);
          }
        );
      }, 1000);
    })
  }
}
