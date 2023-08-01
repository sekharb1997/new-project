import { Component, OnInit, ViewChild } from "@angular/core";
import { LookupService } from "projects/common/src/public-api";
import { StudentService } from "@student-core";
import { NgxCsvParser } from "ngx-csv-parser";
import { NgxCSVParserError } from "ngx-csv-parser";
import { LookupCategory } from "models";
import { ToastrService } from 'ngx-toastr';
import * as moment from 'moment';
import { UploadService } from "projects/common/src/lib";
import swal from 'sweetalert2';
import { NgxSpinnerService } from "ngx-spinner";

// import * as XLSX from 'xlsx';
// import { LookupCategory, StudentField } from 'models';
declare var $: any;
// const { read, write, utils } = XLSX;
type AOA = any[][];

@Component({
  templateUrl: "./student.component.html",
  styleUrls: ["student.component.scss"],
})
export class ImportStudentComponent implements OnInit {
  csvRecords: any = [];
  csvTableHeading: any = [];
  header = false;
  recordObj: any = {};
  listPush: any = [];
  finalPush: any = [];
  bloodGrpList: any = [];
  genderList: any = [];
  nationalityList: any = [];
  boardingTypeList: any = [];
  admissionCatList: any = [];
  importInstance: any = [];
  casteList: any = [];
  classOfAdmissionList: any = [];
  reserveCategories: any = [{
    displayName: 'Yes',
    value: 'Y'
  }, {
    displayName: 'No',
    value: 'N'
  }];
  econBackwardInds: any = [{
    displayName: 'Yes',
    value: 'Y'
  }, {
    displayName: 'No',
    value: 'N'
  }];
  lateralInds: any = [{
    displayName: 'Yes',
    value: 'Y'
  }, {
    displayName: 'No',
    value: 'N'
  }];
  physicallyChallengedInds: any = [{
    displayName: 'Yes',
    value: 'Y'
  }, {
    displayName: 'No',
    value: 'N'
  }];
  errorInLine: boolean = false;
  importSuccessful: boolean = false;
  step3: boolean = false;
  disableNextBtn = false;
  isUpload = true;
  currentTab = 'upload';
  prevTab = 'validate';
  uploaded = false;
  fileName = "";

  searchParams: Record<string, string | number> = {
    classroomId: 0,
    fieldName: null,
  };
  languageList: string[];

  constructor(
    private studentService: StudentService,
    private lookupService: LookupService,
    private toastr: ToastrService,
    private ngxCsvParser: NgxCsvParser,
    private uploadService: UploadService,
    private spinner: NgxSpinnerService
  ) { }

  ngOnInit() {
    // this.getStudentFields();
    // this.excelForm = this.fb.group({
    // });
    this.lookupService.lookup(LookupCategory.BLOOD_GROUP).subscribe((result) => {
      this.bloodGrpList = result;
    }, (error) => { }
    );
    this.lookupService.lookup(LookupCategory.GENDER).subscribe((result) => {
      this.genderList = result;
    }, (error) => { }
    );
    this.lookupService.lookup(LookupCategory.NATIONALITY).subscribe((result) => {
      this.nationalityList = result;
    }, (error) => { }
    );
    this.lookupService.lookup(LookupCategory.BOARDING_TYPE).subscribe((result) => {
      this.boardingTypeList = result;
    }, (error) => { }
    );
    this.lookupService.lookup(LookupCategory.ADMISSION_CATEGORY).subscribe((result) => {
      this.admissionCatList = result;
    }, (error) => { }
    );
    this.lookupService.lookup(LookupCategory.CASTE).subscribe((result) => {
      this.casteList = result;
    }, (error) => { }
    );
    this.lookupService.lookup(LookupCategory.Languages).subscribe((result) => {
      this.languageList = result;
    }, (error) => { });
    this.lookupService.lookup(LookupCategory.CLASS_OF_ADMISSION).subscribe((result) => {
      this.classOfAdmissionList = result;
    }, (error) => { }
    );
  }

  getStudentImportTemplate() {
    const params = {
      module: 'General',
      fileName: 'Templates/StudentImportTemplate.csv',
    }
    this.uploadService.getDocument(params).subscribe((data) => {
      if (data && data.status !== 406) {
        window.open(data.URL, '_blank');
      } else {
        this.toastr.error('No sample file available');
      }
    }, err => {
      this.toastr.error('Error while downloading sample file');
    });
  }

  @ViewChild("fileImportInput", { static: false }) fileImportInput: any;

  fileChangeListener($event: any): void {
    const files = $event.srcElement.files;
    this.fileName = files[0].name;
    console.time("parsing");
    this.ngxCsvParser
      .parse(files[0], { header: this.header, delimiter: "," })
      .pipe()
      .subscribe((result: []) => {
        console.timeEnd("parsing");
        this.disableNextBtn = false;
        this.importInstance = result.filter(row => Object.values(row).some(value => value !== ''));
        this.finalPush = [];
        for (let i = 0; i < this.importInstance.length; i++) {
          //INVALID PHONE PRIMARY/SECONDARY
          if (i != 0) {
            if (!this.importInstance[i][33] || String(this.importInstance[i][33]).match(/^\d{10}$/)) {
              this.importInstance[i].invalidSecondaryNumber = false;
            } else {
              this.importInstance[i].invalidPrimaryNumber = true;
            }
            if (!this.importInstance[i][39] || String(this.importInstance[i][39]).match(/^\d{10}$/)) {
              this.importInstance[i].invalidSecondaryNumber = false;
            } else {
              this.importInstance[i].invalidSecondaryNumber = true;
            }
          }

          //MATCHING INVALID GENDER
          if (this.genderList && this.genderList.length > 0) {
            this.genderList.forEach((e, idx) => {
              if (!this.importInstance[i][8]) {
                this.importInstance[i].validGender = true;
              }
              if (this.importInstance[i][8] == e.value) {
                this.importInstance[i].validGender = true;
                // this.importInstance[i].push('valid')
              }
              if ((idx + 1) === this.genderList.length && (this.importInstance[i].validGender && this.importInstance[i].validGender !== true)) {
                this.importInstance[i].invalidGender = true;
                // this.importInstance[i].push('invalid')
              }
            })
          }

          //MATCHING INVALID BLOOD GROUP
          if (this.bloodGrpList && this.bloodGrpList.length > 0) {
            this.bloodGrpList.forEach((e, idx) => {
              if (!this.importInstance[i][15]) {
                this.importInstance[i].validBloodGrp = true;
              }
              if (this.importInstance[i][15] == e.value) {
                this.importInstance[i].validBloodGrp = true;
              }
              if ((idx + 1) === this.bloodGrpList.length && (this.importInstance[i].validBloodGrp && this.importInstance[i].validBloodGrp !== true)) {
                this.importInstance[i].invalidBloodGrp = true;
              }
            })
          }

          //MATCHING INVALID CLASS OF ADMISSION
          // if (this.classOfAdmissionList && this.classOfAdmissionList.length > 0) {
          //   this.classOfAdmissionList.forEach((e, idx) => {
          //     if (!this.importInstance[i][5]) {
          //       this.importInstance[i].validClassOfAdmission = true;
          //     }
          //     if (this.importInstance[i][5] == e.value) {
          //       this.importInstance[i].validClassOfAdmission = true;
          //     }
          //     if ((idx + 1) === this.classOfAdmissionList.length && (this.importInstance[i].validClassOfAdmission && this.importInstance[i].validClassOfAdmission !== true)) {
          //       this.importInstance[i].invalidClassOfAdmission = true;
          //     }
          //   })
          // }

          //MATCHING INVALID BOARDING TYPE
          if (this.boardingTypeList && this.boardingTypeList.length > 0) {
            this.boardingTypeList.forEach((e, idx) => {
              if (!this.importInstance[i][10]) {
                this.importInstance[i].validBoarding = true;
              }
              if (this.importInstance[i][10] == e.value) {
                this.importInstance[i].validBoarding = true;
              }
              if ((idx + 1) === this.boardingTypeList.length && (this.importInstance[i].validBoarding && this.importInstance[i].validBoarding !== true)) {
                this.importInstance[i].invalidBoardingType = true;
              }
            })
          }

          //MATCHING INVALID NATIONALITY 
          if (this.nationalityList && this.nationalityList.length > 0) {
            this.nationalityList.forEach((e, idx) => {
              if (!this.importInstance[i][7]) {
                this.importInstance[i].validNationality = true;
              }
              if (this.importInstance[i][7] == e.value) {
                this.importInstance[i].validNationality = true;
              }
              if ((idx + 1) === this.nationalityList.length && (this.importInstance[i].validNationality && this.importInstance[i].validNationality !== true)) {
                this.importInstance[i].invalidNationality = true;
              }
            })
          }

          //MATCHING INVALID ADMISSION CATEGORY
          if (this.admissionCatList && this.admissionCatList.length > 0) {
            this.admissionCatList.forEach((e, idx) => {
              if (!this.importInstance[i][12]) {
                this.importInstance[i].validAdmCategory = true;
              }
              if (this.importInstance[i][12] == e.value) {
                this.importInstance[i].validAdmCategory = true;
              }
              if ((idx + 1) === this.admissionCatList.length && (this.importInstance[i].validAdmCategory && this.importInstance[i].validAdmCategory !== true)) {
                this.importInstance[i].invalidAdmCategory = true;
              }
            })
          }

          //MATCHING INVALID CASTE
          if (this.casteList && this.casteList.length > 0) {
            this.casteList.forEach((e, idx) => {
              if (!this.importInstance[i][16]) {
                this.importInstance[i].validCaste = true;
              }
              if (this.importInstance[i][16] == e.value) {
                this.importInstance[i].validCaste = true;
              }
              if ((idx + 1) === this.casteList.length && (this.importInstance[i].validCaste && this.importInstance[i].validCaste !== true)) {
                this.importInstance[i].invalidCaste = true;
              }
            })
          }
          // invalid language
          if (this.languageList && this.languageList.length > 0) {
            this.languageList.forEach((language: any, idx) => {
              if (!this.importInstance[i][18]) {
                this.importInstance[i].validLanguage = true;
              }
              if (this.importInstance[i][18] === language.value) {
                this.importInstance[i].validLanguage = true;
              }
              if ((idx + 1) === this.languageList.length && (this.importInstance[i].validLanguage && this.importInstance[i].validLanguage !== true)) {
                this.importInstance[i].invalidLanguage = true;
              }
            })
          }
        }
        this.uploaded = true;
        this.csvRecords = result;
        this.csvTableHeading = this.importInstance[0];
        this.importInstance.splice(0, 1);

        this.importInstance.forEach((e, idx) => {
          const listPush = [];
          if (idx <= this.importInstance.length - 1) {
            for (let j = 0; j < this.csvTableHeading.length; j++) {
              const recordObj = {
                key: this.csvTableHeading[j],
                value: e[j]
              };
              listPush.push(recordObj);
            }
          }
          this.finalPush.push(listPush);
          console.log(this.finalPush)
        });
      },
        (error: NgxCSVParserError) => {
          this.toastr.error(error.message);
          this.disableNextBtn = true;
        }
      );
  }

  //ON DROPDOWN VALUE CHANGE
  onSelectDropdown(data: {
    key: string | number; value: any;
  }, index: string | number, event: {
    currentTarget: {
      value: any;
    };
  }) {
    switch (data.key) {
      case 'GENDER':
        this.importInstance[index].invalidGender = false;
        this.mapData(index, data.key, event.currentTarget.value);
        break;
      case 'BLOOD_GROUP':
        this.importInstance[index].invalidBloodGrp = false;
        this.mapData(index, data.key, event.currentTarget.value);
        break;
      case 'BOARDING_TYPE':
        this.importInstance[index].invalidBoardingType = false;
        this.mapData(index, data.key, event.currentTarget.value);
        break;
      case 'NATIONALITY':
        this.importInstance[index].invalidNationality = false;
        this.mapData(index, data.key, event.currentTarget.value);
        break;
      case 'ADMISSION_CATEGORY':
        this.importInstance[index].invalidAdmCategory = false;
        this.mapData(index, data.key, event.currentTarget.value);
        break;
      case 'CASTE':
        this.importInstance[index].invalidCaste = false;
        this.mapData(index, data.key, event.currentTarget.value);
        break;
      // case 'CLASS_OF_ADMISSION':
      //   this.importInstance[index].invalidClassOfAdmission = false;
      //   this.mapData(index, data.key, event.currentTarget.value);
      //   break;
      default:
        break;
    }
  }

  validateInput = (data, index) => {
    const keys = ['MOBILE_PRIMARY', 'MOBILE_SECONDARY'];
    if (keys.includes(data.key)) {
      const condition = String(data.value).match(/^\d{10}$/);
      switch (data.key) {
        case 'MOBILE_PRIMARY':
          // validate if data.value is a number. field is optional
          if (data.value) { /* has value */
            if (condition) { /* needs to be a number */
              this.importInstance[index].invalidPrimaryNumber = false;
            } else {
              this.importInstance[index].invalidPrimaryNumber = true;
            }
          } else {
            this.importInstance[index].invalidPrimaryNumber = false;
          }
          break;
        case 'MOBILE_SECONDARY':
          if (data.value) {
            if (condition) {
              this.importInstance[index].invalidSecondaryNumber = false;
            } else {
              this.importInstance[index].invalidSecondaryNumber = true;
            }
          } else {
            this.importInstance[index].invalidSecondaryNumber = false;
          }
          break;
        default:
          break;
      }
    }
  }

  mapData(i: string | number, key: string | number, value: any) {
    this.finalPush[i].find(x => x.key === key).value = value;
  }

  onStep2Prev() {
    this.currentTab = 'upload';
    this.prevTab = 'validate';
  }

  //SENDING POST REQUEST FOR CSV FILE DATA
  submitFileData = () => {
    for (let i = 0; i < this.importInstance.length; i++) {
      if (this.importInstance[i].invalidGender === true) {
        this.toastr.error('invalid gender exist in line ' + (i + 1));
        return;
      }
      if (this.importInstance[i].invalidBloodGrp === true) {
        this.toastr.error('invalid blood group exist in line ' + (i + 1));
        return;
      }
      if (this.importInstance[i].invalidBoardingType === true) {
        this.toastr.error('invalid boarding type exist in line ' + (i + 1));
        return;
      }
      if (this.importInstance[i].invalidNationality === true) {
        this.toastr.error('invalid nationality exist in line ' + (i + 1));
        return;
      } if (this.importInstance[i].invalidAdmCategory === true) {
        this.toastr.error('invalid admission category exist in line ' + (i + 1));
        return;
      } if (this.importInstance[i].invalidCaste === true) {
        this.toastr.error('invalid caste exist in line ' + (i + 1));
        return;
      }
      if (this.importInstance[i].invalidPrimaryNumber == true) {
        this.toastr.error('invalid primary number in line ' + (i + 1));
        return;
      }
      if (this.importInstance[i].invalidSecondaryNumber == true) {
        this.toastr.error('invalid secondary number in line ' + (i + 1));
        return;
      }
      // if (this.importInstance[i].invalidClassOfAdmission == true) {
      //   this.toastr.error('invalid class of admission in line ' + (i + 1));
      //   return;
      // }
    }
    let params = {
      classroomId: this.searchParams.classroomId
    }
    var postData = [];
    for (let i = 0; i < this.finalPush.length; i++) {
      if (this.finalPush[i][19].value === '') {
        var doj = '';
      }
      else {
        var doj = moment(this.finalPush[i][19].value, 'DD-MM-YYYY').format('YYYY-MM-DD');
      }
      let obj = {
        "schoolCd": sessionStorage.getItem('orgCode'),
        "firstName": this.finalPush[i][1].value,
        "lastName": this.finalPush[i][2].value,
        "dateOfBirth": this.finalPush[i][13].value ? moment(this.finalPush[i][13].value, 'DD-MM-YYYY').format('YYYY-MM-DD') : null,
        "rollNbr": this.finalPush[i][9].value,
        "admissionNumber": this.finalPush[i][3].value,
        "aadharNbr": this.finalPush[i][6].value,
        "achievements": null,
        "admissionCategory": this.finalPush[i][12].value,
        "admittedAcademicYear": this.finalPush[i][4].value,
        "bloodGroup": this.finalPush[i][15].value,
        "boardingType": this.finalPush[i][10].value,
        "busRouteId": null,
        "caste": this.finalPush[i][16].value,
        "classOfAdmission": this.finalPush[i][5].value,
        "dateOfJoining": doj,
        "econBackwardInd": 'N',
        "enrollmentId": this.finalPush[i][11].value,
        "extraActivities": null,
        "gender": this.finalPush[i][8].value,
        "identificationMarks": this.finalPush[i][18].value,
        "isActive": 'Y',
        "isNewAdmission": 'N',
        "lateralInd": this.finalPush[i][14].value,
        "mess": null,
        "motherTongue": this.finalPush[i][20].value,
        "namePrefix": this.finalPush[i][0].value,
        "nationality": this.finalPush[i][7].value,
        "physicallyChallengedInd": this.finalPush[i][23].value,
        "placeOfBirth": this.finalPush[i][22].value,
        "religion": this.finalPush[i][21].value,
        "reserveCategoryInd": this.finalPush[i][24].value,
        "residentialStatus": 'N',
        "speakingLanguageI": this.finalPush[i][26].value,
        "speakingLanguageII": this.finalPush[i][27].value,
        "speakingLanguageIII": this.finalPush[i][28].value,
        "studentHouseId": 0,
        "subCaste": this.finalPush[i][17].value,
        "namePrimary": this.finalPush[i][29].value,
        "mobilePrimary": this.finalPush[i][33].value,
        "emailPrimary": this.finalPush[i][34].value,
        "photoPrimary": null,
        "relationshipPrimary": this.finalPush[i][32].value,
        "occupationPrimary": this.finalPush[i][31].value,
        "aadharPrimary": this.finalPush[i][30].value,
        "nameSecondary": this.finalPush[i][35].value,
        "mobileSecondary": this.finalPush[i][39].value,
        "emailSecondary": this.finalPush[i][40].value,
        "photoSecondary": null,
        "occupationSecondary": this.finalPush[i][37].value,
        "aadharSecondary": this.finalPush[i][36].value,
        "relationshipSecondary": this.finalPush[i][38].value,
        "addressLine1": this.finalPush[i][41].value,
        "addressLine2": this.finalPush[i][42].value,
        "city": this.finalPush[i][43].value,
        "district": this.finalPush[i][44].value,
        "state": this.finalPush[i][45].value,
        "country": this.finalPush[i][46].value,
        "postalcode": this.finalPush[i][47].value
      }
      postData.push(obj);
    }
    this.spinner.show();
    this.studentService.importStudentData(params, postData).subscribe((result) => {
      this.importSuccessful = true;
      this.step3 = true;
      this.currentTab = '';
      this.prevTab = '';
      this.spinner.hide();
      swal.fire({
        title: 'Success',
        text: 'All records have been imported successfully',
        icon: 'success',
        showCancelButton: true,
        confirmButtonText: 'Import More Students',
        confirmButtonColor: '#5B50FF',
        cancelButtonColor: '#EE5A5A',
        allowOutsideClick: false
      }).then((result) => {
        if (result.isConfirmed) {
          window.location.reload();
        }
      });
    }, (error) => {
      this.spinner.hide();
      this.step3 = true;
      this.importSuccessful = false;
      this.toastr.error('Student records are not uploaded');
    });
  }

  //ON NEXT BUTTON CLICK OF FIRST WIZARD FORM DISPLAYING ERROR DROPDOWNS
  onStep1Next() {
    if (!this.searchParams.classroomId) {
      this.toastr.error('Please choose classroom first');
      return false;
    }
    if (this.finalPush === null || this.finalPush === undefined || this.finalPush.length === 0) {
      this.toastr.error('Invalid CSV file. Please check and upload again');
      return false;
    }
    else {
      this.currentTab = 'validate';
      this.prevTab = 'upload';
    }
  }

  trackByFn(index, item) {
    return index;
  }

  classroomChanged(item: number) {
    this.searchParams.classroomId = item;
  }
}