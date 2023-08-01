import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { FeeheadwisecollectionComponent } from './feeheadwisecollection.component';

describe('FeeheadwisecollectionComponent', () => {
  let component: FeeheadwisecollectionComponent;
  let fixture: ComponentFixture<FeeheadwisecollectionComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ FeeheadwisecollectionComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(FeeheadwisecollectionComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
