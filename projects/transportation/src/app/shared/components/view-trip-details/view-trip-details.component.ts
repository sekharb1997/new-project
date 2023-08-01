import { Component, OnInit, Input } from "@angular/core";
import { Subject } from 'rxjs';
import { BsModalRef } from 'ngx-bootstrap/modal';
import { FormBuilder, FormControl, FormGroup } from "@angular/forms";
import { NgxSpinnerService } from 'ngx-spinner';
import { TransportService } from '../../../core';
import { LookupCategory } from 'models';
import { LookupService } from 'projects/common/src/public-api';
import Swal from "sweetalert2";
import { Router } from "@angular/router";
import { SchoolService, Type } from "@school-core";

@Component({
    templateUrl: './view-trip-details.component.html',
    styleUrls: ['view-trip-details.component.scss'],
})
export class ViewTripDetailsComponent implements OnInit {
    onClose: Subject<boolean> = new Subject();
    tripDetails:any;
    title:any;
    addToInwardList: any = [];
    addToOutwardList: any = [];
    addToInwardTrip: any = '';
    addToOutwardTrip: any = '';
    busTypes:any = []; 
    profileForm: FormGroup;
    inwardTimeList: any = [];
    outwardTimeList: any = [];
    busStopsList: any = [];
    lookupCategory: any = LookupCategory;
    selectedPickUpStop: any;
    selectedDropOffStop: any;
    selectedInwardTrip: any;
    selectedOutwardTrip:any;
    isSchool:boolean = false;

    constructor(private bsModalRef: BsModalRef,
        private schoolService: SchoolService,
        private formBuilder: FormBuilder,
        private transportService: TransportService,
        private lookupService: LookupService,
        private spinner: NgxSpinnerService,
        private router: Router,)
    {
      this.createForm();   
    }
    
    ngOnInit()
    { 
        this.getProfileType();
        this.getBusTypes();
        this.getAllBusStopsNoPage();
        this.getTimeSlots();
        this.setData();
    }    
   
    setData()
    {
        if(this.tripDetails.busType)
        {
            this.profileForm.get('busType').setValue(this.tripDetails.busType);
        }
        if(this.tripDetails.pickUpBusStop)
        {
            this.profileForm.get('pickUpBusStop').setValue(this.tripDetails.pickUpBusStop.busStopId);
            this.selectedPickUpStop = this.tripDetails.pickUpBusStop;
        }
        if(this.tripDetails.inwardTimeSlot)
        { 
            this.profileForm.get('inwardTimeSlot').setValue(this.tripDetails.inwardTimeSlot);
        }
        if(this.tripDetails.dropOffBusStop)
        {
            this.profileForm.get('dropOffBusStop').setValue(this.tripDetails.dropOffBusStop.busStopId);
            this.selectedDropOffStop = this.tripDetails.dropOffBusStop;
        }
        if(this.tripDetails.outwardTimeSlot)
        { 
            this.profileForm.get('outwardTimeSlot').setValue(this.tripDetails.outwardTimeSlot);
        }
        if(this.tripDetails.busType) 
        {
            if(this.tripDetails.pickUpBusStop && this.tripDetails.inwardTimeSlot)
            {
                this.getAllBusInwardTripsByRouteType();
            }
            if(this.tripDetails.dropOffBusStop && this.tripDetails.outwardTimeSlot)
            {
                this.getAllBusOutwardTripsByRouteType();
            }
        }
        
        if(this.tripDetails.inwardTrip)
        { 
            this.profileForm.get('addToInwardTrip').setValue(this.tripDetails.inwardTrip.tripId);
            this.selectedInwardTrip = this.tripDetails.inwardTrip;
        }
        if(this.tripDetails.outwardTrip)
        { 
            this.profileForm.get('addToOutwardTrip').setValue(this.tripDetails.outwardTrip.tripId);
            this.selectedOutwardTrip =  this.tripDetails.outwardTrip;
        }
    }

    save()
    {
        const data = this.tripDetails;
        data['busType'] = this.profileForm.get('busType').value;
        data['inwardTimeSlot'] = this.profileForm.get('inwardTimeSlot').value;
        data['outwardTimeSlot'] = this.profileForm.get('outwardTimeSlot').value;
        if(this.selectedPickUpStop)
        {
            data['pickUpBusStop'] = this.selectedPickUpStop;
        }
        if(this.selectedDropOffStop)
        {
            data['dropOffBusStop'] = this.selectedDropOffStop;
        }
        let message = "";
        if(this.tripDetails.inwardTrip != null && this.selectedInwardTrip == null && this.tripDetails.outwardTrip != null && this.selectedOutwardTrip == null)
        {
             message = "Trip has successfully un-assigned."
        }   
        else
        {
            message = "Trip has successfully changed."
        }
        data['inwardTrip'] = this.selectedInwardTrip;
        data['outwardTrip'] = this.selectedOutwardTrip;    
        
        this.transportService.changeTrip(data).subscribe((response) =>{
            Swal.fire({
                title: '',
                icon: 'success',
                html: message+` Adjust transport fees in <br>
                <a href="https://finance.schooladminportal.com/student/student-fee/${this.tripDetails.student.studentProfileId}/fee-details">Finance</a>.`,
                showCloseButton: true,
                showCancelButton: false,
                focusConfirm: false,
                allowOutsideClick: false
            }).then((result) => {
                if (result.isConfirmed) {
                    Swal.close;
                    this.onClose.next(true);
                    this.bsModalRef.hide();
                }
            }); 
        });   
    }

    private createForm() {
        this.profileForm = this.formBuilder.group({
            busType : [""],
            routeType: [""],
            pickUpBusStop: [],
            dropOffBusStop: [],
            inwardTimeSlot: [""],
            outwardTimeSlot: [""],
            mappingType: [""],
            addToInwardTrip:[""],
            addToOutwardTrip:[""]
        });
    }
    
    saveClose() {
        this.onClose.next(true);
        this.bsModalRef.hide();
    }

    close() {
        this.bsModalRef.hide()
    }

    getAllBusInwardTripsByRouteType() {
        const params = {
            routeType: "Inward",
            busType: this.profileForm.get('busType').value,
            busStopId: this.profileForm.get('pickUpBusStop').value,
            timeSlot: this.profileForm.get('inwardTimeSlot').value,
        }
        this.spinner.show();
        this.transportService.getAllBusTripsByRouteType(params).subscribe((response) => {
            this.spinner.hide();
            this.addToInwardList = response;

        }, error => {
            this.spinner.hide();
            this.addToInwardList = [];
        });
    }
    getAllBusOutwardTripsByRouteType() {
        const params = {
            routeType: "Outward",
            busType: this.profileForm.get('busType').value,
            busStopId: this.profileForm.get('dropOffBusStop').value,
            timeSlot: this.profileForm.get('outwardTimeSlot').value,
        }
        this.spinner.show();
        this.transportService.getAllBusTripsByRouteType(params).subscribe((response) => {
            this.spinner.hide();
            this.addToOutwardList = response;

        }, error => {
            this.spinner.hide();
            this.addToOutwardList = [];
        });
    }

    getBusTypes() {
        this.lookupService.lookup(LookupCategory.BUS_TYPE).subscribe((x) => {
            this.busTypes = x;
        });
    }

    getTimeSlots() {
        this.lookupService.lookup(LookupCategory.INWARD_TIME_SLOT).subscribe((x) => {
            this.inwardTimeList = x;
        });
        this.lookupService.lookup(LookupCategory.OUTWARD_TIME_SLOT).subscribe((x) => {
            this.outwardTimeList = x;
        });
    }
    
    onInwardComboChange()
    {
        if (!(this.profileForm.value['busType'] == null || this.profileForm.value['busType'] == "")  &&
            !(this.profileForm.value['pickUpBusStop'] == null || this.profileForm.value['pickUpBusStop'] == "" ) &&
            !(this.profileForm.value['inwardTimeSlot'] == null ||  this.profileForm.value['inwardTimeSlot'] == "")) {
                this.getAllBusInwardTripsByRouteType();
        }
    }

    onOutwardComboChange()
    {
        if (!(this.profileForm.value['busType'] == null || this.profileForm.value['busType'] == "")  &&
            !(this.profileForm.value['dropOffBusStop'] == null || this.profileForm.value['dropOffBusStop'] == "" ) &&
            !(this.profileForm.value['outwardTimeSlot'] == null ||  this.profileForm.value['outwardTimeSlot'] == "")) {
                this.getAllBusOutwardTripsByRouteType();
        }
    }

    onBusTypeChange(event) 
    {
        this.profileForm.get('inwardTimeSlot').setValue('');
        this.profileForm.get('pickUpBusStop').setValue('');
        this.profileForm.get('outwardTimeSlot').setValue('');
        this.profileForm.get('dropOffBusStop').setValue('');
        this.profileForm.get('addToInwardTrip').setValue('');
        this.profileForm.get('addToOutwardTrip').setValue('');
        this.addToInwardList = [];
        this.addToOutwardList = [];
        this.selectedDropOffStop = null;
        this.selectedPickUpStop = null;
        this.selectedOutwardTrip = null;
        this.selectedInwardTrip = null;
    }

    getAllBusStopsNoPage() {
        this.spinner.show();
        this.transportService.getAllBusStopsNoPage().subscribe((response) => {
            this.spinner.hide();
            this.busStopsList = response;

        }, error => {
            this.spinner.hide();
        });
    }

    onPickUpBusStopChange(event){
        this.profileForm.get('inwardTimeSlot').setValue('');
        this.profileForm.get('addToInwardTrip').setValue('');
        this.selectedPickUpStop = null;
        this.selectedInwardTrip = null;
        if(event.target.value) {
             const pickUpStop = this.busStopsList.filter(e => e.busStopId == event.target.value);
             if(pickUpStop && pickUpStop.length >0)
             {
                this.selectedPickUpStop = pickUpStop[0];
             }
           }
    }

    onDropOffBusStopChange(event){
        this.profileForm.get('outwardTimeSlot').setValue('');
        this.profileForm.get('addToOutwardTrip').setValue('');
        
        this.selectedPickUpStop = null;
        this.selectedOutwardTrip = null;
        
        if(event.target.value) {
             const dropOffStop = this.busStopsList.filter(e => e.busStopId == event.target.value);
             if(dropOffStop && dropOffStop.length >0)
             {
                this.selectedDropOffStop = dropOffStop[0];
             }
           }
    }
    onInwardTimeSlotChange()
    {
        this.profileForm.get('addToInwardTrip').setValue('');
        this.selectedInwardTrip = null;
    }   

    onOutwardTimeSlotChange()
    {
        this.profileForm.get('addToOutwardTrip').setValue('');
        this.selectedOutwardTrip = null;
    }

    onInwardTripChange(event)
    {
        if(event.target.value)
        {
            const trip = this.addToInwardList.filter( e => e.tripId == event.target.value);
            if(trip && trip.length >0)
            {
               this.selectedInwardTrip = trip[0];
            }
        }        
        else
        {
            this.selectedInwardTrip = null;
        }
    }

    onOutwardTripChange(event)
    {
        if(event.target.value)
        {
            const trip = this.addToOutwardList.filter( e => e.tripId == event.target.value);
            if(trip && trip.length >0)
            {
               this.selectedOutwardTrip = trip[0];
            }            
        }
        else
            {
                this.selectedOutwardTrip = null;
            }
    }

    getProfileType() {
        this.schoolService.getSchoolProfileType().subscribe((response) => {
            this.isSchool = response.type === Type.school ? true : false;
        });
    }

}
   