import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { DataService } from '../../services/data.service';
import { CommonModule } from '@angular/common';
import { ButtonModule } from 'primeng/button';

@Component({
  selector: 'app-ocr',
  standalone: true,
  imports: [CommonModule,ButtonModule],
  templateUrl: './ocr.component.html',
  styleUrl: './ocr.component.css'
})
export class OcrComponent implements OnInit {
  structuredData: any;


  constructor(private router: Router,private dataService:DataService) {}
  ngOnInit(): void {
    
  }

  

  //   async onFileSelected(event: any) {
//     console.log('PDF selected:');
//   const file = event.target.files[0];
//   if (file) {
//     console.log('Inside method PDF selected:');
//     const textData = await this.dataService.extractText(file);
//     console.log('PDF Text:', textData);

//     // Example JSON conversion
//     const jsonData = { pages: textData };
//     console.log('JSON:', jsonData,JSON.stringify(jsonData));
//   }
// }
async onFileSelected(event: any) {
  const file = event.target.files[0];
  if (file) {
    const textData = await this.dataService.extractText(file);
    console.log('without Structured PO Data:', textData,JSON.stringify(textData));
    const structuredData = this.parsePurchaseOrderText(textData);
    this.structuredData = structuredData;
    console.log('Structured PO Data:', structuredData,JSON.stringify(structuredData));
  }
}
// parsePurchaseOrderText(pages: string[]): any {
//   const page1 = pages[0];
//   const page2 = pages.length > 1 ? pages[1] : '';

//   const extractBetween = (text: string, start: string, end: string) => {
//     const pattern = new RegExp(`${start}(.*?)${end}`, 's');
//     const match = text.match(pattern);
//     return match ? match[1].trim().replace(/\s+/g, ' ') : '';
//   };
//   const cleanValue = (value: string) => value.replace(/^[:\s]+/, '').trim();

//   // ---------- HEADER ----------
//   const purchasingGroupMatch = page1.match(/PURCHASE ORDER\s*:?\s*(.*?)Purchasing Group/i);
//   const header = {
//     purchasingGroup: purchasingGroupMatch ? purchasingGroupMatch[1].trim() : '',
//     purchaseOrderNo: cleanValue(extractBetween(page1, 'Purchase Order No.', 'Purchase Order Type')),
//     purchaseOrderType: cleanValue(extractBetween(page1, 'Purchase Order Type', 'Purchase Order Date')),
//     purchaseOrderDate: cleanValue(extractBetween(page1, 'Purchase Order Date', 'PR Date')),
//     prDate: cleanValue(extractBetween(page1, 'PR Date', 'Contact No.'))
//   };

//   // ---------- VENDOR ----------
//   const vendorSectionMatch = page1.match(/2000001569\s*: PR No\.[\s\S]*?PAN No/i);
//   const vendorSection = vendorSectionMatch ? vendorSectionMatch[0] : '';

//   const vendorNameMatch = vendorSection.match(/300125\s*-\s*(.*?)\s*To,/i);
//   const vendorAddrMatch = vendorSection.match(/Germany\s*(.*?)PAN No/i);

//   const vendor = {
//     prNo: (vendorSection.match(/PR No\.\s*:?\s*(\d+)/i) || [])[1] || '',
//     prDate: (vendorSection.match(/PR Date\s*:?\s*([\d\.]+)/i) || [])[1] || '',
//     version: (vendorSection.match(/Version\s*:?\s*(\S*)/i) || [])[1] || '',
//     versionDate: (vendorSection.match(/Version Date\s*:?\s*(\S*)/i) || [])[1] || '',
//     refNo: (vendorSection.match(/Ref No\.\s*:?\s*(\S*)/i) || [])[1] || '',
//     refDate: (vendorSection.match(/Ref Date\s*:?\s*(\S*)/i) || [])[1] || '',
//     materialType: (vendorSection.match(/Material Type\s*:? (.*?)\s+VREDEN/i) || [])[1] || '',
//     name: vendorNameMatch ? vendorNameMatch[1].trim() : '',
//     address: vendorAddrMatch
//       ? vendorAddrMatch[0]
//           .replace(/To,|PAN No.*/i, '')
//           .trim()
//           .replace(/\s+/g, ' ')
//       : '',
//     contactPerson: cleanValue(extractBetween(page1, 'Contact Person', 'Bill To')),
//     contactNo: (page1.match(/Contact No.\s*:?\s*(\S+)/i) || [])[1] || '',
//     email: (page1.match(/Email Id\s*:? (\S+@\S+)/i) || [])[1] || ''
//   };

//   // ---------- BILL TO ----------
//   const billToBlock = extractBetween(page1, 'Bill To,', 'Ship To');
//   const billToEmail = (billToBlock.match(/Email Id\s*:\s*(\S+@\S+)/i) || [])[1] || '';
//   const billToPhone = (billToBlock.match(/Phone No.\s*:\s*(\S+)/i) || [])[1] || '';
//   const billTo = {
//     name: 'BIORAD MEDISYS PVT. LTD. PUNE',
//     address: billToBlock.replace(/Email Id.*|Phone No.*/g, '').trim(),
//     phoneNo: billToPhone,
//     email: billToEmail
//   };

//   // ---------- SHIP TO ----------
//   const shipToBlock = extractBetween(page1, 'Ship To,', '2000001569');
//   const shipToEmail = (shipToBlock.match(/Email Id\s*:\s*(\S+@\S+)/i) || [])[1] || '';
//   const shipToPhone = (shipToBlock.match(/Phone No.\s*:\s*(\S+)/i) || [])[1] || '';
//   const shipTo = {
//     name: 'BIORAD MEDISYS PVT. LTD. PUNE',
//     address: shipToBlock.replace(/Email Id.*|Phone No.*/g, '').trim(),
//     phoneNo: shipToPhone,
//     email: shipToEmail
//   };

//   // ---------- (items, totals, footer, terms stay same) ----------

//   // ---------- LINE ITEMS ----------
//   const items: any[] = [];
//   const itemLines = page1.split(/\n/).filter(line => /^\d+\s+/.test(line.trim()));

//   itemLines.forEach(line => {
//     const parts = line.trim().split(/\s+/);
//     if (parts.length >= 8) {
//       items.push({
//         srNo: parts[0],
//         materialNo: parts[1],
//         description: parts.slice(2, parts.length - 6).join(' '),
//         hsn: parts[parts.length - 6],
//         eta: parts[parts.length - 5],
//         qty: parseInt(parts[parts.length - 4], 10),
//         rate: parseFloat(parts[parts.length - 3].replace(',', '')),
//         amount: parseFloat(parts[parts.length - 1].replace(',', ''))
//       });
//     }
//   });

//   // ---------- TOTALS ----------
//   const totalQtyMatch = page1.match(/Total Qty\s*:?\s*([\d,\.]+)/i);
//   const totalEURMatch = page1.match(/(\d{1,3}(?:,\d{3})*\.\d{2})\s*Total \(EUR\)/i);
//   const freightMatch = page1.match(/Freight Amt\.\s*([\d,]+\.\d+)/i);
//   const miscMatch = page1.match(/Misc Amt\.\s*([\d,]+\.\d+)/i);
//   const grandTotalMatch = page1.match(/Grand Total \(EUR\)\s*([\d,]+\.\d+)/);
//   const amountInWordsMatch = page1.match(/Amount in words \(EUR\)\s*:\s*(.*?)\s*(P & F|Special Instructions)/);

//   const totals = {
//     totalQty: totalQtyMatch ? parseFloat(totalQtyMatch[1].replace(',', '')) : items.reduce((a, b) => a + b.qty, 0),
//     totalEUR: totalEURMatch ? parseFloat(totalEURMatch[1].replace(/,/g, '')) : 0,
//     freight: freightMatch ? parseFloat(freightMatch[1].replace(',', '')) : 0,
//     misc: miscMatch ? parseFloat(miscMatch[1].replace(',', '')) : 0,
//     grandTotal: grandTotalMatch ? parseFloat(grandTotalMatch[1].replace(',', '')) : 0,
//     amountInWords: amountInWordsMatch ? amountInWordsMatch[1].trim() : ''
//   };

//   const footer = {
//     authorizedSignatory: extractBetween(page1, 'Authorized Signatory', 'Verified By'),
//     verifiedBy: extractBetween(page1, 'Verified By', 'Prepared By'),
//     preparedBy: extractBetween(page1, 'Prepared By', 'Terms and Condition')
//   };

//   const terms = page2.trim();

//   return {
//     header,
//     vendor,
//     billTo,
//     shipTo,
//     items,
//     totals,
//     footer,
//     terms
//   };
// }


// ////////////////////////////////////////////////////////// main changes ///////////////////////////////

parsePurchaseOrderText(pages: string[]): any {
  const page1 = pages[0];
  const page2 = pages.length > 1 ? pages[1] : '';

  // ---------- Helper Functions ----------
  const extractBetween = (text: string, start: string, end: string) => {
    const pattern = new RegExp(`${start}(.*?)${end}`, 's');
    const match = text.match(pattern);
    return match ? match[1].trim().replace(/\s+/g, ' ') : '';
  };

  const cleanValue = (value: string) => value.replace(/^[:\s]+/, '').trim();

  // ---------- HEADER ----------
  const purchasingGroupMatch = page1.match(/PURCHASE ORDER\s*:?\s*(.*?)Purchasing Group/i);
  const header = {
    purchasingGroup: purchasingGroupMatch ? purchasingGroupMatch[1].trim() : '',
    purchaseOrderNo: cleanValue(extractBetween(page1, 'Purchase Order No.', 'Purchase Order Type')),
    purchaseOrderType: cleanValue(extractBetween(page1, 'Purchase Order Type', 'Purchase Order Date')),
    purchaseOrderDate: cleanValue(extractBetween(page1, 'Purchase Order Date', 'PR Date')),
    prDate: cleanValue(extractBetween(page1, 'PR Date', 'Contact No.'))
  };

  // ---------- VENDOR ----------
  const vendorSectionMatch = page1.match(/2000001569\s*: PR No\.[\s\S]*?PAN No/i);
  const vendorSection = vendorSectionMatch ? vendorSectionMatch[0] : '';
  const vendorBlockMatch = page1.match(/Semifinished Product\s*:.*?\n([\s\S]*?)PAN No/i);
  const vendorBlock = vendorBlockMatch ? vendorBlockMatch[1].trim().replace(/\s+/g, ' ') : '';
  const vendorNameMatch = vendorSection.match(/300125\s*-\s*(.*?)\s*To,/i);
  const vendorAddrMatch = vendorSection.match(/Germany\s*(.*?)PAN No/i);

  const vendorEmailMatch = page1.match(/Email Id\s*:\s*(\S+@\S+)/i);

  const vendor = {
    // name: vendorBlock.split(' ')[0] || '',
    // address: vendorBlock,
    name: vendorNameMatch ? vendorNameMatch[1].trim() : '',
    address: vendorAddrMatch
      ? vendorAddrMatch[0]
          .replace(/To,|PAN No.*/i, '')
          .trim()
          .replace(/\s+/g, ' ')
      : '',
    contact: extractBetween(page1, 'Contact Person', 'Bill To'),
    email: vendorEmailMatch ? vendorEmailMatch[1] : '',
    contactNo: extractBetween(page1, 'Contact No.', 'Email Id')
  };


// ---------- BILL TO ----------
  const billToBlock = extractBetween(page1, 'Bill To,', 'Ship To');
  const billToEmail = (billToBlock.match(/Email Id\s*:\s*(\S+@\S+)/i) || [])[1] || '';
  const billToPhone = (billToBlock.match(/Phone No.\s*:\s*(\S+)/i) || [])[1] || '';
  const billTo = {
    name: 'BIORAD MEDISYS PVT. LTD. PUNE',
    address: billToBlock.replace(/Email Id.*|Phone No.*/g, '').trim(),
    phoneNo: billToPhone,
    email: billToEmail
  };

  // ---------- SHIP TO ----------
  const shipToBlock = extractBetween(page1, 'Ship To,', '2000001569');
  const shipToEmail = (shipToBlock.match(/Email Id\s*:\s*(\S+@\S+)/i) || [])[1] || '';
  const shipToPhone = (shipToBlock.match(/Phone No.\s*:\s*(\S+)/i) || [])[1] || '';
  const shipTo = {
    name: 'BIORAD MEDISYS PVT. LTD. PUNE',
    address: shipToBlock.replace(/Email Id.*|Phone No.*/g, '').trim(),
    phoneNo: shipToPhone,
    email: shipToEmail
  };

  // ---------- LINE ITEMS ----------
const items: any[] = [];

// Regex aligned with raw line structure
// SrNo | MaterialNo | Description | HSN | ETA | UOM | OrdQty | RatePer | Tolerance | Disc | DiscAmt | Amount
const itemPattern =
  /(\d+)\s+(\d+)\s+(.+?)\s+(\d{6})\s+(\d{2}\.\d{2}\.\d{4})\s+(\w+)\s+(\d+)\s+([\d,]+\.\d{4})\s+([\d.]+)\s+([\d.]+)\s+([\d.]+)\s+([\d,]+\.\d{2})/g;

let match;
while ((match = itemPattern.exec(page1)) !== null) {
  items.push({
    srNo: match[1],
    materialNo: match[2],
    descriptionofMaterial: cleanValue(match[3]),
    hsnCode: match[4],
    etaDate: match[5],
    uom: match[6],
    ordQty: parseInt(match[7], 10),
    ratePerUnit: parseFloat(match[8].replace(/,/g, '')),
    tolerance: parseFloat(match[9]),
    disc: parseFloat(match[10]),
    discAmt: parseFloat(match[11]),
    amount: parseFloat(match[12].replace(/,/g, '')),
  });
}

// ---------- TOTALS ----------
let totalQty = 0;
let total = 0;

// Match "15000.00 Total (EUR)" then "3.000 Total Qty"
const totalsRegex = page1.match(/([\d,]+\.\d+)\s*Total \(EUR\)\s*:\s*([\d,.]+)/i);
if (totalsRegex) {
  total = parseFloat(totalsRegex[1].replace(/,/g, ''));
  totalQty = parseFloat(totalsRegex[2].replace(/,/g, ''));
} else {
  total = items.reduce((sum, i) => sum + (i.amount || 0), 0);
  totalQty = items.reduce((sum, i) => sum + (i.ordQty || i.qty || 0), 0);
}

// --- Capture "P & F Freight Amt. Misc Amt. 0.00 150.00 0.00"
const chargesRegex = page1.match(/P\s*&\s*F\s*Freight\s*Amt\.\s*Misc\s*Amt\.\s*([\d,]+\.\d+)\s+([\d,]+\.\d+)\s+([\d,]+\.\d+)/i);

let pAndF = 0, freightAmt = 0, miscAmt = 0;
if (chargesRegex) {
  pAndF = parseFloat(chargesRegex[1].replace(/,/g, ''));
  freightAmt = parseFloat(chargesRegex[2].replace(/,/g, ''));
  miscAmt = parseFloat(chargesRegex[3].replace(/,/g, ''));
}

const totals = {
  totalQty: parseFloat(totalQty.toFixed(3)),
  total: parseFloat(total.toFixed(2)),
  "p&f": parseFloat(pAndF.toFixed(2)),
  freightAmt: parseFloat(freightAmt.toFixed(2)),
  miscAmt: parseFloat(miscAmt.toFixed(2)),
  grandTotal: parseFloat(
    (page1.match(/Grand Total \(EUR\)\s*([\d,]+\.\d+)/i)?.[1] || total.toString()).replace(/,/g, '')
  ),
  amountInWords:
    page1.match(/Amount in words \(EUR\)\s*:\s*(.*?)\s*(P\s*&\s*F|Special|Grand)/i)?.[1].trim() || ''
};

// ---------- FOOTER ----------
const footerRegex = page1.match(
  /([\w\s]+)\s+Authorized Signatory\s+([\w\s]+)\s+Verified By\s+([\w\s]+)\s+Prepared By/i
);

const footer = {
  authorizedSignatory: footerRegex ? footerRegex[1].trim() : '',
  verifiedBy: footerRegex ? footerRegex[2].trim() : '',
  preparedBy: footerRegex ? footerRegex[3].trim() : ''
};

  // ---------- TERMS ----------
  const terms = page2.trim();

  return {
    header,
    vendor,
    billTo,
    shipTo,
    items,
    totals,
    footer,
    terms
  };
}

// new///////////////////////////////////////////////////////////////////////////////////////////////////

// parsePurchaseOrderText(pages: string[]): any {
//   const allText = pages.join("\n");
//   const lines = allText.split(/\r?\n/).map(l => l.trim()).filter(Boolean);

//   // ---------- Helper ----------
//   const extractBetween = (text: string, start: string, end: string) => {
//     const pattern = new RegExp(`${start}(.*?)${end}`, "s");
//     const match = text.match(pattern);
//     return match ? match[1].trim().replace(/\s+/g, " ") : "";
//   };
//   const cleanValue = (value: string) => value.replace(/^[:\s]+/, "").trim();

//   // ---------- HEADER ----------
//   const header = {
//     purchasingGroup: (allText.match(/PURCHASE ORDER\s*:?\s*(.*?)Purchasing Group/i)?.[1] || "").trim(),
//     purchaseOrderNo: cleanValue(extractBetween(allText, "Purchase Order No.", "Purchase Order Type")),
//     purchaseOrderType: cleanValue(extractBetween(allText, "Purchase Order Type", "Purchase Order Date")),
//     purchaseOrderDate: cleanValue(extractBetween(allText, "Purchase Order Date", "PR Date")),
//     prDate: cleanValue(extractBetween(allText, "PR Date", "Contact No."))
//   };

//   // ---------- VENDOR ----------
//   const vendorId = (allText.match(/(\d{6,})\s*-\s*.*?To,/i)?.[1] || "").trim();
//   const vendorName = (allText.match(/\d{6,}\s*-\s*(.*?)\s*To,/i)?.[1] || "").trim();
//   const vendorAddr = (allText.match(/Ukraine\s+(.*?)PAN No/i)?.[1] || "").trim();

//   const vendor = {
//     id: vendorId,
//     name: vendorName,
//     address: vendorAddr,
//     contact: extractBetween(allText, "Contact Person", "Bill To"),
//     email: (allText.match(/Email Id\s*:\s*(\S+@\S+)/i)?.[1] || "").trim(),
//     contactNo: (allText.match(/Contact No.\s*:\s*([\d]+)/i)?.[1] || "").trim()
//   };

//   // ---------- BILL TO ----------
//   const billToBlock = extractBetween(allText, "Bill To,", "Ship To");
//   const billTo = {
//     name: "BIORAD MEDISYS PVT. LTD. PUNE",
//     address: billToBlock.replace(/Email Id.*|Phone No.*/g, "").trim(),
//     phoneNo: (billToBlock.match(/Phone No.\s*:\s*(\S+)/i)?.[1] || "").trim(),
//     email: (billToBlock.match(/Email Id\s*:\s*(\S+@\S+)/i)?.[1] || "").trim()
//   };

//   // ---------- SHIP TO ----------
//   const shipToBlock = extractBetween(allText, "Ship To,", "PR No");
//   const shipTo = {
//     name: "BIORAD MEDISYS PVT. LTD. PUNE",
//     address: shipToBlock.replace(/Email Id.*|Phone No.*/g, "").trim(),
//     phoneNo: (shipToBlock.match(/Phone No.\s*:\s*(\S+)/i)?.[1] || "").trim(),
//     email: (shipToBlock.match(/Email Id\s*:\s*(\S+@\S+)/i)?.[1] || "").trim()
//   };

// // ---------- ITEMS ----------
// const items: any[] = [];
// let inItems = false;

// for (const page of pages) {
//   const lines = page.split("\n").map(l => l.replace(/¯+/g, " ").trim());

//   for (let i = 0; i < lines.length; i++) {
//     const line = lines[i];

//     // detect start of table
//     if (/^Sr\./i.test(line)) {
//       inItems = true;
//       continue;
//     }

//     // detect end of table
//     if (/^Note:/i.test(line) || /Total\s*\(/i.test(line)) {
//       inItems = false;
//       continue;
//     }

//     if (inItems && /^\d+\s+\S+/.test(line)) {
//       const parts = line.split(/\s+/);

//       const srNo = parts[0];
//       const materialNo = parts[1];

//       // description might be broken across multiple words until we see a valid HSN (8 digit number)
//       let descParts: string[] = [];
//       let j = 2;
//       while (j < parts.length && !/^\d{8}$/.test(parts[j])) {
//         descParts.push(parts[j]);
//         j++;
//       }

//       const descriptionofMaterial = descParts.join(" ");

//       const hsnCode = parts[j] || "";
//       const etaDate = parts[j + 1] || "";
//       const uom = parts[j + 2] || "";
//       const ordQty = parseFloat(parts[j + 3] || "0");
//       const ratePerUnit = parseFloat((parts[j + 4] || "0").replace(/,/g, ""));
//       const tolerance = parseFloat(parts[j + 5] || "0");
//       const disc = parseFloat(parts[j + 6] || "0");
//       const discAmt = parseFloat(parts[j + 7] || "0");
//       const amount = parseFloat((parts[j + 8] || "0").replace(/,/g, ""));

//       items.push({
//         srNo,
//         materialNo,
//         descriptionofMaterial,
//         hsnCode,
//         etaDate,
//         uom,
//         ordQty,
//         ratePerUnit,
//         tolerance,
//         disc,
//         discAmt,
//         amount,
//       });
//     }
//   }
// }





//   // ---------- TOTALS ----------
//   const totalRegex = allText.match(/([\d,]+\.\d+)\s*Total\s*\(\w+\)\s*:\s*([\d,.]+)/i);
//   const total = totalRegex ? parseFloat(totalRegex[1].replace(/,/g, "")) : items.reduce((s, i) => s + (i.amount || 0), 0);
//   const totalQty = totalRegex ? parseFloat(totalRegex[2].replace(/,/g, "")) : items.reduce((s, i) => s + (i.ordQty || 0), 0);

//   const totals = {
//     totalQty: parseFloat(totalQty.toFixed(3)),
//     total: parseFloat(total.toFixed(2)),
//     "p&f": 0,
//     freightAmt: 0,
//     miscAmt: 0,
//     grandTotal: parseFloat((allText.match(/Grand Total.*?([\d,]+\.\d+)/i)?.[1] || total).replace(/,/g, "")),
//     amountInWords: (allText.match(/Amount in words.*?:\s*(.*?)\s*(P & F|Special|Grand)/i)?.[1] || "").trim()
//   };

//   // ---------- FOOTER ----------
//   const footer = {
//     authorizedSignatory: (allText.match(/Authorized Signatory\s+([\w\s]+)/i)?.[1] || "").trim(),
//     verifiedBy: (allText.match(/Verified By\s+([\w\s]+)/i)?.[1] || "").trim(),
//     preparedBy: (allText.match(/Prepared By\s+([\w\s]+)/i)?.[1] || "").trim()
//   };

//   // ---------- TERMS ----------
//   const terms = pages[pages.length - 1].trim();

//   return { header, vendor, billTo, shipTo, items, totals, footer, terms };
// }





}
