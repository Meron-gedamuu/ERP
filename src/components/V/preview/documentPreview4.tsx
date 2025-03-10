import { Button } from "@mui/material"
import jsPDF from "jspdf";
import React from "react";

const PdfModal = ({ pdfUrl, onClose }) => {
    const iframeRef = React.useRef<null|HTMLIFrameElement>(null);

    const handlePrint = () => {
      if (iframeRef.current) {
        iframeRef.current.contentWindow.print();  // Trigger the iframe's print dialog
      }
    };
    return (
        <div style={{
            position: "fixed",
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            backgroundColor: "rgba(0, 0, 0, 0.5)",
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
          }}>
            <div style={{
              position: "relative",
              width: "80%",
              height: "80%",
              backgroundColor: "white",
              padding: "10px",
              borderRadius: "8px",
            }}>
            
            <div style={{ display: "flex", gap: "10px" }}>
          <button onClick={handlePrint} style={{
            padding: "5px 10px",
            cursor: "pointer",
          }}>Print</button>
            <button onClick={onClose} style={{
                position: "absolute",
                top: "10px",
                right: "10px",
                padding: "5px 10px",
                cursor: "pointer",
              }}>Close</button>    
            </div>  
              {pdfUrl && (
                <iframe
                  ref={iframeRef}
                  src={pdfUrl}
                  width="100%"
                  height="100%"
                  title="PDF Viewer"
                  style={{ border: "none" }}
                />
              )}
            </div>
          </div>
    )
}


export default function Preview4(){
    const [pdfUrl, setPdfUrl] = React.useState<string|null>(null);
    const generatePDF = () => {
        const doc = new jsPDF();
      
        // Set up fonts and colors (optional)
        doc.setFont("helvetica", "normal");
        doc.setFontSize(12);
      
        // Function to add the header
        const addHeader = () => {
          doc.setFontSize(14);
          doc.setTextColor(40);
          doc.text("My Report Title", 15, 10);
          doc.setFontSize(10);
          doc.text("Generated on: " + new Date().toLocaleDateString(), 15, 16);
        };
      
        // Function to add the footer
        const addFooter = (pageNumber:number) => {
          const pageCount = doc.getNumberOfPages();
          doc.setFontSize(10);
          doc.setTextColor(150);
          doc.text(`Page ${pageNumber} of ${pageCount}`, doc.internal.pageSize.width - 20, doc.internal.pageSize.height - 10, {
            align: "right",
          });
        };
      
        // Adding content with headers and footers on multiple pages
        const addContent = () => {
          const pageHeight = doc.internal.pageSize.height;
          const yOffset = 30; // Initial Y offset after the header
      
          for (let i = 1; i <= 5; i++) { // Example loop for multiple pages
            addHeader();
      
            doc.setFontSize(12);
            doc.text(`This is some sample content for page ${i}`, 15, yOffset);
            
            if (i < 5) { // To avoid creating extra page after last page
              doc.addPage();
            }
            
            addFooter(i);
          }
        };
      
        // Generate the PDF content
        addContent();
      
        // Save the PDF
      //   doc.save("report.pdf");
      const pdfBlob = doc.output("blob");
      const pdfUrl = URL.createObjectURL(pdfBlob);
      setPdfUrl(pdfUrl);
      };
      const closeModal = () => {
        setPdfUrl(null);
        URL.revokeObjectURL(pdfUrl as string); // Clean up URL object
      };
    
    return (
       <>
        <Button
          onClick={()=>generatePDF()}
        >
            Print
        </Button>
        {pdfUrl && (
        <PdfModal pdfUrl={pdfUrl} onClose={closeModal} />
      )}
       </>

    )
}