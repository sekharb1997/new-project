import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { FeeCollectionsByCashierComponent } from './fee-collections-by-cashier.component';

describe('FeeCollectionsByCashierComponent', () => {
  let component: FeeCollectionsByCashierComponent;
  let fixture: ComponentFixture<FeeCollectionsByCashierComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ FeeCollectionsByCashierComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(FeeCollectionsByCashierComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
