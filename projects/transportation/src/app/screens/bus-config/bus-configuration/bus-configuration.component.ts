import { CommonConstant } from '@academic-core';
import { Component, EventEmitter, Input, OnInit, Output, SimpleChange, ViewChild } from '@angular/core';
import { AccessRole, Module, SecurityRole } from 'models';
import { BsModalRef, BsModalService } from 'ngx-bootstrap/modal';
import { NgxSpinnerService } from 'ngx-spinner';
import { MessageService, RoleService } from 'projects/common/src/lib';
import { SecurityRoleService } from 'projects/security/src/app/core/service/role.service';
import { TransportService } from '../../../core';
import Swal from 'sweetalert2';
import { AddEditBusStopComponent } from '../../../shared/components';
import { Bus } from 'projects/model/bus';
import { AddEditBusProfleComponent } from '../../../shared/components/add-edit-busProfile/add-edit-busProfile.component';
import { AddEditBusInsuranceComponent } from '../../../shared/components/add-edit-insurance/add-edit-insurance.component';
import { AddEditBusMaintenanceComponent } from '../../../shared/components/add-edit-maintenance/add-edit-maintenance.component';
import { ToastrService } from "ngx-toastr";

@Component({
  selector: 'app-bus-configuration',
  templateUrl: './bus-configuration.component.html',
  styleUrls: ['./bus-configuration.component.scss']
})
export class BusConfigurationComponent implements OnInit {

  @Input() selectedBusDetails: any;

  @Input() editable: boolean = false;
  role: SecurityRole = null;
  classModalRef: BsModalRef;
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
  selectedPageSize = 10;
  pageSizes = [10, 20, 50, 100];
  @ViewChild('aksharTable') table: any;

  @Output()
  change: EventEmitter<any> = new EventEmitter();

  @Output()
  getAllBus = new EventEmitter<string>();

  @Output()
  getBusConfigDetailsEmit = new EventEmitter<string>();

  constructor(
    private spinner: NgxSpinnerService,
    private roleService: SecurityRoleService,
    private rolesSercice: RoleService,
    private messageService: MessageService,
    private transportService: TransportService,
    private modalService: BsModalService,
    private toaster: ToastrService,
  ) { }

  ngOnInit(): void {
    //console.error(this.selectedBusDetails);
  }

  deleteBusStops(modal: any, index: number, busStopId: number) {
    this.loading = true;
    this.transportService.deleteBusStops(busStopId).subscribe(
      () => {
        this.loading = false;
        Swal.fire({
          title: 'Deleted!',
          text: 'Bus Stop has been deleted.',
          icon: 'success',
          allowOutsideClick: false
        });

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

  deleteBusIns(modal: any, index: number, insuranceId: number) {
    this.loading = true;
    this.transportService.deleteBusinsurance(insuranceId).subscribe(
      () => {
        this.loading = false;
        this.getBusConfigDetailsEmit.emit();
        Swal.fire({
          title: 'Deleted!',
          text: 'Insurance has been deleted.',
          icon: 'success',
          allowOutsideClick: false
        });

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

  deleteBusMain(modal: any, index: number, maintenanceHistoryId: number) {
    this.loading = true;
    this.transportService.deleteBusMaintenance(maintenanceHistoryId).subscribe(
      () => {
        this.loading = false;
        this.getBusConfigDetailsEmit.emit();
        Swal.fire({
          title: 'Deleted!',
          text: 'Mainteance has been deleted.',
          icon: 'success',
          allowOutsideClick: false
        });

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

  addEditBusConfig(isAdd?: boolean, item?: any) {
    const initialState = {
      busProfile: isAdd ? {} : { ...item.bus },
      isEdit: isAdd ? false : true
    };
    this.classModalRef = this.modalService.show(AddEditBusProfleComponent, { initialState, class: 'modal-lg' });
    this.classModalRef.content.onClose.subscribe((result) => {
      if (result) {
        this.getAllBus.emit();
      }
    });

  }

  addEditBusConfigIns(isAdd?: boolean, item?: any) {
    const initialState = {
      insurance: isAdd ? { busProfileId: this.selectedBusDetails.bus.busProfileId } : { ...item, busProfileId: this.selectedBusDetails.bus.busProfileId },
      isEdit: isAdd ? false : true
    };
    this.classModalRef = this.modalService.show(AddEditBusInsuranceComponent, { initialState, class: 'modal-lg' });
    this.classModalRef.content.onClose.subscribe((result) => {
      if (result) {
        // this.selectedBusDetails.insurance = [];
        this.getBusConfigDetailsEmit.emit();
      }
    });

  }

  addEditBusConfigMain(isAdd?: boolean, item?: any) {
    const initialState = {
      maintenance: isAdd ? { busProfileId: this.selectedBusDetails.bus.busProfileId } : { ...item, busProfileId: this.selectedBusDetails.bus.busProfileId },
      isEdit: isAdd ? false : true
    };
    this.classModalRef = this.modalService.show(AddEditBusMaintenanceComponent, { initialState, class: 'modal-lg' });
    this.classModalRef.content.onClose.subscribe((result) => {
      if (result) {
        // this.selectedBusDetails.maintenance = [];
        this.getBusConfigDetailsEmit.emit();
      }
    });

  }

  openInsurance(event) {
    if (event) {
      this.getBusConfigDetailsEmit.emit();
    }
  }

  openMaintanance(event) {
    if (event) {
      this.getBusConfigDetailsEmit.emit();
    }
  }

  securityRights(group: string) {
    return this.rolesSercice.securityRights(group);
  }
}
