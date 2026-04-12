import { ComponentFixture, TestBed } from '@angular/core/testing';
import { NO_ERRORS_SCHEMA } from '@angular/core';
import { CommonModule } from '@angular/common';
import { of } from 'rxjs';
import { vi } from 'vitest';
import { RouterTestingModule } from '@angular/router/testing';

import { UserListComponent } from './user-list.component';
import { FooterComponent } from '../footer/footer.component';
import { UserService } from '../../../core/services/user.service';
import { ResourceService } from '../../../core/services/resource.service';
import { AlbumStorageService } from '../../../core/services/album-storage.service';
import { User } from '../../../core/models/user.model';

const MOCK_USERS: User[] = [
  {
    id: 1,
    name: 'Alice Müller',
    username: 'alice',
    email: 'alice@example.com',
    phone: '030-123456',
    website: 'alice.dev',
    address: { street: 'Hauptstraße', suite: 'Apt 1', city: 'Berlin', zipcode: '10115' },
    company: { name: 'ACME GmbH', catchPhrase: 'We do it all', bs: 'synergize' },
  },
  {
    id: 2,
    name: 'Bob Schmidt',
    username: 'bob',
    email: 'bob@example.com',
    phone: '040-654321',
    website: 'bob.io',
    address: { street: 'Eichenallee', suite: 'Suite 2', city: 'Hamburg', zipcode: '20095' },
    company: { name: 'WidgetCo AG', catchPhrase: 'Build things fast', bs: 'leverage' },
  },
];

describe('UserListComponent', () => {
  let component: UserListComponent;
  let fixture: ComponentFixture<UserListComponent>;
  let getUsersSpy: ReturnType<typeof vi.fn>;

  beforeEach(async () => {
    getUsersSpy = vi.fn().mockReturnValue(of(MOCK_USERS));

    await TestBed.configureTestingModule({
      declarations: [UserListComponent, FooterComponent],
      imports: [CommonModule, RouterTestingModule],
      providers: [
        { provide: UserService, useValue: { getUsers: getUsersSpy } },
        { provide: ResourceService, useValue: { getAlbumsByUser: vi.fn().mockReturnValue(of([])), createAlbum: vi.fn().mockReturnValue(of({})) } },
        { provide: AlbumStorageService, useValue: { getAlbumsForUser: vi.fn().mockReturnValue([]) } },
      ],
      schemas: [NO_ERRORS_SCHEMA],
    }).compileComponents();

    fixture = TestBed.createComponent(UserListComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create the component', () => {
    expect(component).toBeTruthy();
  });

  it('should call getUsers() on init', () => {
    expect(getUsersSpy).toHaveBeenCalledTimes(1);
  });

  it('should render exactly 2 user cards', () => {
    const cards = fixture.nativeElement.querySelectorAll('li');
    expect(cards.length).toBe(2);
  });

  it('should display the name of the first user', () => {
    const firstCard = fixture.nativeElement.querySelector('li');
    expect(firstCard.textContent).toContain('Alice Müller');
  });

  it('should display the address of the second user', () => {
    const cards = fixture.nativeElement.querySelectorAll('li');
    expect(cards[1].textContent).toContain('Hamburg');
  });
});
