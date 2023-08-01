import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { TripwiseStudentReportComponent } from './tripwise-student.component';

describe('TripwiseStudentReportComponent', () => {
  let component: TripwiseStudentReportComponent;
  let fixture: ComponentFixture<TripwiseStudentReportComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ TripwiseStudentReportComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(TripwiseStudentReportComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
