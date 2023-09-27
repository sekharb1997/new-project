import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { MilestoneSetupComponent } from './milestone-setup.component';

describe('MilestoneSetupComponent', () => {
  let component: MilestoneSetupComponent;
  let fixture: ComponentFixture<MilestoneSetupComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ MilestoneSetupComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(MilestoneSetupComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
