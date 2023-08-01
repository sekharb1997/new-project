import { Component, OnInit } from '@angular/core';
import { RoleService } from 'projects/common/src/lib';

@Component({
  selector: 'stationary-orders',
  templateUrl: './stationary-orders.component.html',
  styleUrls: ['./stationary-orders.component.scss']
})
export class StationaryOrdersComponent implements OnInit {

  constructor(private roleService: RoleService) { }

  ngOnInit(): void {
  }

  securityRights(group: string) {
    return this.roleService.securityRights(group);
  }
}
