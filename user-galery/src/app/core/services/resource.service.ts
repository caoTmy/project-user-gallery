import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Album, Photo } from '../models/userResources.model';

@Injectable({ providedIn: 'root' })
export class ResourceService {
  private readonly apiUrl = 'https://jsonplaceholder.typicode.com';

  constructor(private http: HttpClient) {}

  getAlbumsByUser(userId: number): Observable<Album[]> {
    return this.http.get<Album[]>(`${this.apiUrl}/users/${userId}/albums`);
  }

  getAlbumById(albumId: number): Observable<Album> {
    return this.http.get<Album>(`${this.apiUrl}/albums/${albumId}`);
  }

  getPhotosByAlbum(albumId: number): Observable<Photo[]> {
    return this.http.get<Photo[]>(`${this.apiUrl}/albums/${albumId}/photos`);
  }

  getAllAlbums(): Observable<Album[]> {
    return this.http.get<Album[]>(`${this.apiUrl}/albums`);
  }

  createAlbum(album: Omit<Album, 'id'>): Observable<Album> {
    return this.http.post<Album>(`${this.apiUrl}/albums`, album);
  }
}
