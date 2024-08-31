import React, { useState } from 'react';
import { Page, Text, View, Document, StyleSheet } from '@react-pdf/renderer';
import { PDFViewer } from '@react-pdf/renderer';
import { Box, Stack } from '@mui/material';
// Create styles
const styles = StyleSheet.create({
  page: {
    flexDirection: 'row',
    backgroundColor: '#E4E4E4'
  },
  section: {
    margin: 10,
    padding: 10,
    flexGrow: 1
  }
});

// Create Document Component
const MyDocument = () => (
  <Document>
    <Page size="A4" style={styles.page}>
      <View style={styles.section}>
        <Text>Section #1</Text>
      </View>
      <View style={styles.section}>
        <Text>Section #2</Text>
      </View>
    </Page>
  </Document>
);
export default function Pdftest(){
    const [previewPdf,setPreviewPdf] = useState(false)
    return (
      <Stack
      spacing={1}
      >
       <button
        onClick={()=>setPreviewPdf(true)}
        >
            Preview Pdf
        </button>
        {
            previewPdf && (
               <Box
               sx={{
                width:'100%',
                height:'100%'
               }}
               >
                 <PDFViewer>
                    <MyDocument/>
                </PDFViewer>
               </Box>
            )
        }
      </Stack>
    )
}