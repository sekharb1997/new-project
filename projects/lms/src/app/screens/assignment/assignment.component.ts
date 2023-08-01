import { Component, OnInit } from '@angular/core';
import { RoleService } from 'projects/common/src/lib';


@Component({
  selector: 'app-assignment',
  templateUrl: './assignment.component.html',
  styleUrls: ['./assignment.component.scss']
})
export class AssignmentComponent implements OnInit {

  constructor(private roleService: RoleService) { }

  ngOnInit(): void {
  }


  securityRights(group: string) {
    return this.roleService.securityRights(group);
  }

}
