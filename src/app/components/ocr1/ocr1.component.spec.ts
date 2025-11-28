import { ComponentFixture, TestBed } from '@angular/core/testing';

import { Ocr1Component } from './ocr1.component';

describe('Ocr1Component', () => {
  let component: Ocr1Component;
  let fixture: ComponentFixture<Ocr1Component>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Ocr1Component]
    })
    .compileComponents();

    fixture = TestBed.createComponent(Ocr1Component);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
