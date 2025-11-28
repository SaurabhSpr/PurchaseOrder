import { Injectable } from '@angular/core';
import { Subject } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class DialogService {

  constructor() { }

  private dialogSubject = new Subject<boolean>();

  dialogState$ = this.dialogSubject.asObservable();

  openDialog() {
    console.log("22222222222222222222222222");
    this.dialogSubject.next(true);
  }
}
