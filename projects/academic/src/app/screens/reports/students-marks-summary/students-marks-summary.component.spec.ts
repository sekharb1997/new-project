import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { StudentsMarksSummaryComponent } from './students-marks-summary.component';

describe('StudentsMarksSummaryComponent', () => {
  let component: StudentsMarksSummaryComponent;
  let fixture: ComponentFixture<StudentsMarksSummaryComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ StudentsMarksSummaryComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(StudentsMarksSummaryComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
