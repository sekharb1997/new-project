import { Component, OnInit } from '@angular/core';
import { RoleService } from "projects/common/src/lib";

@Component({
    selector: 'student-trip-mapping',
    templateUrl: './student-trip-mapping.component.html',
    styleUrls: ['./student-trip-mapping.component.scss']
  })
  export class StudentTripMappingComponent implements OnInit {

    constructor(private roleService: RoleService,) { }
  
    ngOnInit(): void {
    }

    securityRights(group: string) {
      return this.roleService.securityRights(group);
  }
  }
  
  