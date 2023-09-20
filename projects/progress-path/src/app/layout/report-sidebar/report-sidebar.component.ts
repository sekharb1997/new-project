import { Component, EventEmitter, OnInit, Output } from '@angular/core';
import { Router } from '@angular/router';
import { RoleService } from 'projects/common/src/lib';

enum Reports {
  ProductOrder = 'product-order',
  taskFilter='task-filter',
  empsummery= 'emp-summery',
  compleatedTask='compleated-sprint-summery',
  overDueSummery="overdue-summery",
  dueOverDueSummery='due-overdue-summery',
  compleatedTasksReport='compleated-task-report',
  allocationReport='allocation-report',
  
}

@Component({
  selector: 'report-sidebar',
  templateUrl: './report-sidebar.component.html',
  styleUrls: ['./report-sidebar.component.scss']
})
export class ReportSidebarComponent implements OnInit {

  @Output()
  close: EventEmitter<void> = new EventEmitter();
  @Output()
  closeReport: EventEmitter<void> = new EventEmitter();

  reports = Reports;
  constructor(
    private router: Router,
    private roleService: RoleService
  ) { }

  ngOnInit(): void {
  }



  reportClick(type: string, data: Record<string, any>) {
    let route: string[] = ['/report', type];
    this.router.navigate(route, { queryParams: data });
    this.closeReport.emit();
  }

  securityRights(group: string) {
    return this.roleService.securityRights(group);
  }
  viewSummaryReport(){
    
  }
  passRoute(){
    this.router.navigate(['report/due-overdue-summery']);
    this.closeReport.emit();
    
  }
  reportRoute(){
    this.router.navigate(['report/compleated-task-report'])
    this.closeReport.emit();
  }
}
