import { Component, OnInit, EventEmitter, Output } from '@angular/core';
import { Router } from '@angular/router';
import { RoleService } from 'projects/common/src/lib';

@Component({
  selector: 'report-sidebar',
  templateUrl: './report-sidebar.component.html',
  styleUrls: ['./report-sidebar.component.scss']
})
export class ReportSidebarComponent implements OnInit {

  @Output()
  close: EventEmitter<void> = new EventEmitter();

  constructor(
    private router: Router,
    private roleService: RoleService
  ) { }

  ngOnInit(): void {
  }

  reportClick(type: string, data: Record<string, any>) {
    let route: string[] = ['/reports', type];
    this.router.navigate(route, { queryParams: data });
    this.close.emit();
  }

  securityRights(group: string) {
    return this.roleService.securityRights(group);
  }

}
