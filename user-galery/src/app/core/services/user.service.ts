import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { User } from '../models/user.model';
import { Album } from '../models/userResources.model';
import { Photo } from '../models/userResources.model';

@Injectable({ providedIn: 'root' })
export class UserService {
  private readonly apiUrl = 'https://jsonplaceholder.typicode.com';

  constructor(private http: HttpClient) {}

  getUsers(): Observable<User[]> {
    return this.http.get<User[]>(`${this.apiUrl}/users`);
  }

  getAlbums(userId: number): Observable<Album[]> {
    return this.http.get<Album[]>(`${this.apiUrl}/users/${userId}/albums`);
  }

  getPhotos(albumId: number): Observable<Photo[]> {
    return this.http.get<Photo[]>(`${this.apiUrl}/albums/${albumId}/photos`);
  }
}
