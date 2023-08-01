import { Component, OnInit } from '@angular/core';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';
import { NgxSpinnerService } from 'ngx-spinner';
import { ExcelExportService, LookupService } from 'projects/common/src/lib';
import { FinanceService } from '../../../core/service';

@Component({
  selector: 'app-student-fee-due',
  templateUrl: './student-fee-due.component.html',
  styleUrls: ['./student-fee-due.component.scss']
})
export class StudentFeeDueComponent implements OnInit {

  academicYears: string[] = [];
  groupByList = [{
    value: 'CLASSROOM_WISE_DUE_REPORT',
    label: 'Classroom Wise'
  }, {
    value: 'SCHOOL_WISE_DUE_REPORT',
    label: 'School Wise'
  }];
  classroomIdList: any[] = [];
  filterForm = new FormGroup({
    academicYear: new FormControl(null, [Validators.required]),
    requestType: new FormControl('SCHOOL_WISE_DUE_REPORT', [Validators.required]),
    classroomIdList: new FormControl(null)
  });
  feeSummary = [];
  feeSummaryBack = [];
  feeTerms = [];
  feeHeadTerms: any = [];
  feeTermColumns: any = [];
  feeTermDetails = {};
  feeYearTerms = {};
  totalArr = {};
  totalAmounts = {
    paidAmount: 0,
    finalAmount: 0,
    dueAmount: 0,
    concessionAmount: 0
  };
  columnMetaInfo: any;
  feeHead: any;
  feeYears: any = [];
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
      this.filterForm.patchValue({
        academicYear: params.academicYear,
        requestType: params.requestType,
        classroomIdList: params.classroomIdList
      });
      this.classroomIdList = params.classroomIdList;
      this.viewDueReport();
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

  private getStudentFeeDue(reqBody: object) {
    this.feeTermDetails = {};
    this.feeYearTerms = {};
    this.feeHead = null;
    this.totalAmounts = {
      paidAmount: 0,
      finalAmount: 0,
      dueAmount: 0,
      concessionAmount: 0
    };
    this.spinner.show();
    this.financeService.getFeeDueYearWise(reqBody).subscribe(
      (result) => {
        this.feeSummary = result;
        if (Array.isArray(result)) {
          if (this.filterForm?.value.requestType === 'CLASSROOM_WISE_DUE_REPORT') {
            const feeTerm = [];
            const feeYear = [];
            for (const student of result) {
              student.combinationArr = {};
              student.combinationArr[student?.student?.studentProfileId] = [];
              if (Array.isArray(student?.yearWisefeeItemList)) {
                for (const year of student?.yearWisefeeItemList) {
                  feeYear.push(year?.academicYear);
                  // student.feeTermDetails = {};
                  student.totalDueAmount = 0;
                  if (Array.isArray(year?.feeItemList)) {
                    this.feeYearTerms[year?.academicYear] = [];
                    for (const term of year?.feeItemList) {
                      this.feeYearTerms[year?.academicYear].push({
                        id: term?.feeTerm?.feeTermSetupId,
                        name: `${term?.feeHead?.headName} - ${term?.feeTerm?.termName}`,
                        amount: term?.dueAmount,
                        year: year?.academicYear,
                        studentProfileId: student?.student?.studentProfileId
                      });
                      if(term?.feeTerm?.feeTermSetupId) {
                        feeTerm.push(term?.feeTerm?.feeTermSetupId);
                      }
                      // student.feeTermDetails[term?.feeTerm?.feeTermSetupId] = {
                      //   year: year?.academicYear,
                      //   dueAmount: term?.dueAmount
                      // }
                      // this.feeTermDetails[term?.feeTerm?.feeTermSetupId].dueAmount += term?.dueAmount;
                      student.totalDueAmount += term?.dueAmount;
                    }
                    student.combinationArr[student?.student?.studentProfileId].push({
                      year: year?.academicYear,
                      list: year?.feeItemList,
                      totalDueAmount: student.totalDueAmount,
                    });
                  }
                  this.totalAmounts.dueAmount += student.totalDueAmount;
                }
                this.feeYears = [... new Set(feeYear)];
              }
            }
            this.feeTerms = [... new Set(feeTerm)];
            this.feeSummary = result;
            this.feeSummaryBack = result;
          } else if (this.filterForm?.value.requestType === 'SCHOOL_WISE_DUE_REPORT') {
            const feeTerm = [];
            for (const student of result) {
              student.combinationArr = {};
              student.combinationArr[student?.classroomId] = [];
              // student.feeTermDetails = {};
              const feeYear = [];
              if (Array.isArray(student?.yearWisefeeItemList)) {
                for (const year of student?.yearWisefeeItemList) {
                  student.totalDueAmount = 0;
                  feeYear.push(year?.academicYear);
                  if (Array.isArray(year?.feeSummaryDTO)) {
                    this.feeYearTerms[year?.academicYear] = [];
                    for (const term of year?.feeSummaryDTO) {
                      this.feeYearTerms[year?.academicYear].push({
                        id: term?.feehead,
                        name: `${term?.feehead}`,
                        amount: term?.dueAmount,
                        year: year?.academicYear,
                        studentProfileId: student?.classroomId
                      });
                      if(term?.feehead) {
                        feeTerm.push(term?.feehead);
                      }
                      // student.feeTermDetails[term?.feehead] = {
                      //   year: year?.academicYear,
                      //   dueAmount: term?.dueAmount,
                      // }
                      if (!this.feeTermDetails[term?.feehead]) {
                        this.feeTermDetails[term?.feehead] = {
                          dueAmount: 0
                        }
                      }
                      // this.feeTermDetails[term?.feehead].dueAmount += term?.dueAmount;
                      student.totalDueAmount += term?.dueAmount;
                    }
                    student.combinationArr[student?.classroomId].push({
                      year: year?.academicYear,
                      totalDueAmount: student.totalDueAmount,
                      list: year?.feeSummaryDTO
                    });
                  }
                  this.totalAmounts.dueAmount += student.totalDueAmount;
                }
                this.feeYears = [... new Set(feeYear)];
              }
            }
            this.feeTerms = [... new Set(feeTerm)];
            this.feeSummary = result;
          }
          if (this.feeYears?.length > 0) {
            this.feeTermColumns = [];
            this.feeYearTerms[this.feeYears[0]].forEach((ft) => {
              this.feeTermColumns.push({
                name: ft.name,
                feeTerm: ft.id,
                isVisible: true
              });
            });
            this.selectAllForDropdownItems(this.feeTermColumns);
            if (this.feeTermColumns && this.feeTermColumns.length > 0) {
              this.feeTermColumns.forEach(item => {
                this.feeHeadTerms.push({ id: item.feeTerm, name: item.name });
              });
            }
            this.feeHead = this.feeTerms;
          }
        }
        this.spinner.hide();
      },
      (error) => {
        this.spinner.hide();
        this.feeSummary = [];
      }
    );
  }

  classroomChangedMultiple(event) {
    this.filterForm.patchValue({
      classroomIdList: event
    })
  }

  viewDueReport() {
    if (this.filterForm.invalid) {
      return;
    }
    this.getStudentFeeDue(this.filterForm.value);
  }

  download() {
    if (this.filterForm?.value.requestType === 'CLASSROOM_WISE_DUE_REPORT') {
      this.exportService.exportAsExcelFileUsingTableDOM('classroom_wise_due', "Student Fee Due Report");
    } else if (this.filterForm?.value.requestType === 'SCHOOL_WISE_DUE_REPORT') {
      this.exportService.exportAsExcelFileUsingTableDOM('school_wise_due', "School Fee Due Report");
    }
  }

  setColumnConfig(column) {
    this.columnMetaInfo = column;
  }

  onRequestTypeChange(event) {
    if (event.value === 'SCHOOL_WISE_DUE_REPORT') {
      this.classroomIdList = [];
      this.feeSummary = [];
    } else if (event.value === 'CLASSROOM_WISE_DUE_REPORT') {
      this.feeSummary = [];
    }
  }

  selectAllForDropdownItems(items: any[]) {
    let allSelect = items => {
      items.forEach(element => {
        element['selectedAllGroup'] = 'selectedAllGroup';
      });
    };

    allSelect(items);
  }

  compare(arr1, arr2) {
    let match = [];
    arr1.forEach((e1) =>
      arr2.forEach((e2) => {
        if (e1 === e2.id) {
          match.push(e2.name);
        }
      })
    );
    return match
  }

  filterChange() {
    this.totalAmounts = {
      paidAmount: 0,
      finalAmount: 0,
      dueAmount: 0,
      concessionAmount: 0
    };
    this.feeYearTerms = {};
    if (Array.isArray(this.feeSummary)) {
      if (this.filterForm?.value.requestType === 'CLASSROOM_WISE_DUE_REPORT') {
        const feeTerm = this.feeHead;
        this.feeTerms = [... new Set(feeTerm)];
        const objMap = this.compare(this.feeTerms, this.feeHeadTerms);
        const feeYear = [];
        for (const student of this.feeSummary) {
          student.combinationArr = {};
          student.combinationArr[student?.student?.studentProfileId] = [];
          if (Array.isArray(student?.yearWisefeeItemList)) {
            for (const year of student?.yearWisefeeItemList) {
              feeYear.push(year?.academicYear);
              // student.feeTermDetails = {};
              student.totalDueAmount = 0;
              if (Array.isArray(year?.feeItemList)) {
                const feeList = [];
                this.feeYearTerms[year?.academicYear] = [];
                for (const term of year?.feeItemList) {
                  // feeTerm.push(term?.feeTerm?.feeTermSetupId);
                  let name = `${term?.feeHead?.headName} - ${term?.feeTerm?.termName}`;
                  if (objMap.includes(name)) {
                    feeList.push(term);
                    this.feeYearTerms[year?.academicYear].push({
                      id: term?.feeTerm?.feeTermSetupId,
                      name: `${term?.feeHead?.headName} - ${term?.feeTerm?.termName}`,
                      amount: term?.dueAmount,
                      year: year?.academicYear,
                      studentProfileId: student?.student?.studentProfileId
                    });
                    // student.feeTermDetails[term?.feeTerm?.feeTermSetupId] = {
                    //   year: year?.academicYear,
                    //   dueAmount: term?.dueAmount
                    // }
                    if (!this.feeTermDetails[term?.feeTerm?.feeTermSetupId]) {
                      this.feeTermDetails[term?.feeTerm?.feeTermSetupId] = {
                        dueAmount: 0,
                        term: term?.feeTerm?.feeTermSetupId,
                        year: year?.academicYear,
                      }
                    }
                    // this.feeTermDetails[term?.feeTerm?.feeTermSetupId].dueAmount += term?.dueAmount;
                    // this.feeTermDetails[term?.feeTerm?.feeTermSetupId].name = `${term?.feeHead?.headName} - ${term?.feeTerm?.termName}`;
                    student.totalDueAmount += term?.dueAmount;
                  }
                }
                console.log(feeList)
                student.combinationArr[student?.student?.studentProfileId].push({
                  year: year?.academicYear,
                  list: feeList,
                  totalDueAmount: student.totalDueAmount,
                });
              }
              this.totalAmounts.dueAmount += student.totalDueAmount;
            }
          }
        }
        this.feeTerms = [... new Set(feeTerm)];
        this.feeSummary = this.feeSummary;
      } else if (this.filterForm?.value.requestType === 'SCHOOL_WISE_DUE_REPORT') {
        const feeTerm = this.feeHead;
        this.feeTerms = [... new Set(feeTerm)];
        const objMap = this.compare(this.feeTerms, this.feeHeadTerms);
        for (const student of this.feeSummary) {
          // student.feeTermDetails = {};
          const feeYear = [];
          student.combinationArr = {};
          student.combinationArr[student?.classroomId] = [];
          if (Array.isArray(student?.yearWisefeeItemList)) {
            for (const year of student?.yearWisefeeItemList) {
              feeYear.push(year?.academicYear);
              student.totalDueAmount = 0;
              if (Array.isArray(year?.feeSummaryDTO)) {
                const feeList = [];
                this.feeYearTerms[year?.academicYear] = [];
                for (const term of year?.feeSummaryDTO) {
                  // feeTerm.push(term?.feehead);
                  if (objMap.includes(term?.feehead)) {
                    feeList.push(term);
                    this.feeYearTerms[year?.academicYear].push({
                      id: term?.feehead,
                      name: `${term?.feehead}`,
                      amount: term?.dueAmount,
                      year: year?.academicYear,
                      studentProfileId: student?.classroomId
                    });
                    // student.feeTermDetails[term?.feehead] = {
                    //   year: year?.academicYear,
                    //   dueAmount: term?.dueAmount,
                    // }
                    if (!this.feeTermDetails[term?.feehead]) {
                      this.feeTermDetails[term?.feehead] = {
                        dueAmount: 0,
                        term: term?.feehead,
                        year: year?.academicYear,
                      }
                    }
                    // this.feeTermDetails[term?.feehead].dueAmount += term?.dueAmount;
                    // this.feeTermDetails[term?.feehead].name = term?.feehead;
                    student.totalDueAmount += term?.dueAmount;
                  }
                }
                student.combinationArr[student?.classroomId].push({
                  year: year?.academicYear,
                  totalDueAmount: student.totalDueAmount,
                  list: feeList,
                });
              }
              this.totalAmounts.dueAmount += student.totalDueAmount;
            }
            this.feeYears = [... new Set(feeYear)];
          }
        }
      }
    }
  }

  filterDroppedStudents($event)
  {
    if(!$event.target.checked)
    {
      const result = this.feeSummary;
      var currentList =result.filter( fee => !(fee.student?.recordStatus === "DROPPED"));
      this.feeSummary = currentList;
    }
    else
    {
      this.feeSummary = this.feeSummaryBack;
    }
  }  
}
