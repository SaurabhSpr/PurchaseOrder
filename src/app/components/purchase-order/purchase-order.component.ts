import { Component, OnInit,NgZone  } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ButtonModule } from 'primeng/button';
import { DialogModule } from 'primeng/dialog';   // ✅ Correct import
import { TableModule } from 'primeng/table';     // (optional, if you use p-table)

@Component({
  selector: 'app-purchase-order',
  standalone: true,
  imports: [CommonModule,FormsModule,DialogModule,ButtonModule,TableModule],
  templateUrl: './purchase-order.component.html',
  styleUrl: './purchase-order.component.css'
})
export class PurchaseOrderComponent implements OnInit {
  searchValue: string = '';
  selectedPO: any = null;
  showModal: boolean = false;
  visible: boolean = false;
  isListening = false;
  recognition: any;
  filteredDataa: any[] = [];

  constructor(private ngZone: NgZone) {}

    showDialog() {
        this.visible = true;
    }

  poData = {
  "d": {
    "results": [
      {
        "__metadata": {
          "id": "https://server/sap/opu/odata/sap/ZPO_REL_TEST_ODATA_SRV/zpo_relSet('4600000011')",
          "uri": "https://server/sap/opu/odata/sap/ZPO_REL_TEST_ODATA_SRV/zpo_relSet('4600000011')",
          "type": "ZPO_REL_TEST_ODATA_SRV.zpo_rel"
        },
        "PurchaseOrderNo": "4600000011",
        "PurchaseOrderType": "IMPORT PO",
        "PurchaseOrderDate": "2024-11-19T00:00:00",
        "PurchasingGroup": "Orthovasive Pune",
        "CompanyName": "BIORAD MEDISYS PVT. LTD. PUNE",
        "CompanyAddress": {
          "Street": "Survey No. 48-5 & 48-7, Sus-Pashan Road",
          "City": "Sus Village, Taluka-Mulshi, Pune",
          "PostalCode": "411021",
          "Phone": "+91-20-35020000",
          "Email": "purchase@bioradmedisys.com"
        },
        "Vendor": {
          "Name": "MITSUBISHI CHEMICAL ADVANCED MATERIALS GMBH",
          "Address": "VREDEN - 48691, Germany",
          "ContactPerson": "Mr. Sameer M. Sameer",
          "ContactPhone": "+4916091366312",
          "ContactEmail": "sameer.sameer@mcammouldon.com"
        },
        "TaxationDetails": {
          "PAN_No": "AABCB5041J",
          "GSTIN": "27AABCB5041J1ZU"
        },
        "ShipTo": {
          "Name": "BIORAD MEDISYS PVT. LTD. PUNE",
          "Street": "Survey No. 48-5 & 48-7, Sus-Pashan Road",
          "City": "Sus Village, Taluka-Mulshi, Pune",
          "PostalCode": "411021",
          "Phone": "+91-20-35020000",
          "Email": "purchase@bioradmedisys.com"
        },
        "MaterialType": "Semifinished Product",
        "Version": "Date",
        "PR_No": "2000001569",
        "PR_Date": "2024-11-19T00:00:00",
        "Items": [
          {
            "ItemNo": "00010",
            "MaterialCode": "101160",
            "Description": "6.0 Dia Acrylic Clamp",
            "HSNCode": "90189099",
            "UOM": "PC",
            "Qty": 3000,
            "Rate": 5.00,
            "DiscAmt": 0.00,
            "NetAmt": 15000.00
          }
        ],
        "TotalQty": 3000,
        "TotalValue": 15000.00,
        "FreightAmt": 0.00,
        "MiscAmt": 0.00,
        "GrandTotal": 15000.00,
        "Currency": "EUR",
        "AmountInWords": "Fifteen Thousand Fifty Only",
        "SpecialInstructions": "",
        "Incoterms": "",
        "DispatchMode": "",
        "DocumentsRequired": "",
        "PaymentTerms": "",
        "PreparedBy": "Vaishali Suryawanshi",
        "VerifiedBy": "Nalini Sai",
        "AuthorizedSignatory": "Nalini Sai"
      },
      {
        "__metadata": {
          "id": "https://server/sap/opu/odata/sap/ZPO_REL_TEST_ODATA_SRV/zpo_relSet('4600000011')",
          "uri": "https://server/sap/opu/odata/sap/ZPO_REL_TEST_ODATA_SRV/zpo_relSet('4600000011')",
          "type": "ZPO_REL_TEST_ODATA_SRV.zpo_rel"
        },
        "PurchaseOrderNo": "4600000012",
        "PurchaseOrderType": "IMPORT PO",
        "PurchaseOrderDate": "2024-11-19T00:00:00",
        "PurchasingGroup": "Orthovasive Pune",
        "CompanyName": "BIORAD MEDISYS PVT. LTD. PUNE",
        "CompanyAddress": {
          "Street": "Survey No. 48-5 & 48-7, Sus-Pashan Road",
          "City": "Sus Village, Taluka-Mulshi, Pune",
          "PostalCode": "411021",
          "Phone": "+91-20-35020000",
          "Email": "purchase@bioradmedisys.com"
        },
        "Vendor": {
          "Name": "MITSUBISHI CHEMICAL ADVANCED MATERIALS GMBH",
          "Address": "VREDEN - 48691, Germany",
          "ContactPerson": "Mr. Sameer M. Sameer",
          "ContactPhone": "+4916091366312",
          "ContactEmail": "sameer.sameer@mcammouldon.com"
        },
        "TaxationDetails": {
          "PAN_No": "AABCB5041J",
          "GSTIN": "27AABCB5041J1ZU"
        },
        "ShipTo": {
          "Name": "BIORAD MEDISYS PVT. LTD. PUNE",
          "Street": "Survey No. 48-5 & 48-7, Sus-Pashan Road",
          "City": "Sus Village, Taluka-Mulshi, Pune",
          "PostalCode": "411021",
          "Phone": "+91-20-35020000",
          "Email": "purchase@bioradmedisys.com"
        },
        "MaterialType": "Semifinished Product",
        "Version": "Date",
        "PR_No": "2000001569",
        "PR_Date": "2024-11-19T00:00:00",
        "Items": [
          {
            "ItemNo": "00010",
            "MaterialCode": "101160",
            "Description": "6.0 Dia Acrylic Clamp",
            "HSNCode": "90189099",
            "UOM": "PC",
            "Qty": 3000,
            "Rate": 5.00,
            "DiscAmt": 0.00,
            "NetAmt": 15000.00
          }
        ],
        "TotalQty": 3000,
        "TotalValue": 15000.00,
        "FreightAmt": 0.00,
        "MiscAmt": 0.00,
        "GrandTotal": 15000.00,
        "Currency": "EUR",
        "AmountInWords": "Fifteen Thousand Fifty Only",
        "SpecialInstructions": "",
        "Incoterms": "",
        "DispatchMode": "",
        "DocumentsRequired": "",
        "PaymentTerms": "",
        "PreparedBy": "Vaishali Suryawanshi",
        "VerifiedBy": "Nalini Sai",
        "AuthorizedSignatory": "Nalini Sai"
      },
      {
        "__metadata": {
          "id": "https://server/sap/opu/odata/sap/ZPO_REL_TEST_ODATA_SRV/zpo_relSet('4600000011')",
          "uri": "https://server/sap/opu/odata/sap/ZPO_REL_TEST_ODATA_SRV/zpo_relSet('4600000011')",
          "type": "ZPO_REL_TEST_ODATA_SRV.zpo_rel"
        },
        "PurchaseOrderNo": "4600000013",
        "PurchaseOrderType": "IMPORT PO",
        "PurchaseOrderDate": "2024-11-19T00:00:00",
        "PurchasingGroup": "Orthovasive Pune",
        "CompanyName": "BIORAD MEDISYS PVT. LTD. PUNE",
        "CompanyAddress": {
          "Street": "Survey No. 48-5 & 48-7, Sus-Pashan Road",
          "City": "Sus Village, Taluka-Mulshi, Pune",
          "PostalCode": "411021",
          "Phone": "+91-20-35020000",
          "Email": "purchase@bioradmedisys.com"
        },
        "Vendor": {
          "Name": "MITSUBISHI CHEMICAL ADVANCED MATERIALS GMBH",
          "Address": "VREDEN - 48691, Germany",
          "ContactPerson": "Mr. Sameer M. Sameer",
          "ContactPhone": "+4916091366312",
          "ContactEmail": "sameer.sameer@mcammouldon.com"
        },
        "TaxationDetails": {
          "PAN_No": "AABCB5041J",
          "GSTIN": "27AABCB5041J1ZU"
        },
        "ShipTo": {
          "Name": "BIORAD MEDISYS PVT. LTD. PUNE",
          "Street": "Survey No. 48-5 & 48-7, Sus-Pashan Road",
          "City": "Sus Village, Taluka-Mulshi, Pune",
          "PostalCode": "411021",
          "Phone": "+91-20-35020000",
          "Email": "purchase@bioradmedisys.com"
        },
        "MaterialType": "Semifinished Product",
        "Version": "Date",
        "PR_No": "2000001569",
        "PR_Date": "2024-11-19T00:00:00",
        "Items": [
          {
            "ItemNo": "00010",
            "MaterialCode": "101160",
            "Description": "6.0 Dia Acrylic Clamp",
            "HSNCode": "90189099",
            "UOM": "PC",
            "Qty": 3000,
            "Rate": 5.00,
            "DiscAmt": 0.00,
            "NetAmt": 15000.00
          }
        ],
        "TotalQty": 3000,
        "TotalValue": 15000.00,
        "FreightAmt": 0.00,
        "MiscAmt": 0.00,
        "GrandTotal": 15000.00,
        "Currency": "EUR",
        "AmountInWords": "Fifteen Thousand Fifty Only",
        "SpecialInstructions": "",
        "Incoterms": "",
        "DispatchMode": "",
        "DocumentsRequired": "",
        "PaymentTerms": "",
        "PreparedBy": "Vaishali Suryawanshi",
        "VerifiedBy": "Nalini Sai",
        "AuthorizedSignatory": "Nalini Sai"
      },
      {
        "__metadata": {
          "id": "https://server/sap/opu/odata/sap/ZPO_REL_TEST_ODATA_SRV/zpo_relSet('4600000011')",
          "uri": "https://server/sap/opu/odata/sap/ZPO_REL_TEST_ODATA_SRV/zpo_relSet('4600000011')",
          "type": "ZPO_REL_TEST_ODATA_SRV.zpo_rel"
        },
        "PurchaseOrderNo": "4600000013",
        "PurchaseOrderType": "IMPORT PO",
        "PurchaseOrderDate": "2024-11-19T00:00:00",
        "PurchasingGroup": "Orthovasive Pune",
        "CompanyName": "BIORAD MEDISYS PVT. LTD. PUNE",
        "CompanyAddress": {
          "Street": "Survey No. 48-5 & 48-7, Sus-Pashan Road",
          "City": "Sus Village, Taluka-Mulshi, Pune",
          "PostalCode": "411021",
          "Phone": "+91-20-35020000",
          "Email": "purchase@bioradmedisys.com"
        },
        "Vendor": {
          "Name": "MITSUBISHI CHEMICAL ADVANCED MATERIALS GMBH",
          "Address": "VREDEN - 48691, Germany",
          "ContactPerson": "Mr. Sameer M. Sameer",
          "ContactPhone": "+4916091366312",
          "ContactEmail": "sameer.sameer@mcammouldon.com"
        },
        "TaxationDetails": {
          "PAN_No": "AABCB5041J",
          "GSTIN": "27AABCB5041J1ZU"
        },
        "ShipTo": {
          "Name": "BIORAD MEDISYS PVT. LTD. PUNE",
          "Street": "Survey No. 48-5 & 48-7, Sus-Pashan Road",
          "City": "Sus Village, Taluka-Mulshi, Pune",
          "PostalCode": "411021",
          "Phone": "+91-20-35020000",
          "Email": "purchase@bioradmedisys.com"
        },
        "MaterialType": "Semifinished Product",
        "Version": "Date",
        "PR_No": "2000001569",
        "PR_Date": "2024-11-19T00:00:00",
        "Items": [
          {
            "ItemNo": "00010",
            "MaterialCode": "101160",
            "Description": "6.0 Dia Acrylic Clamp",
            "HSNCode": "90189099",
            "UOM": "PC",
            "Qty": 3000,
            "Rate": 5.00,
            "DiscAmt": 0.00,
            "NetAmt": 15000.00
          }
        ],
        "TotalQty": 3000,
        "TotalValue": 15000.00,
        "FreightAmt": 0.00,
        "MiscAmt": 0.00,
        "GrandTotal": 15000.00,
        "Currency": "EUR",
        "AmountInWords": "Fifteen Thousand Fifty Only",
        "SpecialInstructions": "",
        "Incoterms": "",
        "DispatchMode": "",
        "DocumentsRequired": "",
        "PaymentTerms": "",
        "PreparedBy": "Vaishali Suryawanshi",
        "VerifiedBy": "Nalini Sai",
        "AuthorizedSignatory": "Nalini Sai"
      }
    ]
  }
};

  ngOnInit() {
    this.filteredDataa = this.poData.d.results;
    this.initializeSpeechRecognition();
  }
  // initializeSpeechRecognition() {
  //   const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;

  //   if (!SpeechRecognition) {
  //     alert('Speech Recognition not supported in this browser.');
  //     return;
  //   }

  //   this.recognition = new SpeechRecognition();
  //   this.recognition.lang = 'en-IN';
  //   this.recognition.continuous = false;
  //   this.recognition.interimResults = false;

  //   this.recognition.onresult = (event: any) => {
  //     const transcript = event.results[0][0].transcript.toLowerCase();
  //     console.log('Heard:', transcript);
  //     this.processVoiceCommand(transcript);
  //   };

  //   this.recognition.onend = () => {
  //     this.isListening = false;
  //   };
  // }
  initializeSpeechRecognition() {
  const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;

  if (!SpeechRecognition) {
    alert('Speech Recognition not supported in this browser.');
    return;
  }

  this.recognition = new SpeechRecognition();
  this.recognition.lang = 'en-IN';
  this.recognition.continuous = false;
  this.recognition.interimResults = false;

  this.recognition.onresult = (event: any) => {
    const transcript = event.results[0][0].transcript.toLowerCase();
    console.log('Heard:', transcript);

    // ✅ FIX: run inside Angular zone
    this.ngZone.run(() => {
      this.processVoiceCommand(transcript);
    });
  };

  this.recognition.onend = () => {
    this.isListening = false;
  };
}


  startListening() {
    if (this.recognition) {
      this.isListening = true;
      this.recognition.start();
      console.log('Listening...');
    }
  }

  // processVoiceCommand(command: string) {
  //   console.log('Processing command:', command);

  //   // Case 1: "open PO sr no 3"
  //   const srRegex = /open\s+(po|purchase\s*order)\s*(sr\s*no\s*)?(\d+)/;
  //   const srMatch = command.match(srRegex);

  //   // Case 2: "open purchase order 4500000005"
  //   const poNumberRegex = /open\s+(po|purchase\s*order)\s*(number\s*)?(\d{10})/;
  //   const poMatch = command.match(poNumberRegex);

  //   if (srMatch && srMatch[3]) {
  //     const srNo = parseInt(srMatch[3], 10);
  //     const po = this.filteredData[srNo - 1];
  //     if (po) {
  //       this.openModal(po);
  //     } else {
  //       alert(`PO with Sr No ${srNo} not found.`);
  //     }
  //   } else if (poMatch && poMatch[3]) {
  //     const poNumber = poMatch[3];
  //     const po = this.filteredData.find(p => p.Ebeln === poNumber);
  //     if (po) {
  //       this.openModal(po);
  //     } else {
  //       alert(`Purchase Order ${poNumber} not found.`);
  //     }
  //   } else {
  //     alert('Please say: "open PO sr no 3" or "open purchase order 4500000005"');
  //   }
  // }
processVoiceCommand(command: string) {
  console.log('Processing command:', command);

  // Match patterns like:
  // "open po 3"
  // "open purchase order 3"
  // "open po number 3"
  // "open purchase order number 3"
  // "open po 4500000003"
  const regex = /open\s+(po|purchase\s*order)\s*(number\s*)?(\d+)/i;
  const match = command.match(regex);

  if (match && match[3]) {
    const number = match[3];
    console.log('Matched number:', number);

    // If it's a small number like "3", treat it as Sr No.
    if (number.length < 6) {
      const srNo = parseInt(number, 10);
      const po = this.filteredData[srNo - 1];
      if (po) {
        this.openModal(po);
      } else {
        alert(`PO with Sr No ${srNo} not found.`);
      }
    } else {
      // Otherwise, treat as PO number
      const po = this.filteredData.find(p => p.PurchaseOrderNo === number);
      if (po) {
        this.openModal(po);
      } else {
        alert(`Purchase Order ${number} not found.`);
      }
    }
  } else {
    alert('Please say: "open po 3" or "open purchase order 4500000003"');
  }
}


  get filteredData() {
    if (!this.searchValue) {
      return this.poData.d.results;
    }
    return this.poData.d.results.filter(po =>
      po.PurchaseOrderNo.toLowerCase().includes(this.searchValue.toLowerCase())
    );
  }

  openModal(po: any) {
    console.log("po detaisl modal open",po);
    this.selectedPO = po;
    this.showModal = true;
  }

  closeModal() {
    this.showModal = false;
    this.selectedPO = null;
  }
  openPODetails(po: any) {
  this.selectedPO = po;
  this.showModal = true;
}
}