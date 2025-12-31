import {useEffect, useState } from "react";
import {
  Autocomplete,
  Box,
  Button,
  Divider,
  IconButton,
  Stack,
  TextField,
  Typography,
  useTheme,
  FormControlLabel,
  Switch,
} from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";
import AddIcon from "@mui/icons-material/Add";
import match from "autosuggest-highlight/match";
import parse from "autosuggest-highlight/parse";
import toast from "react-hot-toast";
import { ItemOption, SubstituteRow } from ".";
interface SubstituteFormValues {
    items: ItemOption[];
    remark: string;
    twoWay: boolean;
  }
export default function SubstituteForm(props: {
    items: any[];
    loadingItems: boolean;
    mode: "CREATE" | "EDIT";
    rowToEdit: SubstituteRow | null;
    onSubmit: (values: SubstituteFormValues) => void;
    onClose: () => void;
    saving: boolean;
  }) {
    const {
      items,
      loadingItems,
      mode,
      rowToEdit,
      onSubmit,
      onClose,
      saving,
    } = props;
    const [currentItem, setCurrentItem] = useState<ItemOption | null>(null);
    const [itemInput, setItemInput] = useState("");
    const [selectedItems, setSelectedItems] = useState<ItemOption[]>([]);
    const [remark, setRemark] = useState("");
    const [twoWay, setTwoWay] = useState(false);
    const theme = useTheme();
    useEffect(() => {
      if (!rowToEdit) {
        setCurrentItem(null);
        setSelectedItems([]);
        setRemark("");
        setTwoWay(false);
        return;
      }
      const matchItem =
        items?.find(
          (opt: any) =>
            opt?.ArticleCode === rowToEdit?.substitute ||
            opt?.ArticleCode === rowToEdit?.substituteCode,
        ) || null;
      setSelectedItems(matchItem ? [matchItem] : []);
      setCurrentItem(null);
      setRemark(rowToEdit?.remark || "");
      setTwoWay(
        Boolean(
          (rowToEdit as any)?.reciprocal ||
            (rowToEdit as any)?.twoWay ||
            (rowToEdit as any)?.twoWaySubstitution,
        ),
      );
    }, [items, rowToEdit]);
  
    const canAddMore = mode === "CREATE" || selectedItems.length === 0;
  
    const handleAddItem = () => {
      const selected =
        currentItem ||
        items?.find(
          (opt: any) =>
            opt?.ArticleCode?.toLowerCase() === itemInput?.toLowerCase(),
        );
      const code =
        selected?.ArticleCode || (selected as any)?.article || (selected as any)?.code;
      if (!selected || !code) {
        toast.error("Please pick a valid item to add");
        return;
      }
      const alreadyAdded = selectedItems.some(
        (itm) =>
          itm?.ArticleCode === code ||
          (itm as any)?.article === code ||
          (itm as any)?.code === code,
      );
      if (alreadyAdded) {
        toast.error("Item already added to the list");
        return;
      }
      if (!canAddMore) {
        toast.error("You can update only one substitute at a time");
        return;
      }
      setSelectedItems((prev) => [...prev, selected]);
      setCurrentItem(null);
      setItemInput("");
    };
  
    const handleRemoveItem = (code: string) => {
      setSelectedItems((prev) =>
        prev.filter(
          (itm) =>
            itm?.ArticleCode !== code &&
            (itm as any)?.article !== code &&
            (itm as any)?.code !== code,
        ),
      );
    };
  
    const handleSubmit = () => {
      if (!selectedItems.length) {
        toast.error("Please add at least one substitute item");
        return;
      }
      onSubmit({
        items: selectedItems,
        remark,
        twoWay,
      });
    };
  
    return (
      <Stack spacing={1}>
        <Divider />
        <Stack direction="row" spacing={1} alignItems="center">
          <Box sx={{ flexGrow: 1 }}>
            <Autocomplete
              loading={loadingItems}
              value={currentItem}
              onChange={(event: any, newValue: any) => {
                setCurrentItem(newValue);
              }}
              inputValue={itemInput}
              onInputChange={(event, newInputValue) => {
                setItemInput(newInputValue);
              }}
              options={items || []}
              isOptionEqualToValue={(option, value) =>
                option?.ArticleCode === value?.ArticleCode
              }
              getOptionLabel={(option: any) =>
                `${option?.ArticleName || ""} (${option?.ArticleCode || ""})`
              }
              renderInput={(params) => (
                <TextField
                  {...params}
                  placeholder="Select substitute item"
                  size="small"
                />
              )}
              renderOption={(props, option, { inputValue }) => {
                const matches = match(option.ArticleName, inputValue, {
                  insideWords: true,
                });
                const parts = parse(option.ArticleName, matches);
                return (
                  <Box component="li" sx={{ display: "flex" }} {...props}>
                    <Box sx={{ flexGrow: 1 }}>
                      <div>
                        {parts.map((part: any, index: number) => (
                          <span
                            key={index}
                            style={{
                              fontWeight: part.highlight ? 700 : 400,
                              color: part.highlight
                                ? theme.palette.primary.main
                                : "inherit",
                            }}
                          >
                            {part.text.toLowerCase()}
                          </span>
                        ))}{" "}
                        <Typography
                          component="span"
                          variant="body2"
                          color="text.secondary"
                        >
                          ({option.ArticleCode})
                        </Typography>
                      </div>
                    </Box>
                  </Box>
                );
              }}
            />
          </Box>
          <Button
            variant="outlined"
            size="small"
            endIcon={<AddIcon />}
            onClick={handleAddItem}
            disabled={saving || (!canAddMore && mode === "EDIT")}
          >
            Add
          </Button>
        </Stack>
        <Stack spacing={0.5}>
          {selectedItems.length === 0 ? (
            <Typography variant="body2" color="text.secondary">
              Added substitutes will appear here.
            </Typography>
          ) : (
            selectedItems.map((opt) => {
              const code =
                opt?.ArticleCode || (opt as any)?.article || (opt as any)?.code;
              return (
                <Stack
                  key={code}
                  direction="row"
                  alignItems="center"
                  justifyContent="space-between"
                  sx={{
                    border: "1px solid",
                    borderColor: "divider",
                    borderRadius: 1,
                    p: 1,
                  }}
                >
                  <Box>
                    <Typography fontWeight={600}>
                      {opt?.ArticleName ||
                        (opt as any)?.articleDesc ||
                        (opt as any)?.description ||
                        code}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      {code}
                    </Typography>
                  </Box>
                  <IconButton size="small" onClick={() => handleRemoveItem(code)}>
                    <CloseIcon fontSize="small" />
                  </IconButton>
                </Stack>
              );
            })
          )}
        </Stack>
        <FormControlLabel
          control={
            <Switch
              checked={twoWay}
              onChange={(e) => setTwoWay(e.target.checked)}
              color="primary"
            />
          }
          label="Allow reverse substitution"
        />
        <Typography variant="body2" color="text.secondary">
          If enabled, the selected item(s) can also substitute the original item.
        </Typography>
        <TextField
          value={remark}
          onChange={(e) => setRemark(e.target.value)}
          placeholder="Remark"
          size="small"
          multiline
          minRows={2}
        />
        <Divider />
        <Stack direction="row" spacing={1} justifyContent="flex-end">
          <Button onClick={onClose} color="inherit" size="small">
            Cancel
          </Button>
          <Button
            variant="contained"
            size="small"
            onClick={handleSubmit}
            disabled={saving}
          >
            {mode === "CREATE" ? "Save" : "Update"}
          </Button>
        </Stack>
      </Stack>
    );
  }