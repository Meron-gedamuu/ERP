import * as React from 'react';
import Button from '@mui/material/Button';
import TextField from '@mui/material/TextField';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogTitle from '@mui/material/DialogTitle';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Alert, Autocomplete, } from '@mui/material';
import toast from 'react-hot-toast';
import getVoidPrevilagedUsers from '../../api/User/getVoidPrevillagedUsers';
import voidProduct from '../../api/document/voidProduct';
import { BranchContext } from '../context/branchContext';
interface IVoidCredentialDialog {
    open: boolean,
    item: {
        article: string,
        lineitemCode: string,
        quantity: number,
        totalAmount: number,
        unitAmt: number,
        uom: string,
        name: string,
    }
    handleClose: () => void,
    orderCode: string,
}
export default function VoidCredentialDialog(props: IVoidCredentialDialog) {
    const { open, handleClose, item, orderCode } = props
    const { activeBranch } = React.useContext(BranchContext)
    const upperBound = item.quantity
    const [user, setUser] = React.useState<{ user: string, userName: string } | null>(null)
    const [userInputValue, setUserInputValue] = React.useState('')
    const [password, setPassword] = React.useState('')
    const [qtyTovoid, setQtyToVoid] = React.useState(String(upperBound) || '')
    const queryClient = useQueryClient();
    const { data: users, isLoading } = useQuery({
        queryKey: ['get_void_previlaged_users'],
        queryFn: () => getVoidPrevilagedUsers()
    })
    const voidMutation = useMutation({
        mutationKey: ['void_product'],
        mutationFn: voidProduct,
        onSuccess: () => {
            handleClose();
            queryClient.invalidateQueries({
                predicate: (query) =>
                    query.queryKey[0] === 'document_info' && query.queryKey[1] === orderCode
            })
        },
        onError: (e) => {
            toast.error(e.message)
        }
    })
    const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        const voidData = {
            userName: user?.userName,
            password,
            item: [{
                article: item?.article,
                quantity: Number(qtyTovoid), //i?.qtyFromReference,
                unitAmt: item?.unitAmt,
                totalAmount: Number(qtyTovoid) * item?.unitAmt, //i?.qtyFromReference as number * i?.unitPrice,
                lineitemCode: item?.lineitemCode,
                store: null,
                uom: item?.uom,
                valueExtn: null,
            }],
            voucher: orderCode,
            activity_data: {
                orgUnitDef: activeBranch,
                device: localStorage.getItem('device'),
                user: user?.user,
                remark: `${Number(qtyTovoid)}x ${item.name}`
            }
        }
        voidMutation.mutate(voidData)
    }
    React.useEffect(() => {
        if (Number(qtyTovoid) > upperBound!) {
            setQtyToVoid(String(upperBound))
        }
    }, [qtyTovoid])
    return (
        <React.Fragment>
            <Dialog
                open={open}
                onClose={handleClose}
                PaperProps={{
                    component: 'form',
                    onSubmit: (event: React.FormEvent<HTMLFormElement>) => {
                        if (qtyTovoid === '0') {
                            handleClose();
                            return;
                        }
                        handleSubmit(event);
                    },
                    sx: {
                        width: 500,
                    }
                }}
            >
                <DialogTitle>Void</DialogTitle>
                <DialogContent>
                    {
                        voidMutation.isError && (
                            <Alert severity="error">
                                {
                                    voidMutation.error?.message
                                }
                            </Alert>
                        )
                    }
                    <Autocomplete
                        options={users ? users : []}
                        renderInput={(params) => <TextField variant='standard' {...params} label="User Name" required />}
                        loading={isLoading}
                        getOptionLabel={(option: { user: string, userName: string }) => option?.userName}
                        size='small'
                        sx={{
                            py: 1,
                            width: '100%'
                        }}
                        value={user}
                        inputValue={userInputValue}
                        onChange={(event, newValue) => {
                            setUser(newValue)
                        }}
                        onInputChange={(event, newValue) => {
                            setUserInputValue(newValue)
                        }}
                    />
                    <TextField
                        required
                        margin="dense"
                        id="password"
                        name="password"
                        label="Password"
                        fullWidth
                        variant="standard"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        type='password'
                    />
                    <TextField
                        value={qtyTovoid}
                        onChange={(e) => {
                            setQtyToVoid(e.target.value)
                        }}
                        fullWidth
                        variant="standard"
                        label="Qty to Void"
                        margin="dense"
                        id="qtyToVoid"
                        type='number'
                    />
                </DialogContent>
                <DialogActions>
                    <Button size="small" onClick={handleClose} >Cancel</Button>
                    <Button size="small" type="submit" color='error' disabled={voidMutation.isPending}>Void</Button>
                </DialogActions>
            </Dialog>

        </React.Fragment>
    );
}
