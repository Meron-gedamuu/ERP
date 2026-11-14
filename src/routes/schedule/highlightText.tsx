import React from "react";
import { Box } from "@mui/material";

interface HighlightTextProps {
  text: React.ReactNode;
  query?: string | null;
}

export default function HighlightText({ text, query }: HighlightTextProps) {
  if (text == null) return null;
  if (typeof text !== "string" && typeof text !== "number") {
    return <>{text}</>;
  }

  const str = String(text);
  if (!query || !query.trim()) return <>{str}</>;

  const trimmedQuery = query.trim();
  const escaped = trimmedQuery.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const regex = new RegExp(`(${escaped})`, "gi");
  const parts = str.split(regex);

  if (parts.length <= 1) return <>{str}</>;

  return (
    <>
      {parts.map((part, index) => {
        const isMatch = part.toLowerCase() === trimmedQuery.toLowerCase();
        return isMatch ? (
          <Box
            component="mark"
            key={index}
            sx={{
              backgroundColor: "#ffe082",
              color: "inherit",
              padding: "0 2px",
              borderRadius: "2px",
              fontWeight: "inherit",
              lineHeight: "inherit",
            }}
          >
            {part}
          </Box>
        ) : (
          <React.Fragment key={index}>{part}</React.Fragment>
        );
      })}
    </>
  );
}

