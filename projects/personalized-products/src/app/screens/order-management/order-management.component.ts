import { Component, OnInit } from '@angular/core';
import { RoleService } from 'projects/common/src/lib';

@Component({
  selector: 'order-management',
  templateUrl: './order-management.component.html',
  styleUrls: ['./order-management.component.scss']
})
export class OrderManagementComponent implements OnInit {

  constructor(private roleService: RoleService) { }

  ngOnInit(): void {
  }

  securityRights(group: string) {
    return this.roleService.securityRights(group);
  }
}
