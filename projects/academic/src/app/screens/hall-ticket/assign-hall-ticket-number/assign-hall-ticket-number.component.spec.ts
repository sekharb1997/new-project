import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { AssignHallTicketNumberComponent } from './assign-hall-ticket-number.component';

describe('AssignHallTicketNumberComponent', () => {
  let component: AssignHallTicketNumberComponent;
  let fixture: ComponentFixture<AssignHallTicketNumberComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ AssignHallTicketNumberComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(AssignHallTicketNumberComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
