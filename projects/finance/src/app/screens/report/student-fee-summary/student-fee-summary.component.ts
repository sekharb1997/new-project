import { Component, OnInit } from '@angular/core';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';
import { NgxSpinnerService } from 'ngx-spinner';
import { ExcelExportService, LookupService } from 'projects/common/src/lib';
import { FinanceService } from '../../../core/service';

@Component({
  selector: 'app-student-fee-summary',
  templateUrl: './student-fee-summary.component.html',
  styleUrls: ['./student-fee-summary.component.scss']
})
export class StudentFeeSummaryComponent implements OnInit {

  academicYears: string[] = [];
  groupByList = [{
    value: 'CLASSROOM_WISE',
    label: 'Classroom Wise'
  }, {
    value: 'SCHOOL_WISE',
    label: 'School Wise'
  }];
  classroomIdList: any[] = [];
  filterForm = new FormGroup({
    academicYear: new FormControl(null, [Validators.required]),
    requestType: new FormControl(null, [Validators.required]),
    classroomIdList: new FormControl(null)
  });
  feeSummary = [];
  response = [];
  feeTerms = [];
  feeTermDetails = {};
  totalAmounts = {
    paidAmount: 0,
    feeAmount: 0,
    dueAmount: 0,
    concessionAmount: 0,
    finalAmount: 0
  };
  feeTermColumns = [];
  selectedColumn = [];
  columnMetaInfo: any[];
  feeHead: any;
  showDropped = true;

  constructor(
    private lookupService: LookupService,
    private financeService: FinanceService,
    private spinner: NgxSpinnerService,
    private exportService: ExcelExportService,
    private activedRoute: ActivatedRoute
  ) { }

  ngOnInit(): void {
    this.getAcademicData();
    this.getQueryData();
  }

  get visibleColumnCount() {
    if (this.columnMetaInfo?.length) {
      return this.columnMetaInfo.filter(column => column?.isVisible).length + 1;
    }
    return 1;
  }

  private getQueryData() {
    this.activedRoute.queryParams.subscribe(params => {
      let classroomIdList = null;
      if (params.requestType === 'CLASSROOM_WISE' && params.classroomIdList) {
        classroomIdList = Array.isArray(params.classroomIdList) ? params.classroomIdList : [params.classroomIdList];
      }
      this.classroomIdList = params.classroomIdList;
      this.filterForm.patchValue({
        academicYear: params.academicYear,
        requestType: params.requestType,
        classroomIdList: classroomIdList ? classroomIdList : undefined
      });
      this.viewSummaryReport();
    });
  }

  private getAcademicData() {
    const params = {
      includeFutureYears: false
    };
    this.lookupService.getAcademicYearsWithParam(params).subscribe(
      (result) => {
        this.academicYears = result;
      },
      (error) => {
        this.academicYears = [];
      }
    );
  }

  onGroupChange() {
    this.feeSummary = [];
    if (this.filterForm?.value.requestType === 'SCHOOL_WISE') {
      this.classroomIdList = [];
    }
  }

  filterChange() {
    this.totalAmounts = {
      paidAmount: 0,
      feeAmount: 0,
      dueAmount: 0,
      concessionAmount: 0,
      finalAmount: 0
    };
    if (Array.isArray(this.feeSummary)) {
      if (this.filterForm?.value.requestType === 'CLASSROOM_WISE') {
        const feeTerm = this.feeHead;
        this.feeTerms = [... new Set(feeTerm)];
        for (const student of this.feeSummary) {
          student.feeTermDetails = {};
          student.totalPaidAmount = 0;
          student.totalDueAmount = 0;
          student.totalFeeAmount = 0;
          student.totalFinalAmount = 0;
          student.totalConcessionAmount = 0;

          if (Array.isArray(student?.feeItemList)) {
            for (const term of student?.feeItemList) {
              // feeTerm.push(term?.feeTerm?.feeTermSetupId);
              if (this.feeTerms.includes(term?.feeTerm?.feeTermSetupId)) {
                student.feeTermDetails[term?.feeTerm?.feeTermSetupId] = {
                  paidAmount: term?.paidAmount,
                  feeAmount: term?.feeAmount,
                  dueAmount: term?.dueAmount,
                  concessionAmount: term?.concessionAmount,
                  finalAmount: term?.finalAmount
                }
                if (!this.feeTermDetails[term?.feeTerm?.feeTermSetupId]) {
                  this.feeTermDetails[term?.feeTerm?.feeTermSetupId] = {
                    paidAmount: 0,
                    feeAmount: 0,
                    dueAmount: 0,
                    concessionAmount: 0,
                    finalAmount: 0
                  }
                }
                if (true || this.feeTermDetails[term?.feeTerm?.feeTermSetupId].isVisible) {
                  this.feeTermDetails[term?.feeTerm?.feeTermSetupId].paidAmount += term?.paidAmount;
                  this.feeTermDetails[term?.feeTerm?.feeTermSetupId].feeAmount += term?.feeAmount;
                  this.feeTermDetails[term?.feeTerm?.feeTermSetupId].dueAmount += term?.dueAmount;
                  this.feeTermDetails[term?.feeTerm?.feeTermSetupId].concessionAmount += term?.concessionAmount;
                  this.feeTermDetails[term?.feeTerm?.feeTermSetupId].finalAmount += term?.finalAmount;
                  this.feeTermDetails[term?.feeTerm?.feeTermSetupId].name = `${term?.feeHead?.headName} - ${term?.feeTerm?.termName}`;
                  this.feeTermDetails[term?.feeTerm?.feeTermSetupId].isVisible = true;
                  student.totalPaidAmount += term?.paidAmount;
                  student.totalDueAmount += term?.dueAmount;
                  student.totalFeeAmount += term?.feeAmount;
                  student.totalConcessionAmount += term?.concessionAmount;
                  student.totalFinalAmount += term?.finalAmount;
                }
              }
            }
          }
          this.totalAmounts.paidAmount += student.totalPaidAmount;
          this.totalAmounts.dueAmount += student.totalDueAmount;
          this.totalAmounts.feeAmount += student.totalFeeAmount;
          this.totalAmounts.concessionAmount += student.totalConcessionAmount;
          this.totalAmounts.finalAmount += student.totalFinalAmount;
        }
      } else if (this.filterForm?.value.requestType === 'SCHOOL_WISE') {
        const feeTerm = this.feeHead;
        this.feeTerms = [... new Set(feeTerm)];
        for (const student of this.feeSummary) {
          student.feeTermDetails = {};
          student.totalPaidAmount = 0;
          student.totalDueAmount = 0;
          student.totalFeeAmount = 0;
          student.totalConcessionAmount = 0;
          student.totalFinalAmount = 0;
          if (Array.isArray(student?.feeSummaryDTO)) {
            for (const term of student?.feeSummaryDTO) {
              // feeTerm.push(term?.feehead);
              if (this.feeTerms.includes(term?.feehead)) {
                student.feeTermDetails[term?.feehead] = {
                  paidAmount: term?.amountPaid,
                  feeAmount: term?.feeAmount,
                  dueAmount: term?.dueAmount,
                  concessionAmount: term?.concession,
                  finalAmount: term?.finalAmount,
                }
                if (!this.feeTermDetails[term?.feehead]) {
                  this.feeTermDetails[term?.feehead] = {
                    paidAmount: 0,
                    feeAmount: 0,
                    dueAmount: 0,
                    concessionAmount: 0,
                    finalAmount: 0
                  }
                }
                if (true || this.feeTermDetails[term?.feehead].isVisible) {
                  this.feeTermDetails[term?.feehead].paidAmount += term?.amountPaid;
                  this.feeTermDetails[term?.feehead].feeAmount += term?.feeAmount;
                  this.feeTermDetails[term?.feehead].dueAmount += term?.dueAmount;
                  this.feeTermDetails[term?.feehead].concessionAmount += term?.concession;
                  this.feeTermDetails[term?.feehead].finalAmount += term?.finalAmount;
                  this.feeTermDetails[term?.feehead].name = term?.feehead;
                  this.feeTermDetails[term?.feehead].isVisible = true;
                  student.totalPaidAmount += term?.amountPaid;
                  student.totalDueAmount += term?.dueAmount;
                  student.totalFeeAmount += term?.feeAmount;
                  student.totalConcessionAmount += term?.concession;
                  student.totalFinalAmount += term?.finalAmount;
                }
              }
            }
          }
          this.totalAmounts.paidAmount += student.totalPaidAmount;
          this.totalAmounts.dueAmount += student.totalDueAmount;
          this.totalAmounts.feeAmount += student.totalFeeAmount;
          this.totalAmounts.concessionAmount += student.totalConcessionAmount;
          this.totalAmounts.finalAmount += student.totalFinalAmount;
        }
      }
      if (true && this.feeTerms?.length > 0) {
        this.feeTerms.forEach((ft) => {
          if (this.feeTermDetails[ft]) {
            if(this.feeTermDetails[ft].selectedAllGroup) {
              this.feeTermColumns.push({
                name: this.feeTermDetails[ft].name,
                feeTerm: ft,
                isVisible: true
              });
            }
          }
        });
      }
    }
  }

  private getStudentFeeSummary(reqBody: object) {
    this.feeTermDetails = {};
    this.spinner.show();
    this.financeService.getStudentFeeSummary(reqBody).subscribe(
      (result) => {
        this.response = result;
        this.feeSummary = result;
        this.calculate(result, true);
        this.spinner.hide();
      },
      (error) => {
        this.spinner.hide();
        this.feeSummary = [];
      }
    );
  }

  calculate(result, isResponse) {
    this.feeTermColumns = [];
    this.feeHead = null;
    this.totalAmounts = {
      paidAmount: 0,
      feeAmount: 0,
      dueAmount: 0,
      concessionAmount: 0,
      finalAmount: 0
    };
    if (Array.isArray(result)) {
      if (this.filterForm?.value.requestType === 'CLASSROOM_WISE') {
        const feeTerm = [];
        for (const student of result) {
          student.feeTermDetails = {};
          student.totalPaidAmount = 0;
          student.totalDueAmount = 0;
          student.totalFeeAmount = 0;
          student.totalFinalAmount = 0;
          student.totalConcessionAmount = 0;

          if (Array.isArray(student?.feeItemList)) {
            for (const term of student?.feeItemList) {
              feeTerm.push(term?.feeTerm?.feeTermSetupId);
              student.feeTermDetails[term?.feeTerm?.feeTermSetupId] = {
                paidAmount: term?.paidAmount,
                feeAmount: term?.feeAmount,
                dueAmount: term?.dueAmount,
                concessionAmount: term?.concessionAmount,
                finalAmount: term?.finalAmount
              }
              if (!this.feeTermDetails[term?.feeTerm?.feeTermSetupId]) {
                this.feeTermDetails[term?.feeTerm?.feeTermSetupId] = {
                  paidAmount: 0,
                  feeAmount: 0,
                  dueAmount: 0,
                  concessionAmount: 0,
                  finalAmount: 0
                }
              }
              if (isResponse || this.feeTermDetails[term?.feeTerm?.feeTermSetupId].isVisible) {
                this.feeTermDetails[term?.feeTerm?.feeTermSetupId].paidAmount += term?.paidAmount;
                this.feeTermDetails[term?.feeTerm?.feeTermSetupId].feeAmount += term?.feeAmount;
                this.feeTermDetails[term?.feeTerm?.feeTermSetupId].dueAmount += term?.dueAmount;
                this.feeTermDetails[term?.feeTerm?.feeTermSetupId].concessionAmount += term?.concessionAmount;
                this.feeTermDetails[term?.feeTerm?.feeTermSetupId].finalAmount += term?.finalAmount;
                this.feeTermDetails[term?.feeTerm?.feeTermSetupId].name = `${term?.feeHead?.headName} - ${term?.feeTerm?.termName}`;
                this.feeTermDetails[term?.feeTerm?.feeTermSetupId].isVisible = true;
                student.totalPaidAmount += term?.paidAmount;
                student.totalDueAmount += term?.dueAmount;
                student.totalFeeAmount += term?.feeAmount;
                student.totalConcessionAmount += term?.concessionAmount;
                student.totalFinalAmount += term?.finalAmount;
              }
            }
          }
          this.totalAmounts.paidAmount += student.totalPaidAmount;
          this.totalAmounts.dueAmount += student.totalDueAmount;
          this.totalAmounts.feeAmount += student.totalFeeAmount;
          this.totalAmounts.concessionAmount += student.totalConcessionAmount;
          this.totalAmounts.finalAmount += student.totalFinalAmount;
        }
        this.feeTerms = [... new Set(feeTerm)];
      } else if (this.filterForm?.value.requestType === 'SCHOOL_WISE') {
        const feeTerm = [];
        for (const student of result) {
          student.feeTermDetails = {};
          student.totalPaidAmount = 0;
          student.totalDueAmount = 0;
          student.totalFeeAmount = 0;
          student.totalConcessionAmount = 0;
          student.totalFinalAmount = 0;
          if (Array.isArray(student?.feeSummaryDTO)) {
            for (const term of student?.feeSummaryDTO) {
              feeTerm.push(term?.feehead);
              student.feeTermDetails[term?.feehead] = {
                paidAmount: term?.amountPaid,
                feeAmount: term?.feeAmount,
                dueAmount: term?.dueAmount,
                concessionAmount: term?.concession,
                finalAmount: term?.finalAmount,
              }
              if (!this.feeTermDetails[term?.feehead]) {
                this.feeTermDetails[term?.feehead] = {
                  paidAmount: 0,
                  feeAmount: 0,
                  dueAmount: 0,
                  concessionAmount: 0,
                  finalAmount: 0
                }
              }
              if (isResponse || this.feeTermDetails[term?.feehead].isVisible) {
                this.feeTermDetails[term?.feehead].paidAmount += term?.amountPaid;
                this.feeTermDetails[term?.feehead].feeAmount += term?.feeAmount;
                this.feeTermDetails[term?.feehead].dueAmount += term?.dueAmount;
                this.feeTermDetails[term?.feehead].concessionAmount += term?.concession;
                this.feeTermDetails[term?.feehead].finalAmount += term?.finalAmount;
                this.feeTermDetails[term?.feehead].name = term?.feehead;
                this.feeTermDetails[term?.feehead].isVisible = true;
                student.totalPaidAmount += term?.amountPaid;
                student.totalDueAmount += term?.dueAmount;
                student.totalFeeAmount += term?.feeAmount;
                student.totalConcessionAmount += term?.concession;
                student.totalFinalAmount += term?.finalAmount;
              }
            }
          }
          this.totalAmounts.paidAmount += student.totalPaidAmount;
          this.totalAmounts.dueAmount += student.totalDueAmount;
          this.totalAmounts.feeAmount += student.totalFeeAmount;
          this.totalAmounts.concessionAmount += student.totalConcessionAmount;
          this.totalAmounts.finalAmount += student.totalFinalAmount;
        }
        this.feeTerms = [... new Set(feeTerm)];
      }
      if (isResponse && this.feeTerms?.length > 0) {
        this.feeTerms.forEach((ft) => {
          if (this.feeTermDetails[ft]) {
            this.feeTermColumns.push({
              name: this.feeTermDetails[ft].name,
              feeTerm: ft,
              isVisible: true
            });
          }
        });
        this.feeHead = this.feeTerms;
        this.selectAllForDropdownItems(this.feeTermColumns);
      }
    }
  }

  classroomChangedMultiple(event) {
    this.filterForm.patchValue({
      classroomIdList: event
    });
  }

  viewSummaryReport() {
    if (this.filterForm.invalid) {
      return;
    }
    this.getStudentFeeSummary(this.filterForm.value);
  }

  selectAllForDropdownItems(items: any[]) {
    let allSelect = items => {
      items.forEach(element => {
        element['selectedAllGroup'] = 'selectedAllGroup';
      });
    };

    allSelect(items);
  }

  download() {
    if (this.filterForm?.value.requestType === 'CLASSROOM_WISE') {
      this.exportService.exportAsExcelFileUsingTableDOM('classroom_wise_summary', "Student Fee Summary Report");
    } else if (this.filterForm?.value.requestType === 'SCHOOL_WISE') {
      this.exportService.exportAsExcelFileUsingTableDOM('school_wise_summary', "School Fee Summary Report");
    }
  }

  setColumnConfig(column) {
    this.columnMetaInfo = column;
  }

  filterDroppedStudents($event)
  {
    if(!$event.target.checked)
    {
      const result = this.response;
      var currentList =result.filter( classroom => !(classroom.student?.recordStatus === "DROPPED"));
      this.feeSummary = currentList;
      this.calculate(currentList, true);
    }
    else{
      this.feeSummary = this.response;
      this.calculate(currentList, true);
    }
  }
}
