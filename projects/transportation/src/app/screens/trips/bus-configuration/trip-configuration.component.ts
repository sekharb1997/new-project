import { CommonConstant } from '@academic-core';
import { ChangeDetectorRef, Component, EventEmitter, Input, OnInit, Output, SimpleChange, ViewChild } from '@angular/core';
import { AccessRole, Module, SecurityRole } from 'models';
import { BsModalRef, BsModalService } from 'ngx-bootstrap/modal';
import { NgxSpinnerService } from 'ngx-spinner';
import { MessageService, RoleService } from 'projects/common/src/lib';
import { SecurityRoleService } from 'projects/security/src/app/core/service/role.service';
import { TransportService } from '../../../core';
import Swal from 'sweetalert2';
import { AddEditBusStopComponent } from '../../../shared/components';
import { AddEditBusTripComponent } from '../../../shared/components/add-edit-trip/add-edit-trip.component';
import { ToastrService } from "ngx-toastr";

@Component({
  selector: 'app-trip-configuration',
  templateUrl: './trip-configuration.component.html',
  styleUrls: ['./trip-configuration.component.scss']
})
export class TripConfigurationComponent implements OnInit {

  @Input() trips: any;
  @Input() selectedBusRoute: any;

  @Input() editable: boolean = false;
  role: SecurityRole = null;

  searchString;
  loading: boolean;
  search: { [key: string]: any } = {
    orderBy: 'id',
    direction: 'asc',
    size: CommonConstant.defaultPageSize,
    page: 0,
  };
  total: number;
  loadingIndicator = true;
  reorderable = true;
  userModalRef: BsModalRef;
  columns = [{ prop: 'username' }, { name: 'appName' }, { name: 'id', sortable: false }];
  selectedPageSize = 10;
  pageSizes = [10, 20, 50, 100];
  @ViewChild('aksharTable') table: any;

  @Output()
  change: EventEmitter<any> = new EventEmitter();

  @Output()
  getBusTripByRouteUpdated: EventEmitter<any> = new EventEmitter();

  isEdit: boolean = true;
  editing = {};
  arrivalTime: any[] = [];
  departureTime: any[] = [];

  constructor(
    private spinner: NgxSpinnerService,
    private roleService: SecurityRoleService,
    private messageService: MessageService,
    private transportService: TransportService,
    private modalService: BsModalService,
    private cd: ChangeDetectorRef,
    private rolesService: RoleService,
    private toaster: ToastrService,
  ) { }

  ngOnInit(): void {
    //console.error(this.trips);
    this.trips.forEach(e => {
      e.scheduleList.forEach(f => {
        f.isEdit = false;
      })
    });
    console.log(this.trips)
  }

  deleteBusTrip(modal: any, index: number, tripId: number) {
    this.loading = true;
    this.transportService.deleteBustrip(tripId).subscribe(
      () => {
        this.loading = false;
        Swal.fire({
          title: 'Deleted!',
          text: 'Trip has been deleted.',
          icon: 'success',
          allowOutsideClick: false
        });
        this.getBusTripByRouteUpdated.emit();
      },
      (error) => {
        this.loading = false;
        if (error.status === 406 || error.status === 400) {
          this.toaster.error(error['error'].message);
        }
        else {
            this.toaster.error('There is some error', 'Error');
        }
      }
    );
  }

  editBusSchedule(isEdit?: boolean, idx?: number, rowIndex?: number) {

    this.trips[idx].scheduleList[rowIndex].isEdit = !this.trips[idx].scheduleList[rowIndex].isEdit;

  }

  saveBusSchedule(idx) {

    this.transportService.updateBustripschedule(this.trips[idx].scheduleList).subscribe((response) => {
      this.spinner.hide();


    }, error => {
      this.spinner.hide();
    });
  }

  addEditBusTrip(isEdit?: boolean, idx?: number, rowIndex?: number) {

    const selectedTrip = this.trips[idx];

    const initialState = {
      trip: {
        ...selectedTrip, ...this.selectedBusRoute,
        busRouteConfigId: this.selectedBusRoute.routeId,
        driverProfile: selectedTrip.driverProfile.employeeProfileId,
        cleanerProfile: selectedTrip.cleanerProfile.employeeProfileId,
        capacity: selectedTrip.busProfile.capacity,
        busProfileId: selectedTrip.busProfile.busProfileId,
        isEdit: isEdit
      },
      isEdit: isEdit
    };
    this.userModalRef = this.modalService.show(AddEditBusTripComponent, { initialState, class: 'modal-lg' });
    this.userModalRef.content.onClose.subscribe((result: string) => {
      if (result) {
        this.getBusTripByRouteUpdated.emit();
      }
    });

  }

  delete(modal: any, index: number, busTripScheduleId: number) {
    this.loading = true;
    this.transportService.deleteBusMaintenance(busTripScheduleId).subscribe(
      () => {
        this.loading = false;
        //this.getBusConfigDetailsEmit.emit();
        Swal.fire({
          title: 'Deleted!',
          text: 'Trip has been deleted.',
          icon: 'success',
          allowOutsideClick: false
        });
        this.getBusTripByRouteUpdated.emit();
      },
      (error) => {
        this.loading = false;
        if (error.status === 406) {
          Swal.fire({
            title: 'Error!',
            text: error.message,
            icon: 'error',
            allowOutsideClick: false
          });
        }
      }
    );
  }

  onIsStopClick(event, data, rowIndex, index) {
    if (this.trips && this.trips.length > 0 && this.trips[index].scheduleList && this.trips[index].scheduleList.length > 0) {
      const schedule = this.trips[index].scheduleList.filter(item => item['busTripScheduleId'] == data['busTripScheduleId']);
      if (schedule && schedule.length > 0) {
        if(event.target.checked == true)
        {
          schedule[0]['isStop'] = 'Y' ;
        }
        if(event.target.checked == false)
        {
          //schedule[0]['isStop'] = 'N' ;
          this.cd.detectChanges();
          this.getBusSchedule(schedule[0].busTripScheduleId,schedule,index,event);
        }        
      }
    }
    console.log(this.trips)
  }

  edit(index) {
    this.editing['-value'] = true;
    this.isEdit = false;
    if (this.trips && this.trips.length > 0 && this.trips[index].scheduleList && this.trips[index].scheduleList.length > 0) {
      for (let i = 0; i < this.trips[index].scheduleList.length; i++) {
        this.arrivalTime[i] = this.trips[index].scheduleList[i]['arrivalTime'];
        this.departureTime[i] = this.trips[index].scheduleList[i]['departureTime'];
      }
    }
  }

  cancel() {
    this.isEdit = true;
    this.editing['-value'] = false;
    this.getBusTripByRouteUpdated.emit();
  }

  save(index) {
    console.log(this.trips[index]);
    this.spinner.show();
    this.transportService.addOrUpdateBusTripScheduleList(this.trips[index].scheduleList).subscribe(res => {
      this.editing['-value'] = false;
      this.isEdit = true;
      this.getBusTripByRouteUpdated.emit();
      this.spinner.hide();
      this.messageService.success('Success', 'Student trip scheduled successfully');
    }, (error) => {
      console.log(error);
      this.spinner.hide();
    });
  }

  securityRights(group: string) {
    return this.rolesService.securityRights(group);
  }

  getBusSchedule(busTripScheduleId: number,schedule, index:number,event) {
    this.loading = true;
    this.transportService.getBusTripSchedule(busTripScheduleId).subscribe(
      () => {
        this.loading = false;
        this.isEdit = false;
        event.target.checked = false;
        schedule[0]['isStop'] = 'N' ;
      },
      (error) => {
        event.target.checked = true;
        this.isEdit = false;
        this.loading = false;
        schedule[0]['isStop'] = 'Y' ;
        if (error.status === 406 || error.status === 400) {
          this.toaster.error(error['error'].message);
        }
        else {
            this.toaster.error('There is some error', 'Error');
        }
      }
    );
  }

}
