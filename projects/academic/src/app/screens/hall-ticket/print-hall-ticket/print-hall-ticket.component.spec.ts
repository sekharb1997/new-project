import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { PrintHallTicketComponent } from './print-hall-ticket.component';

describe('PrintHallTicketComponent', () => {
  let component: PrintHallTicketComponent;
  let fixture: ComponentFixture<PrintHallTicketComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ PrintHallTicketComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(PrintHallTicketComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
