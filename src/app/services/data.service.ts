import { HttpClient, HttpHeaders, HttpParams } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { catchError, map, Observable, of, Subject, switchMap, throwError } from 'rxjs';
// import * as pdfjsLib from 'pdfjs-dist';
// import * as pdfjsLib from 'pdfjs-dist/legacy/build/pdf';
// import Tesseract from 'tesseract.js';
import * as pdfjsLib from 'pdfjs-dist';
import Tesseract from 'tesseract.js';
import Fuse from 'fuse.js';
import { Capacitor } from '@capacitor/core';




// (pdfjsLib as any).GlobalWorkerOptions.workerSrc = '/assets/pdfjs/pdf.worker.min.js';
// 👇 explicitly point to your copied worker
// (pdfjsLib as any).GlobalWorkerOptions.workerSrc = 'assets/pdfjs/pdf.worker.min.js';


export interface PurchaseOrder {
  header: any;
  vendor: any;
  billTo: any;
  shipTo: any;
  items: any[];
  totals: any;
  footer: any;
  terms: string;
}
export interface Holiday {
  id?: number;
  name: string;
  date: number[]; // [yyyy, mm, dd]
}

@Injectable({
  providedIn: 'root'
})
export class DataService {

  private customerUrl='http://localhost:9095/api'
  private apiUrl = 'http://localhost:9091/api';
  private custUrl = '/sap/opu/odata/sap/ZCDS_ODATA_KNA1_CDS/ZCDS_ODATA_KNA1';
  private proxyUrl = '/sap/opu/odata/sap/ZPO_REL_TEST_ODATA_SRV';
  private poUrl = 'https://192.168.10.33:44300/sap/opu/odata/sap/ZPO_REL_TEST_ODATA_SRV';
  // private apiUrl = 'https://empmanagement-v1.onrender.com/api';

  constructor(private http: HttpClient) {
    (pdfjsLib as any).GlobalWorkerOptions.workerSrc = '/assets/pdfjs/pdf.worker.min.js';
    // ✅ Use CDN worker instead of importing local file
    (pdfjsLib as any).GlobalWorkerOptions.workerSrc =
      `https://cdnjs.cloudflare.com/ajax/libs/pdf.js/${pdfjsLib.version}/pdf.worker.min.js`;
  }
  private baseUrl = 'http://localhost:9091';


  // get all PO
  // getAllPOs(): Observable<any> {
  //   // ✅ Detect platform (mobile or web)
  //   const url = Capacitor.isNativePlatform()
  //     ? `${this.poUrl}/zpo_relSet?$format=json&sap-client=110`
  //     : `${this.proxyUrl}/zpo_relSet?$format=json&sap-client=110`;

  //   const headers = new HttpHeaders({
  //     'Authorization': 'Basic TXNiY29uX2NvOkJpb3JhZEAyMDI1MjAyNQ==',
  //     'Accept': 'application/json'
  //   });

  //   console.log('Fetching PO data from:>>>', url);
  //   return this.http.get(url, { headers });
  // }
//   getAllPOs(): Observable<any> {
//   console.log("Fetching all Purchase Orders...");

//   // ✅ Detect environment (web or mobile)
//   const baseUrl = Capacitor.isNativePlatform()
//     ? 'https://192.168.10.33:44300/sap/opu/odata/sap/ZPO_REL_TEST_ODATA_SRV' // For mobile (Android/iOS)
//     : '/sap/opu/odata/sap/ZPO_REL_TEST_ODATA_SRV'; // For web via Angular proxy

//   // ✅ Final OData endpoint
//   const url = `${baseUrl}/zpo_relSet?$format=json&sap-client=110$top=25&$skip=0`;
//   console.log("PO API URL:", url);

//   // ✅ Auth headers
//   const headers = new HttpHeaders({
//     'Authorization': 'Basic TXNiY29uX2NvOkJpb3JhZEAyMDI1MjAyNQ==',
//     'Accept': 'application/json'
//   });

//   // ✅ API call
//   return this.http.get(url, { headers }).pipe(
//     catchError((error) => {
//       console.error("Error fetching PO data:", error);
//       return throwError(() => error);
//     })
//   );
// }
// data.service.ts
getAllPOs(top: number, skip: number): Observable<any> {
  console.log(`Fetching POs (top=${top}, skip=${skip})...`);

  // Detect environment (web or mobile)
  const baseUrl = Capacitor.isNativePlatform()
    ? 'https://192.168.10.33:44300/sap/opu/odata/sap/ZPO_REL_TEST_ODATA_SRV'
    : '/sap/opu/odata/sap/ZPO_REL_TEST_ODATA_SRV';

  // ✅ Construct paginated URL
  const url = `${baseUrl}/zpo_relSet?$format=json&sap-client=110&$top=${top}&$skip=${skip}`;
  console.log("PO API URL:", url);

  const headers = new HttpHeaders({
    'Authorization': 'Basic TXNiY29uX2NvOkJpb3JhZEAyMDI1MjAyNQ==',
    'Accept': 'application/json'
  });

  return this.http.get(url, { headers }).pipe(
    catchError((error) => {
      console.error("Error fetching PO data:", error);
      return throwError(() => error);
    })
  );
}


// get Csrf toekn and cockies
// getCsrfToken(poNumber: string): Observable<{ token: string; cookie: string }> {
//   console.log("Fetching CSRF token for:", poNumber);

//   const baseUrl = Capacitor.isNativePlatform()
//     ? 'https://192.168.10.33:44300/sap/opu/odata/sap/ZPO_REL_TEST_ODATA_SRV'
//     : '/sap/opu/odata/sap/ZPO_REL_TEST_ODATA_SRV';  // via proxy

//   const url = `${baseUrl}/zpo_relSet?$format=json&$filter=Purchase_Order eq '${poNumber}'&sap-client=110`;

//   const headers = new HttpHeaders({
//     'Authorization': 'Basic TXNiY29uX2NvOkJpb3JhZEAyMDI1MjAyNQ==',
//     'X-CSRF-Token': 'Fetch',
//     'Accept': 'application/json'
//   });

//   return this.http.get(url, { headers, observe: 'response' }).pipe(
//     map((response) => {
//       const token = response.headers.get('x-csrf-token') || '';
//       const cookie = response.headers.get('set-cookie') || '';
//       console.log('✅ CSRF Token:', token);
//       console.log('✅ Cookie:', cookie);
//       return { token, cookie };
//     }),
//     catchError((error) => {
//       console.error('Error fetching CSRF token:', error);
//       return throwError(() => error);
//     })
//   );
// }
getCsrfToken(poNumber: string): Observable<{ token: string, cookie: string }> {
  console.log("Fetching CSRF token for:", poNumber);

  const baseUrl = Capacitor.isNativePlatform()
    ? 'https://192.168.10.33:44300/sap/opu/odata/sap/ZPO_REL_TEST_ODATA_SRV'
    : '/sap/opu/odata/sap/ZPO_REL_TEST_ODATA_SRV';

  const url = `${baseUrl}/zpo_relSet?$format=json&$filter=Purchase_Order eq '${poNumber}'&sap-client=110`;

  const headers = new HttpHeaders({
    'Authorization': 'Basic TXNiY29uX2NvOkJpb3JhZEAyMDI1MjAyNQ==',
    'Accept': 'application/json',
    'x-csrf-token': 'Fetch'
  });

  return this.http.get(url, { headers, observe: 'response', withCredentials: true }).pipe(
    map((response) => {
      const token = response.headers.get('x-csrf-token') || '';
      const cookie = document.cookie || ''; // or from Set-Cookie header
      console.log('✅ CSRF Token:', token);
      console.log('✅ Cookie:', cookie);
      return { token, cookie };
    }),
    catchError((error) => {
      console.error('❌ Error fetching CSRF token:', error);
      return throwError(() => error);
    })
  );
}
approvePurchaseOrder(poNumber: string): Observable<any> {
  console.log("serviiiceee approve Pooo>>>>",poNumber);
  const baseUrl = '/sap/opu/odata/sap/ZPO_REL_TEST_ODATA_SRV';
  const url = `${baseUrl}/zpo_relSet('${poNumber}')`;

  const headers = new HttpHeaders({
    'Authorization': 'Basic TXNiY29uX2NvOkJpb3JhZEAyMDI1MjAyNQ==',
    'X-CSRF-Token': 'Fetch',  // replace with real token logic if needed
    'Content-Type': 'application/json'
  });

  const body = { Rel_status: 'A1' }; // example payload for approval

  return this.http.put(url, body, { headers });
}



updatePoRecord(poNumber: string, data: any, token: string, cookie: string): Observable<any> {
  console.log("upppppppppppppppppp",data);
  const baseUrl = Capacitor.isNativePlatform()
    ? 'https://192.168.10.33:44300/sap/opu/odata/sap/ZPO_REL_TEST_ODATA_SRV'
    : '/sap/opu/odata/sap/ZPO_REL_TEST_ODATA_SRV';

  const url = `${baseUrl}/zpo_relSet('${poNumber}')`;

  const headers = new HttpHeaders({
    'X-CSRF-Token': token,
    'Cookie': cookie,
    'Authorization': 'Basic TXNiY29uX2NvOkJpb3JhZEAyMDI1MjAyNQ==',
    'Content-Type': 'application/json',
    'Accept': 'application/json'
  });

  return this.http.put(url, data, { headers });
}


// end get Csrf toekn and cockies

  getPOByNumber(poNumber: string): Observable<any> {
    console.log(`Fetching Purchase Order: ${poNumber}`);

    // ✅ Detect environment (web or mobile)
    const baseUrl = Capacitor.isNativePlatform()
      ? 'https://192.168.10.33:44300/sap/opu/odata/sap/ZPO_REL_TEST_ODATA_SRV' // For mobile (Android/iOS)
      : '/sap/opu/odata/sap/ZPO_REL_TEST_ODATA_SRV'; // For web via Angular proxy

    // ✅ Final OData endpoint with filter
    const url = `${baseUrl}/zpo_relSet?$format=json&$filter=Purchase_Order eq '${poNumber}'&sap-client=110`;

    console.log('PO by Number URL:', url);

    // ✅ Auth headers
    const headers = new HttpHeaders({
      'Authorization': 'Basic TXNiY29uX2NvOkJpb3JhZEAyMDI1MjAyNQ==',
      'Accept': 'application/json'
    });

    // ✅ API call
    return this.http.get(url, { headers }).pipe(
      catchError((error) => {
        console.error(`Error fetching PO ${poNumber}:`, error);
        return throwError(() => error);
      })
    );
  }

  getPoPdf(poNumber: string): Observable<Blob> {
    console.log(`Fetching PDF for PO: ${poNumber}`);

    // ✅ Detect environment (mobile/web)
    const baseUrl = Capacitor.isNativePlatform()
      ? 'https://192.168.10.33:44300/sap/opu/odata/sap/ZPDF_PO_SRV'  // For mobile
      : '/sap/opu/odata/sap/ZPDF_PO_SRV'; // For web (via proxy)

    // ✅ Construct OData URL
    const url = `${baseUrl}/PopdfCollection('${poNumber}')/$value?sap-client=110`;

    console.log("urllll",url);
    // ✅ Auth headers
    const headers = new HttpHeaders({
      'Authorization': 'Basic TXNiY29uX2NvOkJpb3JhZEAyMDI1MjAyNQ==',
      'Accept': 'application/pdf'
    });

    // ✅ Fetch as Blob (binary)
    return this.http.get(url, { headers, responseType: 'blob' }).pipe(
      catchError((error) => {
        console.error(`Error fetching PDF for PO ${poNumber}:`, error);
        return throwError(() => error);
      })
    );
  }

  getPOSearch(poNumber: string): Observable<any> {
  console.log("PO search start", poNumber);
  const query = poNumber.trim();
  let filter = '';

  if (!query) return of({ d: { results: [] } });

  // ✅ If query is numeric → search by Purchase_Order
  if (/^\d+$/.test(query)) {
    filter = `$filter=Purchase_Order eq '${query}' or substringof('${query}',Rel_ind) eq true or substringof('${query}',Rel_status) eq true`;
  } 
  // ✅ Else search text fields
  else {
    filter = `$filter=substringof('${query}',Rel_ind) eq true or substringof('${query}',Rel_status) eq true`;
  }

  // ✅ Detect environment (web or mobile)
  const baseUrl = Capacitor.isNativePlatform()
    ? 'https://192.168.10.33:44300/sap/opu/odata/sap/ZPO_REL_TEST_ODATA_SRV' // Full endpoint for Android/iOS
    : '/sap/opu/odata/sap/ZPO_REL_TEST_ODATA_SRV'; // Proxy endpoint for web

  // ✅ Final OData URL
  const url = `${baseUrl}/zpo_relSet?$format=json&sap-client=110&${filter}`;
  console.log("Final PO API URL:", url);

  // ✅ Headers (with your Basic Auth)
  const headers = new HttpHeaders({
    'Authorization': 'Basic TXNiY29uX2NvOkJpb3JhZEAyMDI1MjAyNQ==',
    'Accept': 'application/json'
  });

  // ✅ API call
  return this.http.get(url, { headers }).pipe(
    catchError((error) => {
      console.error("Error fetching PO data:", error);
      return throwError(() => error);
    })
  );
}

  // end PO

   getCustomerByNumber(customerNumber: string): Observable<any> {
    const headers = new HttpHeaders({
      'Authorization': 'Basic TXNiY29uX2NvOkJpb3JhZEAyMDI1MjAyNQ==',
      'Accept': 'application/json'
    });

    const url = `${this.custUrl}?$format=json&$filter=CustomerNumber eq '${customerNumber}'&sap-client=110`;

    return this.http.get(url, { headers });
  }
getGlobalSearch(customerNumber: string): Observable<any> {
    console.log("data service start", customerNumber);
    const query = customerNumber.trim();
    let filter = '';

    if (!query) return of({ d: { results: [] } });

    if (/^\d+$/.test(query)) {
      filter = `$filter=CustomerNumber eq '${query}' or substringof('${query}',CustomerName) eq true or substringof('${query}',City) eq true`;
    } else {
      filter = `$filter=substringof('${query}',CustomerName) eq true or substringof('${query}',City) eq true`;
    }

    // ✅ Detect environment (web or mobile)
    const baseUrl = Capacitor.isNativePlatform()
      ? 'https://192.168.10.33:44300/sap/opu/odata/sap/ZCDS_ODATA_KNA1_CDS' // Full SAP endpoint for Android/iOS
      : '/sap/opu/odata/sap/ZCDS_ODATA_KNA1_CDS'; // Proxy endpoint for web

    const url = `${baseUrl}/ZCDS_ODATA_KNA1?$format=json&sap-client=110&${filter}`;

    const headers = new HttpHeaders({
      'Authorization': 'Basic TXNiY29uX2NvOkJpb3JhZEAyMDI1MjAyNQ==',
      'Accept': 'application/json'
    });

    console.log("Final API URL:", url);
    return this.http.get(url, { headers });
  }


// getGlobalSearch(customerNumber: string): Observable<any> {
//   console.log("data serviceeeeeee",customerNumber);
//   const query = customerNumber.trim();
//   let filter = '';
//   console.log("data serviceeeeeee 111 queryyy",query);
//   if (!query) {
//     return of({ d: { results: [] } }); // return empty observable if input is empty
//   }
//  console.log("data serviceeeeeee 2222222222222");
//   // Build filter dynamically
//   if (/^\d+$/.test(query)) {
//     filter = `$filter=CustomerNumber eq '${query}' or substringof('${query}',CustomerName) eq true or substringof('${query}',City) eq true`;
//   } else {
//     filter = `$filter=substringof('${query}',CustomerName) eq true or substringof('${query}',City) eq true`;
//   }

//   const url = `/sap/opu/odata/sap/ZCDS_ODATA_KNA1_CDS/ZCDS_ODATA_KNA1?$format=json&sap-client=110&${filter}`;

//   const headers = new HttpHeaders({
//     'Authorization': 'Basic TXNiY29uX2NvOkJpb3JhZEAyMDI1MjAyNQ==',
//     'Accept': 'application/json'
//   });
//  console.log("data serviceeeeeee 333333 urllll",url);
//   return this.http.get(url, { headers });
// }



  // data.service.ts
search(dataset: any[], query: string, keys: string[]): any[] {
  return dataset.filter(item =>
    keys.some(key => 
      String(item[key])?.toLowerCase().includes(query.toLowerCase())
    )
  );
}

// endddddd

parsePurchaseOrderText(text: string): PurchaseOrder {
  

  // --- HEADER ---
  const header= {
    purchaseOrderNo: (text.match(/Purchase Order No\.*\s*(\d+)/i)?.[1] ?? "").trim(),
    purchaseOrderType: (text.match(/Purchase Order Type\s*:\s*([A-Z ]+)/i)?.[1] ?? "").trim(),
    purchaseOrderDate: (text.match(/Purchase Order Date\s*:\s*([\d.]+)/i)?.[1] ?? "").trim(),
    purchasingGroup: (text.match(/Purchasing Group\s+([^\n]+)/i)?.[1] ?? "").trim()
  };

  // --- VENDOR ---
  const vendor = {
    id: (text.match(/(\d{6})\s*-\s*MITSUBISHI/i)?.[1] ?? "").trim(),
    name: (text.match(/\d{6}\s*-\s*([A-Z\s]+MATERIALS GMBH)/i)?.[1] ?? "").trim(),
    address: (text.match(/Max-Planck-Str\. 11[^\n]+/i)?.[0] ?? "").trim(),
    contact: (text.match(/Contact Person\s*:\s*([^\n]+)/i)?.[1] ?? "").trim(),
    contactNo: (text.match(/Contact No\.?:\s*([\d]+)/i)?.[1] ?? "").trim(),
    email: (text.match(/Email.*?:\s*([^\s]+)/i)?.[1] ?? "").trim()
  };

  // --- BILL TO / SHIP TO ---
  const billToBlock = text.match(/Bill To[\s\S]*?Ship To/i)?.[0] ?? "";
  const billTo= {
    name: "BIORAD MEDISYS PVT. LTD. PUNE",
    address: "Survey No.48/3 & 48/7, Sus-Pashan Road\nSus Village, Taluka-Mulshi, Pune - 411021\nMaharashtra , India",
    phoneNo: (text.match(/Phone No\s*:\s*([\d-]+)/i)?.[1] ?? "").trim(),
    email: (text.match(/Email\s*:\s*([^\s]+)/i)?.[1] ?? "").trim()
  };

  const shipTo= { ...billTo };

  // --- ITEMS ---
  const itemRegex = /(\d+)\s*\|?([A-Z0-9]+)\|?([A-Z0-9\s\-\*\(\)\.:]+)\s+(\d{2}\.?\d{2}\.?\d{4})\s*\|\s*([A-Z]+)\s*\|\s*(\d+)\s+([\d,.]+)\s+([\d.]+)\s*\|\s*([\d.]+)\s*([\d.,]+)/gi;

  const items= [];
  let match;
  while ((match = itemRegex.exec(text)) !== null) {
    items.push({
      srNo: match[1],
      materialNo: match[2],
      descriptionofMaterial: match[3].trim(),
      hsnCode: "", // not available in this PO
      etaDate: match[4],
      uom: match[5],
      ordQty: parseInt(match[6]),
      ratePerUnit: parseFloat(match[7]),
      tolerance: parseFloat(match[8]),
      disc: parseFloat(match[9]),
      discAmt: 0,
      amount: parseFloat(match[10].replace(/,/g, ""))
    });
  }

  // --- TOTALS ---
  const totals = {
    totalQty: parseFloat(text.match(/Total Qty\s*:\s*([\d.,]+)/i)?.[1] ?? "0"),
    total: parseFloat(text.match(/Total \(EUR\)\s*:\s*([\d.,]+)/i)?.[1] ?? "0"),
    p_and_f: parseFloat(text.match(/P&F\s*([\d.,]+)/i)?.[1] ?? "0"),
    freightAmt: parseFloat(text.match(/Freight Amt\.*\s*([\d.,]+)/i)?.[1] ?? "0"),
    miscAmt: parseFloat(text.match(/Misc Amt\.*\s*([\d.,]+)/i)?.[1] ?? "0"),
    grandTotal: parseFloat(text.match(/Grand Total.*?([\d.,]+)/i)?.[1] ?? "0"),
    amountInWords: (text.match(/Amount in words.*?:\s*([^\n]+)/i)?.[1] ?? "").trim()
  };

  // --- FOOTER ---
  const footer= {
    preparedBy: (text.match(/Prepared By\s*([^\n]+)/i)?.[1] ?? "").trim(),
    verifiedBy: (text.match(/Verified By\s*([^\n]+)/i)?.[1] ?? "").trim(),
    authorizedSignatory: (text.match(/Authorized Signatory/i)?.[0] ?? "").trim()
  };

  // --- TERMS ---
  const termsStart = text.indexOf("Terms and Condition");
  const terms = termsStart > -1 ? text.substring(termsStart).trim() : "";

  return { header, vendor, billTo, shipTo, items, totals, footer, terms };
}

// parsePurchaseOrderText(rawText: string): PurchaseOrder {
//   // Normalize text
//   const text = rawText.replace(/\r\n|\n|\r/g, "\n").replace(/\s+$/, "");

//   // ----------------- HEADER -----------------
//   const headerRegex = /Purchase Order No\.\s*©?\s*(\d+)[\s\S]*?Purchase Order Type\s*:\s*(.*?)\n[\s\S]*?Purchase Order Date\s*:\s*([\d.]+)/i;
//   const headerMatch = text.match(headerRegex);

//   const header = {
//     purchaseOrderNo: headerMatch ? headerMatch[1].trim() : "",
//     purchaseOrderType: headerMatch ? headerMatch[2].trim() : "",
//     purchaseOrderDate: headerMatch ? headerMatch[3].trim() : "",
//     purchasingGroup: (text.match(/Purchasing Group.*?([A-Za-z\s]+)/i)?.[1] || "").trim()
//   };

//   // ----------------- VENDOR -----------------
//   const vendorRegex = /To,\s*Material Type.*?\n([\s\S]*?)Bill To/i;
//   const vendorBlock = text.match(vendorRegex)?.[1] || "";

//   const vendor = {
//     id: (vendorBlock.match(/(\d{6})/)?.[1] || "").trim(),
//     name: (vendorBlock.match(/-\s*(.*?)\s*\|/)?.[1] || "").trim(),
//     address: (vendorBlock.match(/Ref No\.\s*([\s\S]*?)Version/i)?.[1] || "").replace(/\n+/g, " ").trim(),
//     contact: (vendorBlock.match(/Contact Person\s*:\s*(.*?)\s/i)?.[1] || "").trim(),
//     contactNo: (vendorBlock.match(/Contact No\.:([0-9]+)/)?.[1] || "").trim(),
//     email: (vendorBlock.match(/Email.*?:\s*([\w\.-]+@[\w\.-]+)/)?.[1] || "").trim()
//   };

//   // ----------------- BILL TO -----------------
//   const billToRegex = /Bill To,?\s*([\s\S]*?)Ship To,/i;
//   const billToBlock = text.match(billToRegex)?.[1] || "";

//   const billTo = {
//     name: "BIORAD MEDISYS PVT. LTD. PUNE",
//     address: billToBlock.replace(/Phone No.*|Email.*|Bill To,/gi, "").replace(/\n+/g, " ").trim(),
//     phoneNo: (billToBlock.match(/Phone No.*?:\s*([0-9-]+)/)?.[1] || "").trim(),
//     email: (billToBlock.match(/Email.*?:\s*([\w\.-]+@[\w\.-]+)/)?.[1] || "").trim()
//   };

//   // ----------------- SHIP TO -----------------
//   const shipToRegex = /Ship To,?\s*([\s\S]*?)Sr\./i;
//   const shipToBlock = text.match(shipToRegex)?.[1] || "";

//   const shipTo = {
//     name: "BIORAD MEDISYS PVT. LTD. PUNE",
//     address: shipToBlock.replace(/Phone No.*|Email.*|Ship To,/gi, "").replace(/\n+/g, " ").trim(),
//     phoneNo: (shipToBlock.match(/Phone No.*?:\s*([0-9-]+)/)?.[1] || "").trim(),
//     email: (shipToBlock.match(/Email.*?:\s*([\w\.-]+@[\w\.-]+)/)?.[1] || "").trim()
//   };

//   // ----------------- ITEMS -----------------
//   const itemsRegex = /Sr\..*?\n([\s\S]*?)Total Qty/i;
//   const itemsBlock = text.match(itemsRegex)?.[1] || "";

//   const itemLines = itemsBlock.split(/\n/).filter(l => /^\d+\s*\|/.test(l));
//   const items = itemLines.map(line => {
//     const parts = line.split("|").map(p => p.trim());
//     return {
//       srNo: parts[0],
//       materialNo: parts[1],
//       descriptionofMaterial: parts[2],
//       hsnCode: "",
//       etaDate: parts[3],
//       uom: parts[4],
//       ordQty: Number(parts[5]) || 0,
//       ratePerUnit: Number(parts[6]?.replace(",", "")) || 0,
//       tolerance: Number(parts[7]) || 0,
//       disc: Number(parts[8]) || 0,
//       discAmt: Number(parts[9]) || 0,
//       amount: Number(parts[10]?.replace(/,/g, "")) || 0
//     };
//   });

//   // ----------------- TOTALS -----------------
//   const totalsRegex = /Total Qty\s*:\s*([\d.,]+).*?Total.*?:\s*([\d.,]+)[\s\S]*?Amount in words.*?:\s*(.*?)P&F/i;
//   const totalsMatch = text.match(totalsRegex);

//   const totals = {
//     totalQty: totalsMatch ? Number(totalsMatch[1].replace(",", "")) : 0,
//     total: totalsMatch ? Number(totalsMatch[2].replace(/,/g, "")) : 0,
//     p_and_f: Number(text.match(/P&F\s*([\d.,]+)/)?.[1] || 0),
//     freightAmt: Number(text.match(/Freight Amt\.*\s*([\d.,]+)/)?.[1] || 0),
//     miscAmt: Number(text.match(/Misc Amt\.*\s*([\d.,]+)/)?.[1] || 0),
//     grandTotal: Number(text.match(/Grand Total.*?\s*([\d.,]+)/)?.[1].replace(/,/g, "") || 0),
//     amountInWords: totalsMatch ? totalsMatch[3].trim() : ""
//   };

//   // ----------------- FOOTER -----------------
//   const footerRegex = /Prepared By([\s\S]*?)Terms and Condition/i;
//   const footerBlock = text.match(footerRegex)?.[1] || "";

//   const footer = {
//     preparedBy: (footerBlock.match(/Prepared By\s*(.*?)\n/i)?.[1] || "").trim(),
//     verifiedBy: (footerBlock.match(/Verified By\s*(.*?)\n/i)?.[1] || "").trim(),
//     authorizedSignatory: (footerBlock.match(/Authorized Signatory/i)?.[0] || "").trim()
//   };

//   // ----------------- TERMS -----------------
//   const termsRegex = /Terms and Condition[\s\S]*/i;
//   const terms = text.match(termsRegex)?.[0] || "";

//   // ----------------- RETURN -----------------
//   return { header, vendor, billTo, shipTo, items, totals, footer, terms };
// }

  // end
async extractTextFromPdf(file: File): Promise<string[]> {
  console.log("111111111111111111111111111111111111111111rrrrrrrrrr");
    const pdfData = await file.arrayBuffer();
    const pdf = await pdfjsLib.getDocument({ data: pdfData }).promise;

    const results: string[] = [];

    for (let i = 1; i <= pdf.numPages; i++) {
      const page = await pdf.getPage(i);
      const viewport = page.getViewport({ scale: 2 });

      const canvas = document.createElement('canvas');
      const context = canvas.getContext('2d')!;
      canvas.height = viewport.height;
      canvas.width = viewport.width;

      await page.render({ canvasContext: context, viewport }).promise;

      const dataUrl = canvas.toDataURL('image/png');

      const result = await Tesseract.recognize(dataUrl, 'eng');
      results.push(result.data.text);
      console.log("111111111111111111111111111111111111111111rrrrrrrrrr",result);
    }

    return results;
  }
  // new ocr start
    normalizeText(text: string): string {
    return text
      .replace(/[^\x20-\x7E\n]/g, '')   // remove weird chars
      .replace(/\s{2,}/g, ' ')          // collapse spaces
      .replace(/\|\s*/g, '|')           // clean pipes
      .replace(/Email\s*Id/gi, 'Email')
      .replace(/Phone\s*No\./gi, 'Phone No')
      .replace(/Bill To, ship To,/i, 'Bill To\nShip To')
      .trim();
  }

  parsePurchaseOrder(fullText: string) {
    return {
      header: this.parseHeader(fullText),
      vendor: this.parseVendor(fullText),
      billTo: this.parseBillTo(fullText),
      shipTo: this.parseShipTo(fullText),
      items: this.parseItems(fullText),
      totals: this.parseTotals(fullText),
      footer: this.parseFooter(fullText),
      terms: this.parseTerms(fullText),
    };
  }

  private parseHeader(text: string) {
    return {
      purchasingGroup: this.findAfter(text, 'Purchasing Group'),
      purchaseOrderNo: this.findAfter(text, 'Purchase Order No'),
      purchaseOrderType: this.findAfter(text, 'Purchase Order Type'),
      purchaseOrderDate: this.findAfter(text, 'Purchase Order Date'),
      prDate: this.findAfter(text, 'PR Date')
    };
  }

  private parseVendor(text: string) {
    const vendorBlock = this.sliceBetween(text, 'To,', 'Bill To');
    return {
      id: this.extractNumber(vendorBlock, /^(\d{5,})/),
      name: this.findAfter(vendorBlock, '-'),
      address: vendorBlock.split('Contact Person')[0]?.trim(),
      contact: this.findAfter(vendorBlock, 'Contact Person'),
      contactNo: this.findAfter(vendorBlock, 'Contact No'),
      email: this.findAfter(vendorBlock, 'Email')
    };
  }

  private parseBillTo(text: string) {
    const billBlock = this.sliceBetween(text, 'Bill To', 'Ship To');
    return {
      name: this.findAfter(billBlock, 'Bill To'),
      address: billBlock.replace(/Phone.*|Email.*/gi, '').trim(),
      phoneNo: this.findAfter(billBlock, 'Phone No'),
      email: this.findAfter(billBlock, 'Email')
    };
  }

  private parseShipTo(text: string) {
    const shipBlock = this.sliceBetween(text, 'Ship To', 'Sr.');
    return {
      name: this.findAfter(shipBlock, 'Ship To'),
      address: shipBlock.replace(/Phone.*|Email.*/gi, '').trim(),
      phoneNo: this.findAfter(shipBlock, 'Phone No'),
      email: this.findAfter(shipBlock, 'Email')
    };
  }

  private parseItems(text: string) {
    const section = this.sliceBetween(text, 'Sr.', 'Total Qty');
    const lines = section.split('\n').map(l => l.trim()).filter(l => /^\d+/.test(l));
    const items: any[] = [];

    for (let line of lines) {
      const cols = line.split(/\s{2,}|\|/).map(c => c.trim());
      items.push({
        srNo: cols[0] || '',
        materialNo: cols[1] || '',
        descriptionofMaterial: cols.slice(2, cols.length - 6).join(' '),
        hsnCode: cols[cols.length - 6] || '',
        etaDate: cols[cols.length - 5] || '',
        uom: cols[cols.length - 4] || '',
        ordQty: Number(cols[cols.length - 3]) || 0,
        ratePerUnit: Number(cols[cols.length - 2]) || 0,
        tolerance: 0,
        disc: 0,
        discAmt: 0,
        amount: Number(cols[cols.length - 1]) || 0,
      });
    }

    return items;
  }

  private parseTotals(text: string) {
    return {
      totalQty: this.extractNumber(text, /Total Qty\s*:\s*([\d.,]+)/),
      total: this.extractNumber(text, /Total\s*\(.*?\)\s*:\s*([\d.,]+)/),
      'p&f': this.extractNumber(text, /P&F\s*([\d.,]+)/),
      freightAmt: this.extractNumber(text, /Freight Amt\.*\s*([\d.,]+)/),
      miscAmt: this.extractNumber(text, /Misc Amt\.*\s*([\d.,]+)/),
      grandTotal: this.extractNumber(text, /Grand Total.*?([\d.,]+)/),
      amountInWords: (this.findAfter(text, 'Amount in words') || '').replace(/P&F.*/, '').trim()
    };
  }

  private parseFooter(text: string) {
    return {
      authorizedSignatory: this.findAfter(text, 'Authorized Signatory'),
      verifiedBy: this.findAfter(text, 'Verified By'),
      preparedBy: this.findAfter(text, 'Prepared By')
    };
  }

  private parseTerms(text: string) {
    return this.sliceBetween(text, 'Terms and Condition', 'All disputes').trim();
  }

  // 🔹 Utility helpers
  private findAfter(text: string, keyword: string): string {
    const regex = new RegExp(`${keyword}\\s*[:|-]?\\s*(.*)`, 'i');
    const match = text.match(regex);
    return match ? match[1].split('\n')[0].trim() : '';
  }

  private sliceBetween(text: string, start: string, end: string): string {
    const regex = new RegExp(`${start}[\\s\\S]*?${end}`, 'i');
    const match = text.match(regex);
    return match ? match[0] : '';
  }

  private extractNumber(text: string, regex: RegExp): number {
    const match = text.match(regex);
    if (!match) return 0;
    return parseFloat(match[1].replace(/,/g, ''));
  }
  // new ocr end
  async extractText1(file: File): Promise<string> {
    console.log("service...................");
    // Create a Tesseract worker
    const worker = await Tesseract.createWorker('eng');

    // Run OCR
    const { data: { text } } = await worker.recognize(file);

    // Cleanup
    await worker.terminate();

    return text;
  }
  // pdf scan ocr
  async extractText(file: File): Promise<string[]> {
    const pdfData = await file.arrayBuffer();
    const pdf = await pdfjsLib.getDocument({ data: pdfData }).promise;

    let textArr: string[] = [];

    for (let i = 1; i <= pdf.numPages; i++) {
      const page = await pdf.getPage(i);
      const content = await page.getTextContent();
      const text = content.items.map((item: any) => item.str).join(' ');
      textArr.push(text);
    }

    return textArr; // you can later format to JSON
  }
}
