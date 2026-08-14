import React from "react";
import { Page, Document, StyleSheet, View, Text, pdf, PDFViewer } from "@react-pdf/renderer";
import { Stack } from "@mui/material";

// Define styles
const styles = StyleSheet.create({
  page: {
    padding: 30,
  },
  table: {
    width: "100%",
    borderStyle: "solid",
    borderWidth: 1,
    borderColor: "#000",
  },
  tableRow: {
    flexDirection: "row",
  },
  tableHeader: {
    backgroundColor: "#f0f0f0",
    fontWeight: "bold",
    padding: 5,
    borderStyle: "solid",
    borderWidth: 1,
    borderColor: "#000",
    width: "25%", // Adjust based on the number of columns
  },
  tableCell: {
    padding: 5,
    borderStyle: "solid",
    borderWidth: 1,
    borderColor: "#000",
    width: "25%", // Adjust based on the number of columns
  },
  alternateRow: {
    backgroundColor: "#f9f9f9",
  },
});

// Data for the table
const items = [
  { id: 1, name: "Item 1", quantity: 10, price: "$100" },
  { id: 2, name: "Item 2", quantity: 5, price: "$50" },
  { id: 3, name: "Item 3", quantity: 8, price: "$80" },
  { id: 4, name: "Item 4", quantity: 12, price: "$120" },
  { id: 5, name: "Item 5", quantity: 7, price: "$90" },
  { id: 6, name: "Item 6", quantity: 15, price: "$70" },
  { id: 7, name: "Item 7", quantity: 9, price: "$110" },
  { id: 8, name: "Item 8", quantity: 14, price: "$60" },
  { id: 9, name: "Item 9", quantity: 6, price: "$130" },
  { id: 10, name: "Item 10", quantity: 11, price: "$85" },
  { id: 11, name: "Item 11", quantity: 13, price: "$95" },
  { id: 12, name: "Item 12", quantity: 4, price: "$150" },
  { id: 13, name: "Item 13", quantity: 17, price: "$65" },
  { id: 14, name: "Item 14", quantity: 3, price: "$140" },
  { id: 15, name: "Item 15", quantity: 18, price: "$75" },
  { id: 16, name: "Item 16", quantity: 2, price: "$160" },
  { id: 17, name: "Item 17", quantity: 19, price: "$55" },
  { id: 18, name: "Item 18", quantity: 1, price: "$170" },
  { id: 19, name: "Item 19", quantity: 20, price: "$45" },
  { id: 20, name: "Item 20", quantity: 16, price: "$80" },
  { id: 21, name: "Item 21", quantity: 10, price: "$100" },
  { id: 22, name: "Item 22", quantity: 5, price: "$50" },
  { id: 23, name: "Item 23", quantity: 8, price: "$80" },
  { id: 24, name: "Item 24", quantity: 12, price: "$120" },
  { id: 25, name: "Item 25", quantity: 7, price: "$90" },
  { id: 26, name: "Item 26", quantity: 15, price: "$70" },
  { id: 27, name: "Item 27", quantity: 9, price: "$110" },
  { id: 28, name: "Item 28", quantity: 14, price: "$60" },
];

// Table component
const ItemTable = () => {
  const totalQuantity = items.reduce((sum, item) => sum + item.quantity, 0);
  const totalPrice = items.reduce((sum, item) => sum + parseFloat(item.price.replace("$", "")), 0);

  return (
    <View style={styles.table}>
      {/* Table Header */}
      <View style={styles.tableRow}>
        <Text style={styles.tableHeader}>ID</Text>
        <Text style={styles.tableHeader}>Name</Text>
        <Text style={styles.tableHeader}>Quantity</Text>
        <Text style={styles.tableHeader}>Price</Text>
      </View>

      {/* Table Body */}
      {items.map((item, index) => (
        <View key={item.id} style={[styles.tableRow]}>
          <Text style={styles.tableCell}>{item.id}</Text>
          <Text style={styles.tableCell}>{item.name}</Text>
          <Text style={styles.tableCell}>{item.quantity}</Text>
          <Text style={styles.tableCell}>{item.price}</Text>
        </View>
      ))}

      {/* Table Footer */}
      <View style={styles.tableRow}>
        <Text style={[styles.tableCell, { width: "50%" }]}>Total</Text>
        <Text style={styles.tableCell}>{totalQuantity}</Text>
        <Text style={styles.tableCell}>${totalPrice.toFixed(2)}</Text>
      </View>
    </View>
  );
};

// PDF document
const MyDocument = () => (
  <Document>
    <Page size="A4" style={styles.page}>
      <Text>List of Items</Text>
      <ItemTable />
    </Page>
  </Document>
);
const PdfTest = () => {
  const openPrintPreview = async () => {
    const blob = await pdf(<MyDocument />).toBlob();
    const url = URL.createObjectURL(blob);

    // Create an iframe and embed the PDF
    const iframe = document.createElement("iframe");
    iframe.style.display = "none";
    iframe.src = url;
    document.body.appendChild(iframe);

    // Wait for the PDF to load
    iframe.onload = () => {
      iframe.contentWindow?.print(); // Trigger print preview
    };
  };
  return (
    <Stack spacing={1}>
      <button onClick={openPrintPreview}>
        Print/Pdf
      </button>
      <PDFViewer style={{ height: 'calc(100vh - 200px)' }}>
        <MyDocument />
      </PDFViewer>
    </Stack>
  )
}
export default PdfTest;