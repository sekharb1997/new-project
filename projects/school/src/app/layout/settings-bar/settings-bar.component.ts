import { Component, OnInit, Output,EventEmitter } from '@angular/core';
import { Router } from '@angular/router';
import { RoleService } from 'projects/common/src/lib';

@Component({
  selector: 'app-settings-bar',
  templateUrl: './settings-bar.component.html',
  styleUrls: ['./settings-bar.component.scss']
})
export class SettingsBarComponent implements OnInit {

  @Output()
    close: EventEmitter<void> = new EventEmitter();

  constructor( private router: Router, private roleService: RoleService) { }

  ngOnInit(): void {
     
  }

//   reportClick(type: string, data: Record<string, any>) {
//     let route: string[] = ['/settings', type];
//     this.router.navigate(route, { queryParams: data });
//     this.close.emit();
// }

// securityRights(group: string) {
//     return this.roleService.securityRights(group);
// }

}
