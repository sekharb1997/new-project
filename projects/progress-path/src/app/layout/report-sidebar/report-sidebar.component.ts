import { Component, EventEmitter, OnInit, Output } from '@angular/core';
import { Router } from '@angular/router';
import { RoleService } from 'projects/common/src/lib';

enum Reports {
  ProductOrder = 'product-order',
  taskFilter='task-filter',
  empsummery= 'emp-summery'
  
  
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

    // this.router.navigate(['report/emp-summery'],{ queryParams: data });
    let route: string[] = ['/report', type];
    console.log(route)
    this.router.navigate(route, { queryParams: data });
    this.close.emit();
  }

  securityRights(group: string) {
    return this.roleService.securityRights(group);
  }
  viewSummaryReport(){
    
  }
}
