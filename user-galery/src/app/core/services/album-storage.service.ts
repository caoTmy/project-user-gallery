import { Injectable } from '@angular/core';
import { Album } from '../models/userResources.model';

@Injectable({ providedIn: 'root' })
export class AlbumStorageService {
  private readonly MAX_ID_KEY = 'album_max_id';
  private readonly USER_ALBUMS_PREFIX = 'user_albums_';

  getMaxId(): number | null {
    const stored = sessionStorage.getItem(this.MAX_ID_KEY);
    return stored !== null ? parseInt(stored, 10) : null;
  }

  setMaxId(id: number): void {
    sessionStorage.setItem(this.MAX_ID_KEY, id.toString());
  }

  getAlbumsForUser(userId: number): Album[] {
    const stored = sessionStorage.getItem(`${this.USER_ALBUMS_PREFIX}${userId}`);
    return stored ? (JSON.parse(stored) as Album[]) : [];
  }

  addAlbum(album: Album): void {
    const existing = this.getAlbumsForUser(album.userId);
    sessionStorage.setItem(
      `${this.USER_ALBUMS_PREFIX}${album.userId}`,
      JSON.stringify([...existing, album])
    );
    this.setMaxId(album.id);
  }
}
