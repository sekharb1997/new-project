import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { EmpSummeryComponent } from './emp-summery.component';

describe('EmpSummeryComponent', () => {
  let component: EmpSummeryComponent;
  let fixture: ComponentFixture<EmpSummeryComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ EmpSummeryComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(EmpSummeryComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
