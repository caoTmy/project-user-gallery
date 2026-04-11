import { Component, OnInit, signal } from '@angular/core';
import { Observable } from 'rxjs';
import { UserService } from '../../../core/services/user.service';
import { ResourceService } from '../../../core/services/resource.service';
import { User } from '../../../core/models/user.model';
import { Album } from '../../../core/models/userResources.model';

@Component({
  selector: 'app-user-list',
  templateUrl: './user-list.component.html',
  standalone: false,
})
export class UserListComponent implements OnInit {
  users$!: Observable<User[]>;
  albums = signal<Album[]>([]);
  selectedUser = signal<User | null>(null);
  dialogVisible = signal(false);
  dialogLoading = signal(false);

  constructor(
    private userService: UserService,
    private resourceService: ResourceService
  ) {}

  ngOnInit(): void {
    this.users$ = this.userService.getUsers();
  }

  openAlbums(user: User): void {
    this.selectedUser.set(user);
    this.albums.set([]);
    this.dialogLoading.set(true);
    this.dialogVisible.set(true);

    setTimeout(() => {
      this.dialogLoading.set(false);
    }, 350);

    this.resourceService.getAlbumsByUser(user.id).subscribe(albums => {
      this.albums.set(albums);
    });
  }
}
