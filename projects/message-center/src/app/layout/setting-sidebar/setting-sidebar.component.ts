import {Component, EventEmitter, OnInit, Output} from '@angular/core';
import {RoleService} from "../../../../../common/src/lib";
import {Router} from "@angular/router";

@Component({
  selector: 'setting-sidebar',
  templateUrl: './setting-sidebar.component.html',
  styleUrls: ['./setting-sidebar.component.scss']
})
export class SettingSidebarComponent implements OnInit {

    @Output()
    close: EventEmitter<void> = new EventEmitter();

    constructor(private router: Router, private roleService: RoleService) {
    }

    reportClick(type: string, data: Record<string, any>) {
        this.router.navigate(['', type], {queryParams: data});
        this.close.emit();
    }

    securityRights(group: string) {
        return this.roleService.securityRights(group);
    }

    ngOnInit(): void {
    }

}
