import { TestBed } from '@angular/core/testing';

import { ElectronDb } from './electron-db';

describe('ElectronDb', () => {
  let service: ElectronDb;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(ElectronDb);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
