import { TestBed } from '@angular/core/testing';

import { ForesService } from './fores.service';

describe('ForesService', () => {
  let service: ForesService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(ForesService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
