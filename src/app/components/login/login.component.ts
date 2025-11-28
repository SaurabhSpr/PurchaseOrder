import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService } from '../../services/auth.service';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MessageService } from 'primeng/api';
import { ToastModule } from 'primeng/toast';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule,FormsModule,ToastModule],
  templateUrl: './login.component.html',
  styleUrl: './login.component.css',
  providers: [ MessageService]
})
export class LoginComponent {
  username = '';
  password = '';
  error = '';

  constructor(private auth: AuthService, private router: Router,private messageService: MessageService) {}

  //   login() {
  //   if (this.auth.login(this.username, this.password)) {
  //     sessionStorage.setItem('loggedIn', 'true');
  //     this.router.navigate(['/get-customer']); // redirect after login
  //   } else {
  //     this.error = "Invalid username or password";
  //   }
  // }
  login() {
  if (this.auth.login(this.username, this.password)) {
    this.router.navigate(['/main-page']);
    
  } else {
    this.error = "Invalid username or password";
  }
}

}
