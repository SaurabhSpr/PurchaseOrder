import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { DataService } from '../../services/data.service';
import { CommonModule } from '@angular/common';
import { ButtonModule } from 'primeng/button';
import { createWorker } from 'tesseract.js';
import * as pdfjsLib from 'pdfjs-dist';


@Component({
  selector: 'app-ocr1',
  standalone: true,
  imports: [CommonModule,ButtonModule],
  templateUrl: './ocr1.component.html',
  styleUrl: './ocr1.component.css'
})
export class Ocr1Component implements OnInit {
    loading = false;
  structuredData: any;
  extractedText: string[] = [];
    constructor(private router: Router,private dataService:DataService) {}
  ngOnInit(): void {
  }

  // async onFileChange(event: any) {
  //   const file = event.target.files[0];
  //   if (!file) return;

  //   this.loading = true;
  //   const text = await this.extractTextFromPDF(file);
  //   this.structuredData = this.parsePurchaseOrderText(text);
  //   console.log("data>>>>>>>>",this.structuredData);
  //   this.loading = false;
  // }
  
  // async onFileChange(event: any) {
  //   console.log("111111111111111111111111111111111111111111");
  //   const file: File = event.target.files[0];
  //   if (file) {
  //     console.log("2222222222222222222222222222222222222222222");
  //     this.extractedText = await this.dataService.extractTextFromPdf(file);
  //     console.log("111111111111111111111111111111111111111111ggggggggggggggggggggg",this.extractedText);
  //   }
  // }
//   async onFileChange(event: any) {
//   const file: File = event.target.files[0];
//   if (file) {
//     const extractedText = await this.dataService.extractTextFromPdf(file);
//     this.structuredData = this.parsePurchaseOrder(extractedText);
//     console.log("✅ Structured JSON:", this.structuredData);
//   }
// }
async onFileChange(event: any) {
  const file: File = event.target.files[0];
  if (file) {
    const rawTextArr = await this.dataService.extractTextFromPdf(file);
     console.log("✅ rawtext array:..............", rawTextArr); 
    const rawText = rawTextArr.join('\n');
     console.log("✅ raw text:..............", rawText);
    const normalized = this.dataService.normalizeText(rawText);
     console.log("✅ normalize data:..............", normalized);
    const jsonData = this.dataService.parsePurchaseOrderText(normalized);

    console.log("✅ Final JSON:..............", jsonData);
    this.structuredData = jsonData;
  }
}

parsePurchaseOrder(text: string) {
  const result: any = {
    header: {},
    vendor: {},
    billTo: {},
    shipTo: {},
    items: [],
    totals: {},
    footer: {},
    terms: ''
  };

  // ---------------- HEADER ----------------
  result.header = {
    purchasingGroup: this.sliceBetween(text, 'Purchasing Group', 'Purchase Order No')?.replace(/[:©]/g, '').trim() || '',
    purchaseOrderNo: this.sliceBetween(text, 'Purchase Order No', 'Purchase Order Type')?.replace(/[^\d]/g, '').trim() || '',
    purchaseOrderType: this.sliceBetween(text, 'Purchase Order Type', 'Purchase Order Date')?.trim() || '',
    purchaseOrderDate: this.findDate(text, 'Purchase Order Date'),
    prDate: this.findDate(text, 'PR Date')
  };

  // ---------------- VENDOR ----------------
  const vendorSection = this.sliceBetween(text, 'To,', 'Bill To') || '';
  result.vendor = {
    id: (vendorSection.match(/\b\d{6}\b/) || [])[0] || '',
    name: (vendorSection.match(/-\s*(.*?)\s*Ref/i) || [])[1] || '',
    address: vendorSection.replace(/\n/g, ' ').trim(),
    contact: (vendorSection.match(/Contact Person\s*[:\-]?\s*(.*?)(PR|$)/i) || [])[1]?.trim() || '',
    contactNo: (vendorSection.match(/Contact No\.?\s*[:\-]?\s*([\d+]+)/i) || [])[1] || '',
    email: (vendorSection.match(/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/i) || [])[0] || ''
  };

  // ---------------- BILL TO ----------------
  const billToSection = this.sliceBetween(text, 'Bill To', 'Ship To') || '';
  result.billTo = {
    name: billToSection.split('\n')[0]?.trim() || '',
    address: billToSection.split('\n').slice(1).join(' ').trim(),
    phoneNo: (billToSection.match(/(\+?\d[\d\s-]{6,})/) || [])[0] || '',
    email: (billToSection.match(/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/i) || [])[0] || ''
  };

  // ---------------- SHIP TO ----------------
  const shipToSection = this.sliceBetween(text, 'Ship To', 'Sr.') || '';
  result.shipTo = {
    name: shipToSection.split('\n')[0]?.trim() || '',
    address: shipToSection.split('\n').slice(1).join(' ').trim(),
    phoneNo: (shipToSection.match(/(\+?\d[\d\s-]{6,})/) || [])[0] || '',
    email: (shipToSection.match(/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/i) || [])[0] || ''
  };

  // ---------------- ITEMS ----------------
  result.items = this.parseItems(text);

  // ---------------- TOTALS ----------------
  result.totals = {
    totalQty: this.extractNumber(text, /Total Qty\s*:?(\d+)/i),
    total: this.extractNumber(text, /Total\s*:?([\d.,]+)/i),
    'p&f': this.extractNumber(text, /P&F\s*:?([\d.,]+)/i),
    freightAmt: this.extractNumber(text, /Freight\s*:?([\d.,]+)/i),
    miscAmt: this.extractNumber(text, /Misc\s*:?([\d.,]+)/i),
    grandTotal: this.extractNumber(text, /Grand Total\s*:?([\d.,]+)/i),
    amountInWords: (text.match(/Only.*/i) || [])[0] || ''
  };

  // ---------------- FOOTER ----------------
  result.footer = {
    preparedBy: this.sliceBetween(text, 'Prepared By', 'Verified By')?.trim() || '',
    verifiedBy: this.sliceBetween(text, 'Verified By', 'Authorized Signatory')?.trim() || '',
    authorizedSignatory: this.sliceBetween(text, 'Authorized Signatory', 'Terms and Condition')?.trim() || ''
  };

  // ---------------- TERMS ----------------
  result.terms = this.sliceBetween(text, 'Terms and Condition', 'All disputes')?.trim() || '';

  return result;
}

private parseItems(text: string) {
  const section = this.sliceBetween(text, 'Sr.', 'Total Qty') || '';
  const lines = section.split('\n')
    .map(l => l.trim())
    .filter(l => /^\d+\s/.test(l));   // Only rows starting with number

  const items: any[] = [];

  for (let line of lines) {
    // split by multiple spaces or tabs
    const cols = line.split(/\s{2,}|\t/).map(c => c.trim());

    items.push({
      srNo: cols[0] || '',
      materialNo: cols[1] || '',
      descriptionofMaterial: cols.slice(2, cols.length - 5).join(' '),
      hsnCode: cols[cols.length - 5] || '',
      etaDate: cols[cols.length - 4] || '',
      uom: cols[cols.length - 3] || '',
      ordQty: Number(cols[cols.length - 2]) || 0,
      ratePerUnit: Number(cols[cols.length - 1]) || 0,
      tolerance: 0,
      disc: 0,
      discAmt: 0,
      amount: (Number(cols[cols.length - 2]) || 0) * (Number(cols[cols.length - 1]) || 0)
    });
  }

  return items;
}

// ---------------- HELPERS ----------------
private sliceBetween(text: string, start: string, end: string): string {
  const regex = new RegExp(start + '[\\s\\S]*?' + end, 'i');
  const match = text.match(regex);
  if (!match) return '';
  return match[0].replace(new RegExp(start, 'i'), '').replace(new RegExp(end, 'i'), '').trim();
}

private findDate(text: string, label: string): string {
  const regex = new RegExp(label + '.*?(\\d{2}\\.\\d{2}\\.\\d{4})');
  const match = text.match(regex);
  return match ? match[1] : '';
}

private extractNumber(text: string, regex: RegExp): number {
  const match = text.match(regex);
  if (!match) return 0;
  return parseFloat(match[1].replace(/,/g, ''));
}

  // parsePurchaseOrder(ocrPages: string[]): any {
  //   const fullText = ocrPages.join('\n');

  //   // ---- HEADER ----
  //   const header = {
  //     purchaseOrderNo: this.findAfter(fullText, "Purchase Order No"),
  //     purchaseOrderType: this.findAfter(fullText, "Purchase Order Type"),
  //     purchaseOrderDate: this.findAfter(fullText, "Purchase Order Date"),
  //     purchasingGroup: this.findAfter(fullText, "Purchasing Group")
  //   };

  //   // ---- VENDOR ----
  //   const vendorBlock = this.sliceBetween(fullText, "To,", "Bill To");
  //   const vendor = {
  //     id: (vendorBlock.match(/\d{5,6}/) || [])[0] || "",
  //     name: this.cleanLine(vendorBlock.split("\n")[1] || ""),
  //     address: this.cleanLine(vendorBlock.split("\n").slice(2, 4).join(" ")),
  //     contactPerson: this.findAfter(vendorBlock, "Contact Person"),
  //     contactNo: this.findAfter(vendorBlock, "Contact No"),
  //     email: this.findAfter(vendorBlock, "Email")
  //   };

  //   // ---- BILL TO ----
  //   const billBlock = this.sliceBetween(fullText, "Bill To", "Ship To");
  //   const billTo = {
  //     name: "BIORAD MEDISYS PVT. LTD. PUNE",
  //     address: this.cleanLine(billBlock.replace(/Phone No.*|Email.*/g, "")),
  //     phoneNo: this.findAfter(billBlock, "Phone No"),
  //     email: this.findAfter(billBlock, "Email")
  //   };

  //   // ---- SHIP TO ----
  //   const shipBlock = this.sliceBetween(fullText, "Ship To", "Sr.");
  //   const shipTo = {
  //     name: "BIORAD MEDISYS PVT. LTD. PUNE",
  //     address: this.cleanLine(shipBlock.replace(/Phone No.*|Email.*/g, "")),
  //     phoneNo: this.findAfter(shipBlock, "Phone No"),
  //     email: this.findAfter(shipBlock, "Email")
  //   };

  //   // ---- ITEMS ----
  //   const items: any[] = [];
  //   const itemSection = this.sliceBetween(fullText, "Sr.", "Total Qty");
  //   const rows = itemSection.split("\n").filter(l => /^\d+\s/.test(l));
  //   for (let row of rows) {
  //     const cols = row.split(/\s{2,}/); // split by 2+ spaces
  //     items.push({
  //       srNo: cols[0] || "",
  //       materialNo: cols[1] || "",
  //       descriptionofMaterial: cols[2] || "",
  //       hsnCode: cols[3] || "",
  //       etaDate: cols[4] || "",
  //       uom: cols[5] || "",
  //       ordQty: parseFloat(cols[6]) || 0,
  //       ratePerUnit: parseFloat(cols[7]) || 0,
  //       amount: parseFloat(cols[cols.length - 1]) || 0
  //     });
  //   }

  //   // ---- TOTALS ----
  //   const totals = {
  //     totalQty: parseFloat(this.findAfter(fullText, "Total Qty")) || 0,
  //     total: parseFloat(this.findAfter(fullText, "Total (USD)")) || 0,
  //     grandTotal: parseFloat(this.findAfter(fullText, "Grand Total")) || 0,
  //     amountInWords: this.findAfter(fullText, "Amount in words"),
  //     freightAmt: parseFloat(this.findAfter(fullText, "Freight Amt")) || 0,
  //     miscAmt: parseFloat(this.findAfter(fullText, "Misc Amt")) || 0,
  //     pf: parseFloat(this.findAfter(fullText, "P&F")) || 0
  //   };

  //   // ---- FOOTER ----
  //   const footerBlock = this.sliceBetween(fullText, "Prepared By", "Terms");
  //   const footer = {
  //     preparedBy: this.findAfter(footerBlock, "Prepared By"),
  //     verifiedBy: this.findAfter(footerBlock, "Verified By"),
  //     authorizedSignatory: this.findAfter(footerBlock, "Authorized Signatory")
  //   };

  //   // ---- TERMS ----
  //   const termsIndex = ocrPages.findIndex(p => p.includes("Terms and Condition"));
  //   const terms = termsIndex !== -1 ? ocrPages.slice(termsIndex).join('\n') : "";

  //   return { header, vendor, billTo, shipTo, items, totals, footer, terms };
  // }

  // --- helpers ---
  private findAfter(text: string, label: string): string {
    const regex = new RegExp(label + "\\s*[:：]?\\s*(.+)", "i");
    const match = text.match(regex);
    return match ? match[1].trim() : "";
  }

  // private sliceBetween(text: string, start: string, end: string): string {
  //   const s = text.indexOf(start);
  //   const e = text.indexOf(end);
  //   return s !== -1 && e !== -1 ? text.substring(s, e) : "";
  // }

  private cleanLine(line: string): string {
    return line.replace(/\s{2,}/g, " ").trim();
  }


  private extract(regex: RegExp, text: string, group = 1): string {
    const match = regex.exec(text);
    return match ? match[group].trim() : '';
  }


  /** Step 1: Extract text from all PDF pages */
  async extractTextFromPDF(file: File): Promise<string> {
    const pdfData = new Uint8Array(await file.arrayBuffer());
    const pdf = await pdfjsLib.getDocument({ data: pdfData }).promise;

    let fullText = '';
    const worker = await createWorker('eng');

    for (let i = 1; i <= pdf.numPages; i++) {
      const page = await pdf.getPage(i);
      const viewport = page.getViewport({ scale: 2.0 });

      // Render page to canvas
      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d')!;
      canvas.width = viewport.width;
      canvas.height = viewport.height;

      await page.render({ canvasContext: ctx, viewport }).promise;

      // OCR the page image
      const { data: { text } } = await worker.recognize(canvas);
      fullText += text + '\n';
    }

    await worker.terminate();
    return fullText;
  }

  /** Step 2: Parse OCR text into structured JSON */
  parsePurchaseOrderText(text: string) {
    const header = {
      purchasingGroup: this.extract(/Purchasing Group\s*:\s*(.*)/i, text),
      purchaseOrderNo: this.extract(/Purchase Order No\.*:\s*(\d+)/i, text),
      purchaseOrderType: this.extract(/Purchase Order Type\s*:\s*(.*)/i, text),
      purchaseOrderDate: this.extract(/Purchase Order Date\s*:\s*([\d\.]+)/i, text),
      prDate: this.extract(/PR Date\s*:\s*(.*)/i, text),
      refNo: this.extract(/Ref No\s*:\s*(.*)/i, text),
      refDate: this.extract(/Ref Date\s*:\s*(.*)/i, text),
      version: this.extract(/Version\s*:\s*(.*)/i, text),
      versionDate: this.extract(/Version Date\s*:\s*(.*)/i, text)
    };

    const vendor = {
      id: this.extract(/Vendor\s*:\s*(\d+)/i, text),
      name: this.extract(/Vendor\s*:\s*\d+\s*-\s*(.*)/i, text),
      address: this.extract(/Address\s*:\s*(.*)/i, text),
      contactPerson: this.extract(/Contact Person\s*:\s*(.*)/i, text),
      email: this.extract(/\b[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}\b/i, text),
      contactNo: this.extract(/Contact No\.*:\s*([\d+]+)/i, text)
    };

    const billTo = {
      name: "BIORAD MEDISYS PVT. LTD. PUNE",
      address: this.extract(/Bill To\s*:\s*(.*)/i, text),
      phoneNo: this.extract(/Phone\s*:\s*(.*)/i, text),
      email: this.extract(/Email\s*:\s*(.*)/i, text)
    };

    const shipTo = {
      name: "BIORAD MEDISYS PVT. LTD. PUNE",
      address: this.extract(/Ship To\s*:\s*(.*)/i, text),
      phoneNo: this.extract(/Phone\s*:\s*(.*)/i, text),
      email: this.extract(/Email\s*:\s*(.*)/i, text)
    };

    const taxationDetails = {
      panNo: this.extract(/PAN No\s*:\s*([A-Z0-9]+)/i, text),
      gstNo: this.extract(/GST No\s*:\s*([A-Z0-9]+)/i, text)
    };

    /** Step 3: Extract Items Table */
    const items: any[] = [];
    const itemRegex = /(\d+)\s+(\S+)\s+(.+?)\s+(\d+)?\s+([\d\.]+)\s+PC\s+([\d\.]+)\s+([\d\.]+)/g;
    let match;
    while ((match = itemRegex.exec(text)) !== null) {
      items.push({
        srNo: match[1],
        materialNo: match[2],
        descriptionofMaterial: match[3],
        hsnCode: match[4] || '',
        uom: "PC",
        ordQty: parseFloat(match[5]) || 0,
        ratePerUnit: parseFloat(match[6]) || 0,
        amount: parseFloat(match[7]) || 0
      });
    }

    const totals = {
      totalQty: this.extract(/Total Qty\s*:\s*(\d+)/i, text),
      total: this.extract(/Total\s*:\s*([\d\.]+)/i, text),
      "p&f": this.extract(/P&F\s*:\s*([\d\.]+)/i, text),
      freightAmt: this.extract(/Freight\s*:\s*([\d\.]+)/i, text),
      miscAmt: this.extract(/Misc\s*:\s*([\d\.]+)/i, text),
      grandTotal: this.extract(/Grand Total\s*:\s*([\d\.]+)/i, text),
      amountInWords: this.extract(/Amount in Words\s*:\s*(.*)/i, text)
    };

    const footer = {
      authorizedSignatory: this.extract(/Authorized Signatory\s*:\s*(.*)/i, text),
      verifiedBy: this.extract(/Verified By\s*:\s*(.*)/i, text),
      preparedBy: this.extract(/Prepared By\s*:\s*(.*)/i, text)
    };

    const termsMatch = text.match(/Terms and Condition[\s\S]*/i);

    return {
      header,
      vendor,
      billTo,
      shipTo,
      taxationDetails,
      items,
      totals,
      footer,
      terms: termsMatch ? termsMatch[0] : ''
    };
  }

  /** Utility: Regex extractor */
  // extract(regex: RegExp, text: string): string {
  //   const match = regex.exec(text);
  //   return match ? match[1].trim() : '';
  // }

}
