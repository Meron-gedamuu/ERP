import { Close, Search, Check, LockOutlined } from "@mui/icons-material";
import {
  Stack, Typography, IconButton, Box, Button, Tabs, Tab,
  Tooltip, alpha, useTheme, Grid
} from "@mui/material";
import { useEffect, useRef, useState } from "react";
import useSmallScreen from "../../Utils/hooks/useSmallScreen";
import toast from "react-hot-toast";
import getItemDetailForDocument from "../../api/Warehouse/item/getItemDetailForDocument";
import { useQuery } from "@tanstack/react-query";
import { FadingBalls } from "react-cssfx-loading";
import { randomId } from "@mui/x-data-grid-generator";
import SetProductSelector from "./setProductSelector";

// ─── Types ────────────────────────────────────────────────────────────────────
interface VariantItem {
  id: number;
  code: string;
  name: string;
  uom: string;
  quantity: number;
}
interface VariantGroup {
  id: number;
  description: string;
  items: VariantItem[];
}
interface SelectedVariant {
  groupId: string;
  groupDescription: string;
  itemCode: string;
  itemName: string;
  quantity: number;
}
interface SetVariantSelectorProps {
  onClose: () => void;
  dId?: string;
  itemCode?: string;
  variantSelectionMandatory?: boolean;
  variantsAreMutualyExclusive?: boolean;
  showVariantsGroupsInTabs?: boolean;
  associatedProductsMandatory?: boolean;
  variantData?: VariantGroup[];
  providedSelectedVariants: {
    groupId: string;
    itemCode: string;
    groupDescription: string;
    itemName: string;
    quantity: number;
  }[];
  lineItemId: string;
  handleSetVariantItemSelection: (
    lineItemId: string,
    variantData: {
      groupId: string;
      itemCode: string;
      quantity: number;
      itemName: string;
      groupDescription: string;
    }[]
  ) => void;
}

// ─── Meta badge (Qty / UOM) ───────────────────────────────────────────────────
function MetaBadge({ label, value, selected }: { label: string; value: string | number; selected: boolean }) {
  const theme = useTheme();
  return (
    <Box
      sx={{
        display: "inline-flex",
        alignItems: "center",
        gap: 0.4,
        px: 1,
        py: 0.25,
        borderRadius: 1,
        bgcolor: selected
          ? alpha(theme.palette.primary.main, 0.12)
          : alpha(theme.palette.grey[500], 0.08),
        border: `1px solid ${selected ? alpha(theme.palette.primary.main, 0.2) : alpha(theme.palette.grey[500], 0.15)}`,
      }}
    >
      <Typography
        component="span"
        sx={{
          fontSize: "0.65rem",
          fontWeight: 500,
          letterSpacing: "0.04em",
          textTransform: "uppercase",
          color: selected ? theme.palette.primary.main : theme.palette.text.secondary,
          lineHeight: 1,
        }}
      >
        {label}
      </Typography>
      <Typography
        component="span"
        sx={{
          fontSize: "0.72rem",
          fontWeight: 700,
          color: selected ? theme.palette.primary.dark : theme.palette.text.primary,
          lineHeight: 1,
        }}
      >
        {value}
      </Typography>
    </Box>
  );
}

// ─── Item Card ────────────────────────────────────────────────────────────────
function VariantItemCard({
  item,
  isSelected,
  isDisabled,
  onClick,
}: {
  item: VariantItem;
  isSelected: boolean;
  isDisabled: boolean;
  onClick: () => void;
}) {
  const theme = useTheme();
  const primary = theme.palette.primary.main;

  return (
    <Box
      onClick={isDisabled ? undefined : onClick}
      sx={{
        position: "relative",
        p: "14px 16px",
        borderRadius: "8px",
        cursor: isDisabled ? "not-allowed" : "pointer",
        userSelect: "none",
        transition: "all 0.16s cubic-bezier(0.4, 0, 0.2, 1)",
        // border
        border: `1.5px solid`,
        borderColor: isSelected ? primary : alpha(theme.palette.grey[400], 0.55),
        // background
        background: isSelected
          ? `linear-gradient(135deg, ${alpha(primary, 0.04)} 0%, ${alpha(primary, 0.09)} 100%)`
          : "#fff",
        // shadow
        boxShadow: isSelected
          ? `0 0 0 3px ${alpha(primary, 0.12)}, 0 2px 8px ${alpha(primary, 0.1)}`
          : `0 1px 3px ${alpha(theme.palette.grey[900], 0.06)}`,
        opacity: isDisabled ? 0.38 : 1,
        filter: isDisabled ? "grayscale(0.4)" : "none",
        "&:hover": isDisabled
          ? {}
          : {
            borderColor: isSelected ? primary : alpha(primary, 0.5),
            boxShadow: isSelected
              ? `0 0 0 3px ${alpha(primary, 0.18)}, 0 4px 16px ${alpha(primary, 0.15)}`
              : `0 4px 16px ${alpha(theme.palette.grey[900], 0.1)}`,
            transform: "translateY(-2px)",
          },
      }}
    >
      {/* ── Checkmark ── */}
      <Box
        sx={{
          position: "absolute",
          top: 10,
          right: 10,
          width: 22,
          height: 22,
          borderRadius: "50%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          border: `2px solid`,
          borderColor: isSelected ? primary : alpha(theme.palette.grey[400], 0.6),
          bgcolor: isSelected ? primary : "transparent",
          transition: "all 0.15s ease",
          flexShrink: 0,
        }}
      >
        {isSelected && <Check sx={{ fontSize: 13, color: "#fff", strokeWidth: 2 }} />}
      </Box>

      {/* ── Name ── */}
      <Typography
        sx={{
          fontSize: "0.82rem",
          fontWeight: 600,
          lineHeight: 1.35,
          pr: "30px",
          mb: 1,
          color: isSelected ? theme.palette.primary.dark : theme.palette.text.primary,
          letterSpacing: "-0.01em",
        }}
      >
        {item.name}
      </Typography>

      {/* ── Code ── */}
      <Typography
        sx={{
          fontSize: "0.68rem",
          fontWeight: 500,
          color: isSelected ? alpha(primary, 0.7) : theme.palette.text.disabled,
          fontFamily: "monospace",
          letterSpacing: "0.03em",
          mb: 1,
        }}
      >
        {item.code}
      </Typography>

      {/* ── Meta badges ── */}
      <Stack direction="row" spacing={0.6} flexWrap="wrap" useFlexGap>
        <MetaBadge label="Qty" value={item.quantity} selected={isSelected} />
        <MetaBadge label="UOM" value={item.uom} selected={isSelected} />
      </Stack>
    </Box>
  );
}

// ─── Search bar ───────────────────────────────────────────────────────────────
function SearchBar({
  placeholder,
  value,
  onChange,
}: {
  placeholder: string;
  value: string;
  onChange: (v: string) => void;
}) {
  const theme = useTheme();
  const ref = useRef<HTMLInputElement>(null);
  return (
    <Box
      sx={{
        display: "flex",
        alignItems: "center",
        gap: 1,
        px: 1.5,
        py: 0.75,
        borderRadius: "10px",
        border: `1.5px solid ${alpha(theme.palette.grey[400], 0.4)}`,
        bgcolor: "#fff",
        mb: 2,
        transition: "border-color 0.15s, box-shadow 0.15s",
        "&:focus-within": {
          borderColor: theme.palette.primary.main,
          boxShadow: `0 0 0 3px ${alpha(theme.palette.primary.main, 0.1)}`,
        },
      }}
      onClick={() => ref.current?.focus()}
    >
      <Search sx={{ fontSize: 17, color: theme.palette.text.disabled, flexShrink: 0 }} />
      <input
        ref={ref}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        style={{
          border: "none",
          outline: "none",
          background: "transparent",
          fontSize: "0.82rem",
          width: "100%",
          color: theme.palette.text.primary,
          fontFamily: "inherit",
        }}
      />
      {value && (
        <Box
          onClick={(e) => { e.stopPropagation(); onChange(""); }}
          sx={{
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            width: 18,
            height: 18,
            borderRadius: "50%",
            bgcolor: alpha(theme.palette.grey[500], 0.15),
            cursor: "pointer",
            flexShrink: 0,
            "&:hover": { bgcolor: alpha(theme.palette.grey[500], 0.3) },
          }}
        >
          <Close sx={{ fontSize: 11, color: theme.palette.text.secondary }} />
        </Box>
      )}
    </Box>
  );
}

// ─── Empty state ─────────────────────────────────────────────────────────────
function EmptySearch({ query }: { query: string }) {
  return (
    <Box sx={{ textAlign: "center", py: 5 }}>
      <Typography sx={{ fontSize: "1.6rem", mb: 0.5 }}>🔍</Typography>
      <Typography variant="body2" fontWeight={600} color="text.primary">
        No results for "{query}"
      </Typography>
      <Typography variant="caption" color="text.secondary">
        Try a different name or item code
      </Typography>
    </Box>
  );
}

// ─── Group content ────────────────────────────────────────────────────────────
function GroupContent({
  variant,
  selectedVariants,
  isGroupLocked,
  onSelect,
}: {
  variant: VariantGroup;
  selectedVariants: SelectedVariant[];
  isGroupLocked: boolean;
  onSelect: (groupId: string, itemCode: string, quantity: number, groupDescription: string, itemName: string) => void;
}) {
  const theme = useTheme();
  const [search, setSearch] = useState("");

  const checkSelected = (groupId: string, code: string) =>
    selectedVariants.some((sv) => sv.groupId === groupId && sv.itemCode === code);

  const filtered = variant.items.filter(
    (item) =>
      item.name.toLowerCase().includes(search.toLowerCase()) ||
      item.code.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <Box>
      {/* Locked banner */}
      {isGroupLocked && (
        <Box
          sx={{
            display: "flex",
            alignItems: "center",
            gap: 1,
            px: 1.5,
            py: 1,
            mb: 1.5,
            borderRadius: "10px",
            bgcolor: alpha(theme.palette.warning.main, 0.07),
            border: `1px solid ${alpha(theme.palette.warning.main, 0.25)}`,
          }}
        >
          <LockOutlined sx={{ fontSize: 15, color: "warning.main", flexShrink: 0 }} />
          <Typography variant="caption" color="warning.dark" fontWeight={500}>
            Clear another group's selection to pick from here
          </Typography>
        </Box>
      )}

      <SearchBar
        placeholder={`Search ${variant.description}…`}
        value={search}
        onChange={setSearch}
      />

      {filtered.length === 0 ? (
        <EmptySearch query={search} />
      ) : (
        <Grid container spacing={1.5}>
          {filtered.map((item) => {
            const isSelected = checkSelected(variant.id.toString(), item.code);
            const isDisabled = isGroupLocked && !isSelected;
            return (
              <Grid item key={item.id} xs={12} sm={6}>
                <Tooltip
                  title={isDisabled ? "Unlock this group by clearing the other selection first" : ""}
                  arrow
                  placement="top"
                >
                  <span style={{ display: "block" }}>
                    <VariantItemCard
                      item={item}
                      isSelected={isSelected}
                      isDisabled={isDisabled}
                      onClick={() =>
                        onSelect(variant.id.toString(), item.code, item.quantity, variant.description, item.name)
                      }
                    />
                  </span>
                </Tooltip>
              </Grid>
            );
          })}
        </Grid>
      )}
    </Box>
  );
}

// ─── Main ─────────────────────────────────────────────────────────────────────
export default function SetVariantSelector(props: SetVariantSelectorProps) {
  const {
    onClose, lineItemId, variantData, handleSetVariantItemSelection,
    providedSelectedVariants, itemCode, dId,
    variantSelectionMandatory, variantsAreMutualyExclusive, showVariantsGroupsInTabs = false,
    associatedProductsMandatory = false,
  } = props;

  const [itemVariants, setItemVariants] = useState<VariantGroup[]>([]);
  const theme = useTheme();
  const { smallScreen } = useSmallScreen();
  const [activeTab, setActiveTab] = useState(0);
  const [selectedVariants, setSelectedVariants] = useState<SelectedVariant[]>([]);

  const { data: itemDetails, isLoading } = useQuery({
    queryKey: ["multiple_item_details", itemCode],
    queryFn: () => getItemDetailForDocument({ itemCodes: itemCode, documentDef: dId as string }),
    enabled: Boolean(itemCode) && Boolean(dId) && !associatedProductsMandatory,
  });

  // ── Handlers ──────────────────────────────────────────────────────────────
  const handleVariantItemSelection = (groupId: string, code: string, quantity: number, groupDescription: string, itemName: string) => {
    setSelectedVariants((prev) => {
      const idx = prev.findIndex((sv) => sv.groupId === groupId);
      if (idx !== -1) {
        if (prev[idx].itemCode === code) return prev.filter((_, i) => i !== idx); // toggle off
        const copy = [...prev];
        copy[idx] = { groupId, itemCode: code, quantity, groupDescription, itemName };
        return copy;
      }
      return [...prev, { groupId, itemCode: code, quantity, groupDescription, itemName }];
    });
  };

  const isGroupLocked = (groupId: string): boolean => {
    if (!variantsAreMutualyExclusive || selectedVariants.length === 0) return false;
    return !selectedVariants.some((sv) => sv.groupId === groupId);
  };

  const onSave = () => {
    if (selectedVariants.length === 0) {
      toast.error("Please select at least one variant item.");
      return;
    }
    if (selectedVariants.length !== itemVariants.length && variantSelectionMandatory) {
      const selectedGroupIds = selectedVariants.map((sv) => sv.groupId);
      const missing = itemVariants.filter((v) => !selectedGroupIds.includes(`${v.id}`));
      toast.error(`Please select from: ${missing.map((u) => u.description).join(", ")}`);
      return;
    }
    handleSetVariantItemSelection(lineItemId, selectedVariants);
    onClose();
  };

  // ── Effects ───────────────────────────────────────────────────────────────
  useEffect(() => {
    if (providedSelectedVariants?.length > 0) setSelectedVariants(providedSelectedVariants);
  }, [providedSelectedVariants]);

  useEffect(() => {
    if (variantData) setItemVariants(variantData);
  }, [variantData]);

  useEffect(() => {
    if (Array.isArray(itemDetails) && itemDetails.length > 0 && !variantData) {
      const variation = itemDetails[0]?.article_info?.package?.variation;
      if (Array.isArray(variation) && variation.length > 0) {
        setItemVariants(variation.map((iv: any) => ({
          id: iv.id,
          description: iv.description,
          items: iv.items.map((i: any) => ({ id: randomId(), code: i.code, name: i.name, uom: i.uom, quantity: i.quantity })),
        })));
      }
    }
  }, [itemDetails, variantData]);

  // ── Dims ──────────────────────────────────────────────────────────────────
  const modalH = smallScreen ? "100dvh" : 680;

  if (associatedProductsMandatory) {
    return (
      <SetProductSelector
        onClose={onClose}
        lineItemId={lineItemId}
        parentItem={itemCode}
        selectionMandatory={variantSelectionMandatory}
        mutuallyExclusive={variantsAreMutualyExclusive}
        showGroupsInTabs={true}
        providedSelectedProducts={providedSelectedVariants}
        handleSetProductSelection={handleSetVariantItemSelection}
      />
    );
  }

  return (
    <Box
      sx={{
        position: "relative",
        display: "flex",
        flexDirection: "column",
        height: modalH,
        bgcolor: "#F7F8FA",
        overflow: "hidden",
      }}
    >
      {/* ════ HEADER ════════════════════════════════════════════════════════ */}
      <Box
        sx={{
          px: 2.5,
          pt: 2.25,
          pb: 1.5,
          bgcolor: "#fff",
          borderBottom: `1px solid ${alpha(theme.palette.grey[300], 0.7)}`,
          flexShrink: 0,
        }}
      >
        {/* Title row */}
        <Stack direction="row" alignItems="flex-start" justifyContent="space-between">
          <Box>
            <Typography
              sx={{
                fontSize: "1rem",
                fontWeight: 700,
                letterSpacing: "-0.02em",
                color: theme.palette.text.primary,
                lineHeight: 1.3,
              }}
            >
              Select Variant Items
            </Typography>
            {variantsAreMutualyExclusive && (
              <Typography
                sx={{
                  fontSize: "0.72rem",
                  color: theme.palette.text.secondary,
                  mt: 0.2,
                  display: "flex",
                  alignItems: "center",
                  gap: 0.4,
                }}
              >
                <LockOutlined sx={{ fontSize: 11 }} />
                Only one group can be selected at a time
              </Typography>
            )}
          </Box>
          <IconButton
            onClick={onClose}
            size="small"
            sx={{
              mt: -0.25,
              width: 28,
              height: 28,
              color: theme.palette.text.secondary,
              borderRadius: "8px",
              "&:hover": { bgcolor: alpha(theme.palette.error.main, 0.08), color: "error.main" },
            }}
          >
            <Close sx={{ fontSize: 16 }} />
          </IconButton>
        </Stack>

        {/* Selection pills */}
        {selectedVariants.length > 0 && (
          <Stack direction="row" spacing={0.6} flexWrap="wrap" useFlexGap sx={{ mt: 1.25 }}>
            {selectedVariants.map((sv) => (
              <Box
                key={sv.groupId}
                sx={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: 0.5,
                  pl: 1.1,
                  pr: 0.5,
                  py: 0.3,
                  borderRadius: "20px",
                  bgcolor: alpha(theme.palette.primary.main, 0.1),
                  border: `1px solid ${alpha(theme.palette.primary.main, 0.2)}`,
                }}
              >
                <Typography
                  sx={{
                    fontSize: "0.7rem",
                    fontWeight: 600,
                    color: theme.palette.primary.dark,
                    maxWidth: 180,
                    overflow: "hidden",
                    textOverflow: "ellipsis",
                    whiteSpace: "nowrap",
                  }}
                >
                  <Box component="span" sx={{ color: alpha(theme.palette.primary.dark, 0.6), fontWeight: 500 }}>
                    {sv.groupDescription}:{" "}
                  </Box>
                  {sv.itemName}
                </Typography>
                <Box
                  onClick={() => setSelectedVariants((prev) => prev.filter((s) => s.groupId !== sv.groupId))}
                  sx={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    width: 16,
                    height: 16,
                    borderRadius: "50%",
                    cursor: "pointer",
                    color: theme.palette.primary.main,
                    "&:hover": { bgcolor: alpha(theme.palette.primary.main, 0.15) },
                  }}
                >
                  <Close sx={{ fontSize: 10 }} />
                </Box>
              </Box>
            ))}
          </Stack>
        )}
      </Box>

      {/* ════ BODY ══════════════════════════════════════════════════════════ */}
      <Box sx={{ flex: 1, overflow: "hidden", display: "flex", flexDirection: "column" }}>
        {isLoading ? (
          <Box sx={{ display: "flex", flex: 1, alignItems: "center", justifyContent: "center" }}>
            <FadingBalls color={theme.palette.primary.main} />
          </Box>

        ) : showVariantsGroupsInTabs ? (
          /* ══ TAB MODE ═══════════════════════════════════════════════════ */
          <Box sx={{ display: "flex", flexDirection: "column", flex: 1, overflow: "hidden" }}>
            {/* Tab bar */}
            <Box
              sx={{
                px: 2,
                bgcolor: "#fff",
                borderBottom: `1px solid ${alpha(theme.palette.grey[300], 0.7)}`,
                flexShrink: 0,
              }}
            >
              <Tabs
                value={activeTab}
                onChange={(_, v) => setActiveTab(v)}
                variant="scrollable"
                scrollButtons="auto"
                TabIndicatorProps={{
                  style: {
                    height: 2.5,
                    borderRadius: "2px 2px 0 0",
                  },
                }}
                sx={{
                  minHeight: 40,
                  "& .MuiTab-root": {
                    textTransform: "none",
                    minHeight: 40,
                    fontSize: "0.78rem",
                    fontWeight: 500,
                    px: 1.5,
                    color: theme.palette.text.secondary,
                    "&.Mui-selected": {
                      color: theme.palette.primary.main,
                      fontWeight: 600,
                    },
                  },
                }}
              >
                {itemVariants.map((variant) => {
                  const hasSelection = selectedVariants.some((sv) => sv.groupId === variant.id.toString());
                  const locked = isGroupLocked(variant.id.toString());
                  return (
                    <Tab
                      key={variant.id}
                      disableRipple
                      label={
                        <Stack direction="row" alignItems="center" spacing={0.6}>
                          <span>{variant.description}</span>
                          {hasSelection && (
                            <Box
                              sx={{
                                width: 16,
                                height: 16,
                                borderRadius: "50%",
                                bgcolor: theme.palette.primary.main,
                                display: "flex",
                                alignItems: "center",
                                justifyContent: "center",
                                flexShrink: 0,
                              }}
                            >
                              <Check sx={{ fontSize: 10, color: "#fff" }} />
                            </Box>
                          )}
                          {locked && !hasSelection && (
                            <LockOutlined sx={{ fontSize: 12, color: "text.disabled" }} />
                          )}
                        </Stack>
                      }
                    />
                  );
                })}
              </Tabs>
            </Box>

            {/* Tab panels */}
            <Box sx={{ flex: 1, overflowY: "auto", px: 2, py: 2 }}>
              {itemVariants.map((variant, idx) => (
                <Box key={variant.id} hidden={activeTab !== idx}>
                  {activeTab === idx && (
                    <GroupContent
                      variant={variant}
                      selectedVariants={selectedVariants}
                      isGroupLocked={isGroupLocked(variant.id.toString())}
                      onSelect={handleVariantItemSelection}
                    />
                  )}
                </Box>
              ))}
            </Box>
          </Box>

        ) : (
          /* ══ STACKED MODE ═══════════════════════════════════════════════ */
          <Box sx={{ flex: 1, overflowY: "auto", px: 2, py: 2 }}>
            {itemVariants.map((variant) => {
              const groupHasSelection = selectedVariants.some((sv) => sv.groupId === variant.id.toString());
              const locked = isGroupLocked(variant.id.toString());
              return (
                <Box
                  key={variant.id}
                  sx={{
                    mb: 2,
                    borderRadius: "14px",
                    border: `1.5px solid`,
                    borderColor: groupHasSelection
                      ? alpha(theme.palette.primary.main, 0.35)
                      : alpha(theme.palette.grey[300], 0.8),
                    bgcolor: "#fff",
                    overflow: "hidden",
                    transition: "border-color 0.2s",
                  }}
                >
                  {/* Group header */}
                  <Box
                    sx={{
                      px: 2,
                      py: 1.25,
                      bgcolor: groupHasSelection
                        ? alpha(theme.palette.primary.main, 0.04)
                        : alpha(theme.palette.grey[100], 0.8),
                      borderBottom: `1px solid ${alpha(theme.palette.grey[200], 0.8)}`,
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "space-between",
                    }}
                  >
                    <Typography
                      sx={{
                        fontSize: "0.78rem",
                        fontWeight: 700,
                        letterSpacing: "0.04em",
                        textTransform: "uppercase",
                        color: groupHasSelection ? theme.palette.primary.dark : theme.palette.text.secondary,
                      }}
                    >
                      {variant.description}
                    </Typography>
                    {locked && (
                      <Stack direction="row" alignItems="center" spacing={0.4}>
                        <LockOutlined sx={{ fontSize: 13, color: "text.disabled" }} />
                        <Typography sx={{ fontSize: "0.68rem", color: "text.disabled" }}>Locked</Typography>
                      </Stack>
                    )}
                    {groupHasSelection && (
                      <Box
                        sx={{
                          display: "inline-flex",
                          alignItems: "center",
                          gap: 0.4,
                          px: 0.8,
                          py: 0.2,
                          borderRadius: "6px",
                          bgcolor: alpha(theme.palette.success.main, 0.1),
                        }}
                      >
                        <Check sx={{ fontSize: 11, color: "success.main" }} />
                        <Typography sx={{ fontSize: "0.68rem", fontWeight: 600, color: "success.dark" }}>
                          Selected
                        </Typography>
                      </Box>
                    )}
                  </Box>

                  {/* Group content */}
                  <Box sx={{ p: 2 }}>
                    <GroupContent
                      variant={variant}
                      selectedVariants={selectedVariants}
                      isGroupLocked={locked}
                      onSelect={handleVariantItemSelection}
                    />
                  </Box>
                </Box>
              );
            })}
          </Box>
        )}
      </Box>

      {/* ════ FOOTER ════════════════════════════════════════════════════════ */}
      <Box
        sx={{
          px: 2.5,
          py: 1.25,
          bgcolor: "#fff",
          borderTop: `1px solid ${alpha(theme.palette.grey[300], 0.7)}`,
          flexShrink: 0,
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
        }}
      >
        <Typography
          sx={{
            fontSize: "0.72rem",
            color: selectedVariants.length > 0 ? theme.palette.text.secondary : theme.palette.text.disabled,
            fontWeight: 500,
          }}
        >
          {selectedVariants.length === 0
            ? "No selection yet"
            : `${selectedVariants.length} group${selectedVariants.length !== 1 ? "s" : ""} selected`}
        </Typography>
        <Stack direction="row" spacing={1} alignItems="center">
          <Button
            variant="text"
            size="small"
            onClick={onClose}
            disableRipple
            sx={{
              textTransform: "none",
              fontSize: "0.78rem",
              fontWeight: 500,
              color: theme.palette.text.secondary,
              px: 1.5,
              borderRadius: "8px",
              "&:hover": { bgcolor: alpha(theme.palette.grey[500], 0.08) },
            }}
          >
            Cancel
          </Button>
          <Button
            variant="contained"
            size="small"
            onClick={onSave}
            disableElevation
            disableRipple
            sx={{
              textTransform: "none",
              fontSize: "0.78rem",
              fontWeight: 600,
              px: 2,
              py: 0.65,
              borderRadius: "8px",
              letterSpacing: "-0.01em",
              bgcolor: theme.palette.primary.main,
              "&:hover": { bgcolor: theme.palette.primary.dark },
            }}
          >
            Save Selection
          </Button>
        </Stack>
      </Box>
    </Box>
  );
}
