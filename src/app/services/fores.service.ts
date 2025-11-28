import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { catchError, map, Observable, of } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class ForesService {

private baseUrl = 'https://10.10.106.51:8005/sap/opu/odata/sap/Z_I_CUSTOMER_SIMPLE_CDS/Z_I_CUSTOMER_SIMPLE';
  private sapClient = '100';

  constructor(private http: HttpClient) { }

  /**
   * Search customers by keyword (Customer, Name, City, or Country) main
   */
//   getCustomersBySearch(searchText: string): Observable<any> {
//     if (!searchText.trim()) {
//       return of({ d: { results: [] } });
//     }

//     const filter = `$filter=substringof('${searchText}',Customer)%20or%20substringof('${searchText}',Name)%20or%20substringof('${searchText}',City)%20or%20substringof('${searchText}',Country)`;
//     // const url = `${this.baseUrl}?$format=json&sap-client=100&${filter}`;

//     // const headers = new HttpHeaders({
//     //   'Authorization': 'Basic TXNiY29uX2Z1bmM6SmFuQDIwMjMwMQ==',
//     //   'Accept': 'application/json',
//     //   'Cookie': 'SAP_SESSIONID_FDA_100=gnAdkjdAw3TcseNOV8W3OHoZUaWpqBHwso8byJHQkhs%3d; sap-usercontext=sap-client=100'
//     // });

//     const url = `/sap/opu/odata/sap/Z_I_CUSTOMER_SIMPLE_CDS/Z_I_CUSTOMER_SIMPLE?$format=json&sap-client=100&$filter=substringof('${searchText}',Customer)%20or%20substringof('${searchText}',Name)%20or%20substringof('${searchText}',City)%20or%20substringof('${searchText}',Country)`;

// const headers = new HttpHeaders({
//   'Authorization': 'Basic TXNiY29uX2Z1bmM6SmFuQDIwMjMwMQ==',
//   'Accept': 'application/json'
// });

// return this.http.get(url, { headers });
//   }

  // 2nd use case

  getCustomersBySearch(searchText: string): Observable<any> {
  if (!searchText.trim()) {
    return of({ d: { results: [] } });
  }

  // Split the search text into words
  const terms = searchText.trim().split(/\s+/);

  // Build OData filters for each word
  const filters = terms.map(term => {
    const t = term.replace(/'/g, "''"); // escape single quotes
    return `(substringof('${t}',Customer) or substringof('${t}',Name) or substringof('${t}',City) or substringof('${t}',Country))`;
  });

  // Join with AND so all words must match somewhere
  const filterString = filters.join(' and ');

  const url = `/sap/opu/odata/sap/Z_I_CUSTOMER_SIMPLE_CDS/Z_I_CUSTOMER_SIMPLE?$format=json&sap-client=100&$filter=${filterString}`;

  const headers = new HttpHeaders({
    'Authorization': 'Basic TXNiY29uX2Z1bmM6SmFuQDIwMjMwMQ==',
    'Accept': 'application/json'
  });

  console.log('Final URL:', url); // For debugging

  return this.http.get(url, { headers });
}

// getCustomersByNaturalFilter(filterString: string): Observable<any> {
//   if (!filterString.trim()) {
//     return of({ d: { results: [] } });
//   }

//   const url = `/sap/opu/odata/sap/Z_I_CUSTOMER_SIMPLE_CDS/Z_I_CUSTOMER_SIMPLE?$format=json&sap-client=100&$filter=${encodeURIComponent(filterString)}`;

//   const headers = new HttpHeaders({
//     'Authorization': 'Basic TXNiY29uX2Z1bmM6SmFuQDIwMjMwMQ==',
//     'Accept': 'application/json'
//   });

//   console.log('Final URL:', url);
//   return this.http.get(url, { headers });
// }

getCustomersByNaturalFilter(filterString: string): Observable<any> {
  if (!filterString || !filterString.trim()) {
    return of({ d: { results: [] } });
  }

  const url = `/sap/opu/odata/sap/Z_I_CUSTOMER_SIMPLE_CDS/Z_I_CUSTOMER_SIMPLE?$format=json&sap-client=100&$filter=${encodeURIComponent(filterString)}`;

  const headers = new HttpHeaders({
    'Authorization': 'Basic TXNiY29uX2Z1bmM6SmFuQDIwMjMwMQ==',
    'Accept': 'application/json'
  });

  console.log('Final URL:', url);
  return this.http.get(url, { headers });
}


}
