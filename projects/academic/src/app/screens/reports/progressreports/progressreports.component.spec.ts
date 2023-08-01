import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { ProgressreportsComponent } from './progressreports.component';

describe('ProgressreportsComponent', () => {
  let component: ProgressreportsComponent;
  let fixture: ComponentFixture<ProgressreportsComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ ProgressreportsComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(ProgressreportsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
