import { Component, OnInit,Inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MAT_DIALOG_DATA, MatDialogModule } from '@angular/material/dialog';
import * as jspdf from 'jspdf';
import html2canvas from 'html2canvas';
import {  ElementRef, ViewChild } from '@angular/core';



@Component({
  selector: 'app-get-started-modal',
  templateUrl: './get-started-modal.component.html',
  styleUrls: ['./get-started-modal.component.scss'],
  standalone:true,
  imports:[CommonModule, MatDialogModule]
  
})
export class GetStartedModalComponent implements OnInit {
  @ViewChild('contentToConvert') contentToConvert!: ElementRef;


  constructor(
   
    
) {
    
}

  ngOnInit(): void {
      
  }



//  pdfPage() {
//     let pdf: any;
//     const A4_WIDTH = 595.28; // A4 width in portrait mode
//     const A4_HEIGHT = 2000.89; // A4 height in portrait mode (updated to standard A4 height)
//     const margin = 15; // Margin size

//     // Select the element containing the content to convert to PDF
//     let htmlData = document.querySelector('.firstPageInner') as HTMLElement;

//     // Calculate content width and height
//     const contentWidth = A4_WIDTH - 2 * margin;
//     const contentHeight = A4_HEIGHT - 2 * margin;

//     // Generate PDF using html2canvas and jsPDF
//     html2canvas(htmlData, { allowTaint: true }).then(function(canvas) {
//         const imgWidth = contentWidth;
//         const imgHeight = (canvas.height * contentWidth) / canvas.width;

//         pdf = new jspdf.jsPDF('p', 'pt', [A4_WIDTH, A4_HEIGHT]); // Set portrait orientation
//         pdf.addImage(canvas.toDataURL('image/png'), 'PNG', margin, margin, imgWidth, imgHeight);
       

//         // Save the PDF
//         pdf.save('UserOnboardingManual.pdf');
//     });
// }


pdfPage() {
  let pdf: any;
  let doc = new jspdf.jsPDF();
  var htmlData = document.querySelector('.firstPageInner') as HTMLDataElement;


  var A4_WIDTH = 595.28; // A4 width in portrait mode
  var A4_HEIGHT = 940.00; // A4 height in portrait mode
  var margin = 15; // Margin size

  var contentWidth = A4_WIDTH - 2 * margin;
  var contentHeight = A4_HEIGHT - 2 * margin;


 // Add the new CSS class if .PageWrapper exists
 let pageWrapper = document.querySelector('.PageWrapper');
 if (pageWrapper) {
     pageWrapper.classList.add('pdf-adjusted');
 }


  html2canvas(htmlData, { allowTaint: true }).then(function (canvas) {
      let position = 0;
      const imgWidth = contentWidth;
      const imgHeight = (canvas.height * contentWidth) / canvas.width;

      pdf = new jspdf.jsPDF('p', 'pt', [A4_WIDTH, A4_HEIGHT]); // Set portrait orientation
      pdf.addImage(canvas, 'PNG', margin, margin, imgWidth, imgHeight, '', 'FAST');

      // Add text at the bottom of the PDF
      pdf.setFontSize(8);
      pdf.setTextColor(0, 0, 0); // Set text color (red)
      pdf.setFont('bold'); // Set font weight to bold
      pdf.addPage();

      var htmlData2 = document.querySelector('.SecondPageInner') as HTMLDataElement;
      html2canvas(htmlData2, { allowTaint: true }).then(function (canvas2) {
          let position = 0;
          const imgWidth = contentWidth;
          const imgHeight = (canvas2.height * contentWidth) / canvas2.width;

          // Add text at the bottom of the PDF
          pdf.setFontSize(8);
          pdf.setTextColor(0, 0, 0); // Set text color (red)
          pdf.setFont('bold'); // Set font weight to bold
          pdf.addImage(canvas2, 'PNG', margin, margin, imgWidth, imgHeight, '', 'FAST');
          pdf.addPage();

          var htmlData3 = document.querySelector('.ThirdPageInner') as HTMLDataElement;
          html2canvas(htmlData3, { allowTaint: true }).then(function (canvas3) {
              let position = 0;
              const imgWidth = contentWidth;
              const imgHeight = (canvas3.height * contentWidth) / canvas3.width;
    
              pdf.addImage(canvas3, 'PNG', margin, margin, imgWidth, imgHeight, '', 'FAST');
              pdf.addPage();
    
              // Add text at the bottom of the PDF
              pdf.setFontSize(8);
              pdf.setTextColor(0, 0, 0); // Set text color (red)
              pdf.setFont('bold'); // Set font weight to bold
             
              var htmlData4 = document.querySelector('.FourthPageInner') as HTMLDataElement;
              html2canvas(htmlData4, { allowTaint: true }).then(function (canvas4) {
                  let position = 0;
                  const imgWidth = contentWidth;
                  const imgHeight = (canvas4.height * contentWidth) / canvas4.width;
        
                  pdf.addImage(canvas4, 'PNG', margin, margin, imgWidth, imgHeight, '', 'FAST');
        
                  // Add text at the bottom of the PDF
                  pdf.setFontSize(8);
                  pdf.setTextColor(0, 0, 0); // Set text color (red)
                  pdf.setFont('bold'); // Set font weight to bold
                 
                  
        
                  pdf.save('UserOnboardingManual.pdf');
        
              });

              if (pageWrapper) {
                pageWrapper.classList.remove('pdf-adjusted');
            }
    
    
            
    
          });



          

      });


  });
}

}
