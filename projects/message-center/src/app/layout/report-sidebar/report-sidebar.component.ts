import {Component, EventEmitter, OnInit, Output} from '@angular/core';
import {RoleService} from "../../../../../common/src/lib";
import {Router} from "@angular/router";

@Component({
  selector: 'report-sidebar',
  templateUrl: './report-sidebar.component.html',
  styleUrls: ['./report-sidebar.component.scss']
})
export class ReportSidebarComponent implements OnInit {

    @Output()
    close: EventEmitter<void> = new EventEmitter();

    constructor(private router: Router, private roleService: RoleService) { }

    ngOnInit(): void {
    }

    securityRights(group: string) {
        return this.roleService.securityRights(group);
    }

    reportClick(type: string, data: Record<string, any>) {
        this.router.navigate(['', type], {queryParams: data});
        this.close.emit();
    }
}
