import { Component, OnInit } from "@angular/core";
import { FormBuilder, FormGroup } from "@angular/forms";
import { ActivatedRoute } from "@angular/router";
import { BsModalRef, BsModalService } from "ngx-bootstrap/modal";
import { NgxSpinnerService } from "ngx-spinner";
import { EmployeeService } from "@hr-core";
import { CommunicationSetupService } from "../../core/service/communication-setup.service";

@Component({
    templateUrl: './communication-setup.component.html',
    styleUrls: ['communication-setup.component.scss']
})
export class SubscriptionComponent implements OnInit {

    subcriptionForm: FormGroup;
    communicationsetupModalRef: BsModalRef;
    employees: any = [];
    selectedEmployees: any = [];
    filteredList: any = [];
    editMode: boolean = false;
    setup: any;
    inputNames: any = '';
    

    constructor(private activatedRoute: ActivatedRoute,
                 private formBuilder: FormBuilder,
                 private modalService: BsModalService,
                 private spinner: NgxSpinnerService,
                 private employeeService: EmployeeService,
                 private communicationSetupService: CommunicationSetupService)
    {
        this.createForm();
    }

    ngOnInit(): void {
        console.log("init");
        this.loadEmployees();
        this.getCommunicationSetup();
        
       
    }

    private createForm()
    {
        this.subcriptionForm =  this.formBuilder.group({
            subcriptionType: [''],
            selectedEmployees:[[]],
            email:[],
            sms:[],
            pushNotification:[]

        })
    }

    private setFormData() {
       const input = {
            subscriptionType: "Day_Summary",
            sms: (this.setup.sms=='Y')?true:false,
            email:(this.setup.email=='Y')?true:false,
            pushNotification:(this.setup.pushNotification=='Y')?true:false,
            selectedEmployees: this.selectedEmployees,
       }
       this.subcriptionForm.patchValue(input);

    }

    public getSubscriptionDetails()
    {

    }

    private loadEmployees() {
        this.spinner.show();
        this.employeeService.getAllEmployees().subscribe(res => {
            this.spinner.hide();
            if (res) {
                this.employees = res;
            }
        }, error => {
            this.spinner.hide();
        })
    }

    submit()
    {
       console.log( this.subcriptionForm.value);
       let subscribers = "";
       let selectedemployees =this.subcriptionForm.get('selectedEmployees').value;
       console.log('selectedemployees '+JSON.stringify(selectedemployees))
       selectedemployees.forEach(element => {
        subscribers += element.value+',';
       });
       const request  ={
        communicationSetupId:this.setup.communicationSetupId,
        subscriptionType: "Day_Summary",
        sms:this.subcriptionForm.get('sms').value ? 'Y':'N',
        email:this.subcriptionForm.get('email').value ? 'Y':'N',
        pushNotification:this.subcriptionForm.get('pushNotification').value ? 'Y':'N',
        subscribers: subscribers,

       }
       console.log('request '+JSON.stringify(request));
       const input =[];
       input.push(request);
       this.communicationSetupService.addCommunicationSetup(input).subscribe((response) =>
       {
            this.cancel();
       });
    }

    getCommunicationSetup()
    {
        this.communicationSetupService.getDaySummaryCommunicationSetup().subscribe((response) =>
        {
            console.log('res '+JSON.stringify(response));
            this.setup = response;
            let tokenizer = this.setup.subscribers.split(",");
            console.log('token'+tokenizer);
            tokenizer.forEach( token => {
                console.log('token 1 '+token);
                if(token != null && token !=="" && token !==" ")
                {
                    this.employeeService.basicInfo(token).subscribe((response) => {
                    this.inputNames = this.inputNames+response.fullName+","; 
                    this.selectedEmployees.push(response);
                    })
                }
            })
        })
    }

    cancel()
    {
        this.editMode =false;
        this.selectedEmployees = [];    
        this.inputNames = '';
        this.getCommunicationSetup();
    }
    edit()
    {
        this.filteredList = this.employees.map(x => ({ display: x.fullName, value: x.employeeProfileId }));
        this.selectedEmployees = this.selectedEmployees.map(x => ({ display: x.fullName, value: x.employeeProfileId }));
        console.log('se '+JSON.stringify(this.selectedEmployees))
        if(this.setup && this.setup)
        {
            this.setFormData();
        }
        this.editMode = true;
    }

    createCommunicationSetup()
    {
        this.communicationSetupService.createCommunicationSetup().subscribe((response) => {
            this.getCommunicationSetup();
        })
    }

}