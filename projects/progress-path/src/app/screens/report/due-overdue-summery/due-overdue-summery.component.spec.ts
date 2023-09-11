import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { DueOverdueSummeryComponent } from './due-overdue-summery.component';

describe('DueOverdueSummeryComponent', () => {
  let component: DueOverdueSummeryComponent;
  let fixture: ComponentFixture<DueOverdueSummeryComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ DueOverdueSummeryComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(DueOverdueSummeryComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
