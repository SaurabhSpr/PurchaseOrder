import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { DialogModule } from 'primeng/dialog';
import { SidebarModule } from 'primeng/sidebar';
import { MegaMenuModule } from 'primeng/megamenu';
import { ConfirmationService, MegaMenuItem, MenuItem, MessageService } from 'primeng/api';
import { ButtonModule } from 'primeng/button';
import { AvatarModule } from 'primeng/avatar';
import { Router } from '@angular/router';
import { ToastModule } from 'primeng/toast';
import { ConfirmPopupModule } from 'primeng/confirmpopup';
import { DataService } from '../../services/data.service';
import { CardModule } from 'primeng/card';
import { DropdownModule } from 'primeng/dropdown';
import { FormsModule } from '@angular/forms';
import { AuthService } from '../../services/auth.service';
import { MenuModule } from 'primeng/menu';
import { BadgeModule } from 'primeng/badge';

@Component({
  selector: 'app-header',
  standalone: true,
  imports: [DialogModule,CommonModule,MenuModule,SidebarModule,ButtonModule,CardModule,DropdownModule,FormsModule, AvatarModule,MegaMenuModule,ToastModule,ConfirmPopupModule ],
  providers: [MessageService, ConfirmationService] ,
  templateUrl: './header.component.html',
  styleUrl: './header.component.css'
})
export class HeaderComponent implements OnInit {
  displayNotification = false;
  items: MegaMenuItem[] = []; // Use MegaMenuItem[]
  avatarMenuItems: MenuItem[] = []; // This is for p-menu (popup), so MenuItem is correct
  unreadCount = 3;
 

  constructor(private router:Router) {
  }

  ngOnInit() {
    this.avatarMenuItems = [
      {
        label: 'Profile',
        icon: 'pi pi-user',
        routerLink: '/profile'
      },
      {
        label: 'Settings',
        icon: 'pi pi-cog',
        routerLink: '/settings'
      },
      {
        separator: true
      },
      {
        label: 'Logout',
        icon: 'pi pi-sign-out',
        command: () => this.logout()
      }
    ];
  }
  logout() {
    // Your logout logic
    localStorage.clear();
    window.location.href = '/login';
  }


navigateToMainPage(path: string) {
    this.router.navigate([path]);
  }

}
