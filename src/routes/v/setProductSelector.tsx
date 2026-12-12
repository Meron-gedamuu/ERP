import { Close, Search, Check, LockOutlined } from "@mui/icons-material";
import {
  Stack,
  Typography,
  IconButton,
  Box,
  Button,
  Tabs,
  Tab,
  Tooltip,
  alpha,
  useTheme,
  Grid,
} from "@mui/material";
import { useEffect, useRef, useState } from "react";
import useSmallScreen from "../../Utils/hooks/useSmallScreen";
import toast from "react-hot-toast";
import getCategories from "../../api/Warehouse/category/getCategories";
import getItemsGroupedByVolume from "../../api/Warehouse/item/getItemsGreoupdByVolume";
import getArticleVolumes from "../../api/Warehouse/item/getArticleVolumes";
import { useQuery } from "@tanstack/react-query";
import { FadingBalls } from "react-cssfx-loading";

// ─── Types ────────────────────────────────────────────────────────────────────
export interface CategoryGroup {
  id: string;
  code: string;
  component: string;
  reference: string;
  description: string;
  index: number;
  font: string | null;
  value: string | null;
  parent: string | null;
  isActive: boolean;
  color: string | null;
  remark: string | null;
  priceValue: number | null;
  orderStationMap: any[];
}

export interface VolumeProductItem {
  code: string;
  name: string;
  gslType: number;
  preference: string;
  categoryName: string;
  uom: string;
  uomDescription: string;
  isActive: boolean;
  remark: string | null;
  volume: number;
  volumeUnit: string;
  dimensionUnitPrice: number | null;
  price: number;
  totalCost?: number;
}

export interface VolumeGroup {
  volume: number;
  volumeUnit: string;
  items: VolumeProductItem[];
}

export interface ArticleVolume {
  volume: number;
  volumeUnit: string;
}

export interface SelectedProduct {
  groupId: string;
  groupDescription: string;
  itemCode: string;
  itemName: string;
  uom?: string;
  uomDescription?: string;
  volume?: number;
  volumeUnit?: string;
  price?: number;
  totalCost?: number;
  quantity: number;
}

interface SetProductSelectorProps {
  onClose: () => void;
  lineItemId?: string;
  parentItem?: string;
  user?: string;
  voucherDefn?: string;
  selectionMandatory?: boolean;
  mutuallyExclusive?: boolean;
  showGroupsInTabs?: boolean;
  providedSelectedProducts?: SelectedProduct[];
  handleSetProductSelection?: (
    lineItemId: string,
    productData: SelectedProduct[]
  ) => void;
}

// ─── Meta badge (UOM / Vol / Price) ───────────────────────────────────────────
function MetaBadge({
  label,
  value,
  selected,
}: {
  label: string;
  value: string | number;
  selected: boolean;
}) {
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
        border: `1px solid ${selected
          ? alpha(theme.palette.primary.main, 0.2)
          : alpha(theme.palette.grey[500], 0.15)
          }`,
      }}
    >
      <Typography
        component="span"
        sx={{
          fontSize: "0.65rem",
          fontWeight: 500,
          letterSpacing: "0.04em",
          textTransform: "uppercase",
          color: selected
            ? theme.palette.primary.main
            : theme.palette.text.secondary,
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
          color: selected
            ? theme.palette.primary.dark
            : theme.palette.text.primary,
          lineHeight: 1,
        }}
      >
        {value}
      </Typography>
    </Box>
  );
}

// ─── Item Card ────────────────────────────────────────────────────────────────
function ProductItemCard({
  item,
  isSelected,
  isDisabled,
  onClick,
}: {
  item: VolumeProductItem;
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
        border: `1.5px solid`,
        borderColor: isSelected ? primary : alpha(theme.palette.grey[400], 0.55),
        background: isSelected
          ? `linear-gradient(135deg, ${alpha(primary, 0.04)} 0%, ${alpha(
            primary,
            0.09
          )} 100%)`
          : "#fff",
        boxShadow: isSelected
          ? `0 0 0 3px ${alpha(primary, 0.12)}, 0 2px 8px ${alpha(
            primary,
            0.1
          )}`
          : `0 1px 3px ${alpha(theme.palette.grey[900], 0.06)}`,
        opacity: isDisabled ? 0.38 : 1,
        filter: isDisabled ? "grayscale(0.4)" : "none",
        "&:hover": isDisabled
          ? {}
          : {
            borderColor: isSelected ? primary : alpha(primary, 0.5),
            boxShadow: isSelected
              ? `0 0 0 3px ${alpha(primary, 0.18)}, 0 4px 16px ${alpha(
                primary,
                0.15
              )}`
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
          borderColor: isSelected
            ? primary
            : alpha(theme.palette.grey[400], 0.6),
          bgcolor: isSelected ? primary : "transparent",
          transition: "all 0.15s ease",
          flexShrink: 0,
        }}
      >
        {isSelected && (
          <Check sx={{ fontSize: 13, color: "#fff", strokeWidth: 2 }} />
        )}
      </Box>

      {/* ── Name ── */}
      <Typography
        sx={{
          fontSize: "0.82rem",
          fontWeight: 600,
          lineHeight: 1.35,
          pr: "30px",
          mb: 0.75,
          color: isSelected
            ? theme.palette.primary.dark
            : theme.palette.text.primary,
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
        <MetaBadge
          label="UOM"
          value={item.uomDescription || item.uom}
          selected={isSelected}
        />
        {item.volume != null && (
          <MetaBadge
            label="Vol"
            value={`${item.volume} ${item.volumeUnit ?? ""}`.trim()}
            selected={isSelected}
          />
        )}
        {item.price > 0 && (
          <MetaBadge label="Price" value={item.price} selected={isSelected} />
        )}

        {item.totalCost && item.totalCost > 0 && (
          <MetaBadge label="Cost" value={item.totalCost} selected={isSelected} />
        )}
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
      <Search
        sx={{ fontSize: 17, color: theme.palette.text.disabled, flexShrink: 0 }}
      />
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
          onClick={(e) => {
            e.stopPropagation();
            onChange("");
          }}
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

// ─── Group content (fetches volume-grouped items for a category) ──────────────
function CategoryGroupContent({
  category,
  selectedVolume,
  parentItem,
  selectedProducts,
  isGroupLocked,
  onSelect,
}: {
  category: CategoryGroup;
  selectedVolume: number;
  parentItem?: string;
  selectedProducts: SelectedProduct[];
  isGroupLocked: boolean;
  onSelect: (category: CategoryGroup, item: VolumeProductItem) => void;
}) {
  const theme = useTheme();
  const [search, setSearch] = useState("");

  const { data: volumeGroups, isLoading } = useQuery<VolumeGroup[]>({
    queryKey: ["items_grouped_by_volume", category.code, selectedVolume, parentItem],
    queryFn: () =>
      getItemsGroupedByVolume({
        category: category.code,
        volume: selectedVolume,
        parentItem,
      }),
    enabled: Boolean(category.code) && selectedVolume !== undefined && selectedVolume !== null,
  });

  const checkSelected = (groupId: string, code: string) =>
    selectedProducts.some((sp) => sp.groupId === groupId && sp.itemCode === code);

  const normalizedQuery = search.trim().toLowerCase();
  const filteredVolumeGroups = (Array.isArray(volumeGroups) ? volumeGroups : [])
    .map((vg) => ({
      ...vg,
      items: (vg.items ?? []).filter(
        (item) =>
          !normalizedQuery ||
          item.name?.toLowerCase().includes(normalizedQuery) ||
          item.code?.toLowerCase().includes(normalizedQuery) ||
          item.categoryName?.toLowerCase().includes(normalizedQuery)
      ),
    }))
    .filter((vg) => vg.items.length > 0);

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
          <LockOutlined
            sx={{ fontSize: 15, color: "warning.main", flexShrink: 0 }}
          />
          <Typography variant="caption" color="warning.dark" fontWeight={500}>
            Clear another group's selection to pick from here
          </Typography>
        </Box>
      )}

      <SearchBar
        placeholder={`Search ${category.description}…`}
        value={search}
        onChange={setSearch}
      />

      {isLoading ? (
        <Box
          sx={{
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            py: 6,
          }}
        >
          <FadingBalls color={theme.palette.primary.main} />
        </Box>
      ) : filteredVolumeGroups.length === 0 ? (
        normalizedQuery ? (
          <EmptySearch query={search} />
        ) : (
          <Box sx={{ textAlign: "center", py: 5 }}>
            <Typography variant="body2" fontWeight={600} color="text.secondary">
              No items found in {category.description}
            </Typography>
          </Box>
        )
      ) : (
        <Stack spacing={2.5}>
          {filteredVolumeGroups.map((vg, vgIdx) => {
            const volumeLabel =
              vg.volume != null
                ? `${vg.volume} ${vg.volumeUnit ?? ""}`.trim()
                : "Other";
            return (
              <Box key={`${volumeLabel}-${vgIdx}`}>
                {/* Volume section header */}
                <Stack
                  direction="row"
                  alignItems="center"
                  spacing={1}
                  sx={{ mb: 1.25 }}
                >
                  <Box
                    sx={{
                      px: 1.1,
                      py: 0.3,
                      borderRadius: "6px",
                      bgcolor: alpha(theme.palette.primary.main, 0.08),
                      border: `1px solid ${alpha(
                        theme.palette.primary.main,
                        0.18
                      )}`,
                    }}
                  >
                    <Typography
                      sx={{
                        fontSize: "0.72rem",
                        fontWeight: 700,
                        color: theme.palette.primary.dark,
                        letterSpacing: "0.02em",
                      }}
                    >
                      {volumeLabel}
                    </Typography>
                  </Box>
                  <Box
                    sx={{
                      flex: 1,
                      height: "1px",
                      bgcolor: alpha(theme.palette.grey[300], 0.8),
                    }}
                  />
                  <Typography
                    sx={{
                      fontSize: "0.68rem",
                      fontWeight: 500,
                      color: theme.palette.text.disabled,
                    }}
                  >
                    {vg.items.length} item{vg.items.length !== 1 ? "s" : ""}
                  </Typography>
                </Stack>

                <Grid container spacing={1.5}>
                  {vg.items.map((item) => {
                    const isSelected = checkSelected(category.code, item.code);
                    const isDisabled = isGroupLocked && !isSelected;
                    return (
                      <Grid item key={item.code} xs={12} sm={6}>
                        <Tooltip
                          title={
                            isDisabled
                              ? "Unlock this group by clearing the other selection first"
                              : ""
                          }
                          arrow
                          placement="top"
                        >
                          <span style={{ display: "block" }}>
                            <ProductItemCard
                              item={item}
                              isSelected={isSelected}
                              isDisabled={isDisabled}
                              onClick={() => onSelect(category, item)}
                            />
                          </span>
                        </Tooltip>
                      </Grid>
                    );
                  })}
                </Grid>
              </Box>
            );
          })}
        </Stack>
      )}
    </Box>
  );
}

// ─── Main ─────────────────────────────────────────────────────────────────────
export default function SetProductSelector(props: SetProductSelectorProps) {
  const {
    onClose,
    lineItemId = "",
    parentItem,
    user,
    voucherDefn,
    selectionMandatory,
    mutuallyExclusive,
    showGroupsInTabs = true,
    providedSelectedProducts,
    handleSetProductSelection,
  } = props;

  const theme = useTheme();
  const { smallScreen } = useSmallScreen();
  const [activeTab, setActiveTab] = useState(0);
  const [selectedVolume, setSelectedVolume] = useState<ArticleVolume | null>(null);
  const [selectedProducts, setSelectedProducts] = useState<SelectedProduct[]>(
    []
  );

  const { data: volumesData, isLoading: isVolumesLoading } = useQuery<
    ArticleVolume[]
  >({
    queryKey: ["article_volumes"],
    queryFn: () => getArticleVolumes(),
  });

  const volumes = Array.isArray(volumesData) ? volumesData : [];

  const { data: categoriesData, isLoading: isCategoriesLoading } = useQuery<
    CategoryGroup[]
  >({
    queryKey: ["product_selector_categories", user, voucherDefn],
    queryFn: () =>
      getCategories({
        component: "CoMP000000060",
        reference: "2",
        rootOnly: true,
        ...(user ? { user } : {}),
        ...(voucherDefn ? { voucherDefn } : {}),
      }),
    enabled: selectedVolume !== null,
  });

  const categories = Array.isArray(categoriesData) ? categoriesData : [];

  // ── Handlers ──────────────────────────────────────────────────────────────
  const handleProductItemSelection = (
    category: CategoryGroup,
    item: VolumeProductItem
  ) => {
    const groupId = category.code;
    setSelectedProducts((prev) => {
      const idx = prev.findIndex((sp) => sp.groupId === groupId);
      const nextItem: SelectedProduct = {
        groupId,
        groupDescription: category.description,
        itemCode: item.code,
        itemName: item.name,
        uom: item.uom,
        uomDescription: item.uomDescription,
        volume: item.volume,
        volumeUnit: item.volumeUnit,
        price: item.price,
        totalCost: item.totalCost,
        quantity: 1,
      };
      if (idx !== -1) {
        if (prev[idx].itemCode === item.code) {
          return prev.filter((_, i) => i !== idx); // toggle off
        }
        const copy = [...prev];
        copy[idx] = nextItem;
        return copy;
      }
      return [...prev, nextItem];
    });
  };

  const isGroupLocked = (groupId: string): boolean => {
    if (!mutuallyExclusive || selectedProducts.length === 0) return false;
    return !selectedProducts.some((sp) => sp.groupId === groupId);
  };

  const onSave = () => {
    if (selectedProducts.length === 0) {
      toast.error("Please select at least one product.");
      return;
    }
    if (selectedProducts.length !== categories.length && selectionMandatory) {
      const selectedGroupIds = selectedProducts.map((sp) => sp.groupId);
      const missing = categories.filter(
        (c) => !selectedGroupIds.includes(c.code)
      );
      toast.error(
        `Please select from: ${missing.map((u) => u.description).join(", ")}`
      );
      return;
    }
    handleSetProductSelection?.(lineItemId, selectedProducts);
    onClose();
  };

  // ── Effects ───────────────────────────────────────────────────────────────
  useEffect(() => {
    if (providedSelectedProducts && providedSelectedProducts.length > 0) {
      setSelectedProducts(providedSelectedProducts);
    }
  }, [providedSelectedProducts]);

  useEffect(() => {
    if (selectedVolume !== null || volumes.length === 0) return;
    const providedVol = providedSelectedProducts?.find((p) => p.volume != null)?.volume;
    if (providedVol != null) {
      const matched = volumes.find((v) => v.volume === providedVol);
      if (matched) {
        setSelectedVolume(matched);
        return;
      }
    }
    if (volumes.length === 1) {
      setSelectedVolume(volumes[0]);
    }
  }, [volumes, providedSelectedProducts, selectedVolume]);

  // ── Dims ──────────────────────────────────────────────────────────────────
  const modalH = smallScreen ? "100dvh" : 680;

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
        <Stack
          direction="row"
          alignItems="flex-start"
          justifyContent="space-between"
        >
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
              Select Products
            </Typography>
            {mutuallyExclusive && (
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
              "&:hover": {
                bgcolor: alpha(theme.palette.error.main, 0.08),
                color: "error.main",
              },
            }}
          >
            <Close sx={{ fontSize: 16 }} />
          </IconButton>
        </Stack>

        {/* Selection pills */}
        {selectedProducts.length > 0 && (
          <Stack
            direction="row"
            spacing={0.6}
            flexWrap="wrap"
            useFlexGap
            sx={{ mt: 1.25 }}
          >
            {selectedProducts.map((sp) => (
              <Box
                key={sp.groupId}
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
                  <Box
                    component="span"
                    sx={{
                      color: alpha(theme.palette.primary.dark, 0.6),
                      fontWeight: 500,
                    }}
                  >
                    {sp.groupDescription}:{" "}
                  </Box>
                  {sp.itemName}
                </Typography>
                <Box
                  onClick={() =>
                    setSelectedProducts((prev) =>
                      prev.filter((s) => s.groupId !== sp.groupId)
                    )
                  }
                  sx={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    width: 16,
                    height: 16,
                    borderRadius: "50%",
                    cursor: "pointer",
                    color: theme.palette.primary.main,
                    "&:hover": {
                      bgcolor: alpha(theme.palette.primary.main, 0.15),
                    },
                  }}
                >
                  <Close sx={{ fontSize: 10 }} />
                </Box>
              </Box>
            ))}
          </Stack>
        )}
      </Box>

      {/* ════ VOLUME BAR (when a volume is already selected) ══════════════ */}
      {selectedVolume !== null && volumes.length > 0 && (
        <Box
          sx={{
            px: 2.5,
            py: 1,
            bgcolor: "#fff",
            borderBottom: `1px solid ${alpha(theme.palette.grey[300], 0.7)}`,
            flexShrink: 0,
            display: "flex",
            alignItems: "center",
            gap: 1,
            overflowX: "auto",
          }}
        >
          <Typography
            sx={{
              fontSize: "0.7rem",
              fontWeight: 600,
              textTransform: "uppercase",
              letterSpacing: "0.04em",
              color: theme.palette.text.secondary,
              flexShrink: 0,
            }}
          >
            Volume:
          </Typography>
          <Stack direction="row" spacing={0.75} alignItems="center">
            {volumes.map((vol) => {
              const isSelected = selectedVolume.volume === vol.volume && selectedVolume.volumeUnit === vol.volumeUnit;
              const label = `${vol.volume} ${vol.volumeUnit ?? ""}`.trim();
              return (
                <Box
                  key={label}
                  onClick={() => setSelectedVolume(vol)}
                  sx={{
                    px: 1.25,
                    py: 0.4,
                    borderRadius: "8px",
                    cursor: "pointer",
                    userSelect: "none",
                    fontSize: "0.75rem",
                    fontWeight: isSelected ? 700 : 500,
                    border: `1.5px solid`,
                    borderColor: isSelected
                      ? theme.palette.primary.main
                      : alpha(theme.palette.grey[400], 0.5),
                    bgcolor: isSelected
                      ? alpha(theme.palette.primary.main, 0.1)
                      : "#fff",
                    color: isSelected
                      ? theme.palette.primary.dark
                      : theme.palette.text.secondary,
                    transition: "all 0.15s ease",
                    flexShrink: 0,
                    "&:hover": {
                      borderColor: theme.palette.primary.main,
                      color: theme.palette.primary.dark,
                    },
                  }}
                >
                  {label}
                </Box>
              );
            })}
          </Stack>
        </Box>
      )}

      {/* ════ BODY ══════════════════════════════════════════════════════════ */}
      <Box
        sx={{
          flex: 1,
          overflow: "hidden",
          display: "flex",
          flexDirection: "column",
        }}
      >
        {isVolumesLoading ? (
          <Box
            sx={{
              display: "flex",
              flex: 1,
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <FadingBalls color={theme.palette.primary.main} />
          </Box>
        ) : selectedVolume === null ? (
          /* ══ VOLUME SELECTION STEP ══════════════════════════════════════ */
          <Box sx={{ flex: 1, overflowY: "auto", px: 2.5, py: 2.5 }}>
            <Typography
              sx={{
                fontSize: "0.85rem",
                fontWeight: 700,
                color: theme.palette.text.primary,
                mb: 0.5,
              }}
            >
              Select Volume
            </Typography>
            <Typography
              sx={{
                fontSize: "0.75rem",
                color: theme.palette.text.secondary,
                mb: 2,
              }}
            >
              Choose a volume size to view available products by category
            </Typography>
            {volumes.length === 0 ? (
              <Box sx={{ textAlign: "center", py: 5 }}>
                <Typography variant="body2" fontWeight={600} color="text.secondary">
                  No volumes available
                </Typography>
              </Box>
            ) : (
              <Grid container spacing={1.5}>
                {volumes.map((vol) => {
                  const label = `${vol.volume} ${vol.volumeUnit ?? ""}`.trim();
                  return (
                    <Grid item key={label} xs={6} sm={4}>
                      <Box
                        onClick={() => setSelectedVolume(vol)}
                        sx={{
                          p: 2,
                          borderRadius: "10px",
                          border: `1.5px solid ${alpha(theme.palette.grey[400], 0.55)}`,
                          bgcolor: "#fff",
                          cursor: "pointer",
                          textAlign: "center",
                          transition: "all 0.16s cubic-bezier(0.4, 0, 0.2, 1)",
                          boxShadow: `0 1px 3px ${alpha(theme.palette.grey[900], 0.06)}`,
                          "&:hover": {
                            borderColor: theme.palette.primary.main,
                            bgcolor: alpha(theme.palette.primary.main, 0.04),
                            boxShadow: `0 4px 16px ${alpha(theme.palette.grey[900], 0.1)}`,
                            transform: "translateY(-2px)",
                          },
                        }}
                      >
                        <Typography
                          sx={{
                            fontSize: "1.05rem",
                            fontWeight: 700,
                            color: theme.palette.primary.dark,
                          }}
                        >
                          {vol.volume}
                        </Typography>
                        {vol.volumeUnit && (
                          <Typography
                            sx={{
                              fontSize: "0.72rem",
                              fontWeight: 600,
                              color: theme.palette.text.secondary,
                              textTransform: "uppercase",
                              letterSpacing: "0.04em",
                            }}
                          >
                            {vol.volumeUnit}
                          </Typography>
                        )}
                      </Box>
                    </Grid>
                  );
                })}
              </Grid>
            )}
          </Box>
        ) : isCategoriesLoading ? (
          <Box
            sx={{
              display: "flex",
              flex: 1,
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <FadingBalls color={theme.palette.primary.main} />
          </Box>
        ) : showGroupsInTabs ? (
          /* ══ TAB MODE ═══════════════════════════════════════════════════ */
          <Box
            sx={{
              display: "flex",
              flexDirection: "column",
              flex: 1,
              overflow: "hidden",
            }}
          >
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
                {categories.map((category) => {
                  const hasSelection = selectedProducts.some(
                    (sp) => sp.groupId === category.code
                  );
                  const locked = isGroupLocked(category.code);
                  return (
                    <Tab
                      key={category.id}
                      disableRipple
                      label={
                        <Stack direction="row" alignItems="center" spacing={0.6}>
                          <span>{category.description}</span>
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
                            <LockOutlined
                              sx={{ fontSize: 12, color: "text.disabled" }}
                            />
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
              {categories.map((category, idx) => (
                <Box key={category.id} hidden={activeTab !== idx}>
                  {activeTab === idx && (
                    <CategoryGroupContent
                      category={category}
                      selectedVolume={selectedVolume.volume}
                      parentItem={parentItem}
                      selectedProducts={selectedProducts}
                      isGroupLocked={isGroupLocked(category.code)}
                      onSelect={handleProductItemSelection}
                    />
                  )}
                </Box>
              ))}
            </Box>
          </Box>
        ) : (
          /* ══ STACKED MODE ═══════════════════════════════════════════════ */
          <Box sx={{ flex: 1, overflowY: "auto", px: 2, py: 2 }}>
            {categories.map((category) => {
              const groupHasSelection = selectedProducts.some(
                (sp) => sp.groupId === category.code
              );
              const locked = isGroupLocked(category.code);
              return (
                <Box
                  key={category.id}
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
                      borderBottom: `1px solid ${alpha(
                        theme.palette.grey[200],
                        0.8
                      )}`,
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
                        color: groupHasSelection
                          ? theme.palette.primary.dark
                          : theme.palette.text.secondary,
                      }}
                    >
                      {category.description}
                    </Typography>
                    {locked && (
                      <Stack direction="row" alignItems="center" spacing={0.4}>
                        <LockOutlined
                          sx={{ fontSize: 13, color: "text.disabled" }}
                        />
                        <Typography
                          sx={{ fontSize: "0.68rem", color: "text.disabled" }}
                        >
                          Locked
                        </Typography>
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
                        <Typography
                          sx={{
                            fontSize: "0.68rem",
                            fontWeight: 600,
                            color: "success.dark",
                          }}
                        >
                          Selected
                        </Typography>
                      </Box>
                    )}
                  </Box>

                  {/* Group content */}
                  <Box sx={{ p: 2 }}>
                    <CategoryGroupContent
                      category={category}
                      selectedVolume={selectedVolume.volume}
                      parentItem={parentItem}
                      selectedProducts={selectedProducts}
                      isGroupLocked={locked}
                      onSelect={handleProductItemSelection}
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
            color:
              selectedProducts.length > 0
                ? theme.palette.text.secondary
                : theme.palette.text.disabled,
            fontWeight: 500,
          }}
        >
          {selectedProducts.length === 0
            ? "No selection yet"
            : `${selectedProducts.length} group${selectedProducts.length !== 1 ? "s" : ""
            } selected`}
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
