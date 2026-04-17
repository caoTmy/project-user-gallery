import { TestBed } from '@angular/core/testing';

import { AlbumStorageService } from './album-storage.service';

describe('AlbumStorageService', () => {
  let service: AlbumStorageService;

  beforeEach(() => {
    sessionStorage.clear();

    TestBed.configureTestingModule({
      providers: [AlbumStorageService],
    });

    service = TestBed.inject(AlbumStorageService);
  });

  afterEach(() => {
    sessionStorage.clear();
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should make the album retrievable via getAlbumsForUser after addAlbum', () => {
    const newAlbum = { userId: 6, id: 101, title: 'THIS is new' };

    service.addAlbum(newAlbum);

    expect(service.getAlbumsForUser(6)).toEqual([newAlbum]);
  });
});
