import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Capacitor } from '@capacitor/core';
import { catchError, Observable, throwError } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class InvoiceService {

  constructor(private http: HttpClient) { }

  getAllInvoices(top: number, skip: number): Observable<any> {
  console.log(`Fetching Invoices (top=${top}, skip=${skip})...`);

  const baseUrl = Capacitor.isNativePlatform()
    ? 'https://192.168.10.33:44300/sap/opu/odata/sap/ZFI_INV_PAYMENT_SRV'
    : '/sap/opu/odata/sap/ZFI_INV_PAYMENT_SRV';   // FIXED URL

  const url = `${baseUrl}/ZINVOICESet?$format=json&sap-client=110&$top=${top}&$skip=${skip}`;
  console.log("Invoice API URL:", url);

  const headers = new HttpHeaders({
    'Authorization': 'Basic TXNiY29uX2NvOkJpb3JhZEAyMDI1MjAyNQ==',
    'Accept': 'application/json'
  });

  return this.http.get(url, { headers }).pipe(
    catchError((error) => {
      console.error("Error fetching Invoice data:", error);
      return throwError(() => error);
    })
  );
}

}
