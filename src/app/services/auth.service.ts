import { Injectable, inject } from '@angular/core';

@Injectable({
  providedIn: 'root'
})
export class AuthService {

    // ✅ Hardcoded users
  users = [
    { username: 'admin', password: 'admin123',role:'1' },
    { username: 'admin1', password: '123',role:'2' },
    { username: 'admin2', password: '123',role:'3' },
    { username: 'admin3', password: '123',role:'4' }
  ];

   constructor() {}

  // login(username: string, password: string): boolean {
  //   const matchedUser = this.users.find(
  //     (u) => u.username === username && u.password === password
  //   );

  //   if (matchedUser) {
  //     localStorage.setItem('loggedIn', 'true');
  //     return true;
  //   }

  //   return false;
  // }
  login(username: string, password: string): boolean {
  const matchedUser = this.users.find(
    (u) => u.username === username && u.password === password
  );

  if (matchedUser) {
    localStorage.setItem('loggedIn', 'true');
    localStorage.setItem('role', matchedUser.role);  // ✅ Save user role
    return true;
  }

  return false;
}


  isLoggedIn(): boolean {
    return localStorage.getItem('loggedIn') === 'true';
  }

  // logout() {
  //   localStorage.removeItem('loggedIn');
  // }
  logout() {
  localStorage.removeItem('loggedIn');
  localStorage.removeItem('role');   // ✅ Remove role
}

}
