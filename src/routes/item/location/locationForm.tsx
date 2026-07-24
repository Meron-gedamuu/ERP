import { useState, useContext } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
    Autocomplete,
    createFilterOptions,
    TextField,
    Button,
    Stack,
    Box,
    CircularProgress,
} from '@mui/material';
import toast, { Toaster } from 'react-hot-toast';
import useReactRouterQuery from '../../../Utils/hooks/useQuery';
import { BranchContext } from '../../../components/context/branchContext';
import getSpace from '../../../api/common/getSpace';
import createSpace from '../../../api/common/createSpace';
import createLocation from '../../../api/Warehouse/item/createItemLocation';

interface SpaceOption {
    code: string;
    Description: string;
    inputValue?: string;
}

interface LocationFormProps {
    gslType: number;
    closeForm?: () => void;
}

const filter = createFilterOptions<SpaceOption>();

export default function LocationForm({ gslType, closeForm }: LocationFormProps) {
    const query = useReactRouterQuery();
    const itemCode = query.get('selectedItem');
    const { activeBranch } = useContext(BranchContext);
    const queryClient = useQueryClient();

    const [selectedSpace, setSelectedSpace] = useState<SpaceOption | null>(null);
    // Fetch spaces list using react-query
    const { data: spaces, isLoading: spacesLoading } = useQuery({
        queryKey: ['get_spaces', activeBranch],
        queryFn: () => getSpace(activeBranch),
        enabled: Boolean(activeBranch),
    });

    const createSpaceMutation = useMutation({
        mutationFn: createSpace,
        onSuccess: (newSpace, variables) => {
            toast.success(`Space "${variables.description}" created successfully`);
            queryClient.invalidateQueries({
                queryKey: ['get_spaces', activeBranch],
            });
            const spaceToSelect: SpaceOption = {
                code: newSpace?.code || '',
                Description: newSpace?.Description || newSpace?.description || variables.description,
            };
            setSelectedSpace(spaceToSelect);
        },
        onError: (error: any) => {
            toast.error(error.message || 'Failed to create space');
        },
    });

    const locationMutation = useMutation({
        mutationFn: createLocation,
        onSuccess: () => {
            toast.success('Location added successfully');
            queryClient.invalidateQueries({
                queryKey: ['get_item_location', itemCode],
            });
            if (closeForm) {
                closeForm();
            }
        },
        onError: (error: any) => {
            toast.error(error.message || 'Failed to add location');
        },
    });

    const handleCreateSpace = (description: string) => {
        if (!description.trim()) return;
        createSpaceMutation.mutate({
            description: description.trim(),
            organizationUnitDef: activeBranch,
            type: 'LKUP000000087',
            category: 'LKUP000001378',
        });
    };

    const handleSubmit = (event: React.FormEvent) => {
        event.preventDefault();
        if (!selectedSpace) {
            toast.error('Space is required');
            return;
        }
        if (!itemCode) {
            toast.error('Item code is missing');
            return;
        }

        locationMutation.mutate({
            reference: itemCode,
            gslType,
            type: 'LKUP000000060',
            spaceId: selectedSpace.code,
        });
    };

    return (
        <>
            <Box
                component="form"
                onSubmit={handleSubmit}
                sx={{
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 3,
                    pt: 1,
                }}
            >
                <Autocomplete
                    value={selectedSpace}
                    onChange={async (event, newValue) => {
                        if (typeof newValue === 'string') {
                            handleCreateSpace(newValue);
                        } else if (newValue && newValue.inputValue) {
                            handleCreateSpace(newValue.inputValue);
                        } else {
                            setSelectedSpace(newValue);
                        }
                    }}
                    filterOptions={(options, params) => {
                        const filtered = filter(options, params);
                        const { inputValue } = params;

                        const isExisting = options.some(
                            (option) => inputValue.trim().toLowerCase() === (option.Description || '').trim().toLowerCase()
                        );

                        if (inputValue !== '' && !isExisting) {
                            filtered.push({
                                inputValue,
                                Description: `Add "${inputValue}"`,
                                code: '',
                            });
                        }

                        return filtered;
                    }}
                    options={spaces || []}
                    isOptionEqualToValue={(option, value) => {
                        if (!option || !value) return false;
                        return option.code === value.code;
                    }}
                    getOptionLabel={(option) => {
                        if (typeof option === 'string') {
                            return option;
                        }
                        if (option.inputValue) {
                            return option.inputValue;
                        }
                        return option.Description || '';
                    }}
                    renderOption={(props, option) => {
                        const { key, ...optionProps } = props;
                        return (
                            <li key={option.code || option.Description || key} {...optionProps}>
                                {option.Description}
                            </li>
                        );
                    }}
                    freeSolo
                    selectOnFocus
                    clearOnBlur
                    handleHomeEndKeys
                    loading={spacesLoading || createSpaceMutation.isPending}
                    renderInput={(params) => (
                        <TextField
                            {...params}
                            label="Space"
                            required
                            placeholder="Search or type to create a space"
                            InputProps={{
                                ...params.InputProps,
                                endAdornment: (
                                    <>
                                        {(spacesLoading || createSpaceMutation.isPending) ? (
                                            <CircularProgress color="inherit" size={20} />
                                        ) : null}
                                        {params.InputProps.endAdornment}
                                    </>
                                ),
                            }}
                        />
                    )}
                />

                <Stack direction="row" spacing={2} justifyContent="flex-end">
                    {closeForm && (
                        <Button
                            variant="outlined"
                            onClick={closeForm}
                            disabled={locationMutation.isPending || createSpaceMutation.isPending}
                        >
                            Cancel
                        </Button>
                    )}
                    <Button
                        type="submit"
                        variant="contained"
                        disabled={locationMutation.isPending || createSpaceMutation.isPending || !selectedSpace}
                    >
                        {locationMutation.isPending ? 'Saving...' : 'Save'}
                    </Button>
                </Stack>
            </Box>
            {/* <Toaster /> */}
        </>
    );
}