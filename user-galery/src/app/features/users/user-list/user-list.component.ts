import { Component, OnInit } from '@angular/core';
import { Observable } from 'rxjs';
import { UserService } from '../../../core/services/user.service';
import { ResourceService } from '../../../core/services/resource.service';
import { User } from '../../../core/models/user.model';

@Component({
  selector: 'app-user-list',
  templateUrl: './user-list.component.html',
  standalone: false,
})
export class UserListComponent implements OnInit {
  users$!: Observable<User[]>;

  constructor(private userService: UserService, private resourceService: ResourceService) {}

  ngOnInit(): void {
    this.users$ = this.userService.getUsers();

    // TODO: remove after smoke-test
    this.resourceService.getAlbumsByUser(1).subscribe(albums => console.log('albums', albums));
    this.resourceService.getPhotosByAlbum(1).subscribe(photos => console.log('photos', photos));
  }
}
