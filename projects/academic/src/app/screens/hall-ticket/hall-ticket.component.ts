import { Component, OnInit } from '@angular/core';
import { RoleService } from 'projects/common/src/lib';

@Component({
  selector: 'app-hall-ticket',
  templateUrl: './hall-ticket.component.html',
  styleUrls: ['./hall-ticket.component.scss']
})
export class HallTicketComponent implements OnInit {

  constructor(private roleService: RoleService) { }

  ngOnInit(): void {
  }

  securityRights(group: string) {
    return this.roleService.securityRights(group);
  }
}
