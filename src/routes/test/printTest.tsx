import React, { useRef } from 'react';
import ReactToPrint from 'react-to-print';
import styled from '@emotion/styled';

const PrintContainer = styled.div`
  @media print {
    display: flex;
    flex-direction: column;
    min-height: 100vh;
  }
`;

const Content = styled.div`
  flex: 1; // Takes up the available vertical space
`;

const PrintFooter = styled.footer`
  display: none;

  @media print {
    display: block;
    margin-top: auto; // Pushes it to bottom of container
    padding: 1rem;
    text-align: center;
    border-top: 1px solid #ccc;
    background: white;
  }
`;

export const MyPrintableComponent = () => {
  const componentRef = useRef(null);

  return (
    <>
      <ReactToPrint
        trigger={() => <button>Print</button>}
        content={() => componentRef.current}
      />
      <PrintContainer ref={componentRef}>
        <Content>
          {/* Your printable content goes here */}
          <h1>My Printable Content</h1>
          <p>This is the content that will be printed.</p>
        </Content>
        <PrintFooter>
          This is the footer - only shown at the end of the last printed page.
        </PrintFooter>
      </PrintContainer>
    </>
  );
};
