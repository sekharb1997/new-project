import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { FeeCollectionByCasierFilterComponent } from './fee-collection-by-casier-filter.component';

describe('FeeCollectionByCasierFilterComponent', () => {
  let component: FeeCollectionByCasierFilterComponent;
  let fixture: ComponentFixture<FeeCollectionByCasierFilterComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ FeeCollectionByCasierFilterComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(FeeCollectionByCasierFilterComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
