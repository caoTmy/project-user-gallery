import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Routes } from '@angular/router';
import { UserListComponent } from './user-list/user-list.component';
import { FooterComponent } from './footer/footer.component';

const routes: Routes = [
  { path: '', component: UserListComponent },
];

@NgModule({
  declarations: [UserListComponent, FooterComponent],
  imports: [
    CommonModule,
    RouterModule.forChild(routes),
  ],
})
export class UsersModule {}
