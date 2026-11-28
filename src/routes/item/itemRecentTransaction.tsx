import { Autocomplete, Box, Grid, Stack, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, TextField, Typography, useTheme } from "@mui/material";
import React, { Fragment, useContext, useEffect } from "react";
import { sampleDocuments } from "../../Utils/sampleDocuments";
import { BranchContext } from "../../components/context/branchContext";
import match from "autosuggest-highlight/match";
import parse from "autosuggest-highlight/parse";
import { useQuery } from "@tanstack/react-query";
import { FadingBalls } from "react-cssfx-loading";
import getArticleInDocumentReport from "../../api/report/document report/articleInDocumentReport";
import dayjs from "dayjs";
import { NavLink } from "react-router-dom";
import useReactRouterQuery from "../../Utils/hooks/useQuery";

type ArticleTransaction = {
  articleCode: string;
  articleName: string;
  voucherCode: string;
  consigneeCode: string | null;
  consigneeName: string | null;
  IssuedDate: string;
  quantity: number;
  unitAmt: number;
  totalAmount: number;
  lineItemServChargeAmt: number | null;
  lineItemDiscountAmt: number | null;
  taxAmount: number | null;
};

type VoucherTransaction = {
  code: string;
  issuedDate: string;
  consigneeCode: string | null;
  consigneeName: string | null;
  grandTotal: number;
  dateExtension: unknown[];
  voucherExtension: unknown[];
  articles: ArticleTransaction[];
};

type ReportDefinitionGroup = {
  voucherDefinition: number;
  definitionName: string;
  voucherData: VoucherTransaction[];
};

function formatDate(value?: string | null) {
  if (!value) return "-";
  const parsed = dayjs(value);
  return parsed.isValid() ? parsed.format("YYYY-MM-DD") : "-";
}

function formatAmount(value?: number | null) {
  if (value == null) return "-";
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed.toFixed(2) : "-";
}

const date = dayjs();
export default function RecentTransaction() {
  const [documentDef, setDocumentDef] = React.useState<any>({
    "name": "Sales ",
    "voucherDef": "106"
  })
  const [branchSelectionOff, setBranchSelectionOff] = React.useState(true)
  const { activeBranch, companyDetail, userDetail } = useContext(BranchContext)
  const [branch, setBranch] = React.useState<any>([])
  const [branchInputValue, setBranchInputValue] = React.useState('')
  const theme = useTheme();
  const [documentDefInputValue, setDocumentDefInputValue] = React.useState('')
  const handleDocumentDefChange = (e: any, newvalue: any) => {
    setDocumentDef(newvalue)
  }
  const handleDocumentDefInputChange = (e: any, newvalue: any) => {
    setDocumentDefInputValue(newvalue)
  }
  const handleBranchChange = (e: any, newvalue: any) => {
    setBranch(newvalue)
  }
  const handleBranchInputChange = (e: any, newvalue: any) => {
    setBranchInputValue(newvalue)
  }
  const query = useReactRouterQuery()
  const itemCode = query.get('selectedItem')!
  const { data: reportData, isFetching } = useQuery({
    queryKey: ['documentReport', documentDef],
    queryFn: () => getArticleInDocumentReport({
      voucherDefinition: documentDef?.voucherDef,
      startDateTime: date.startOf('month').format('YYYY-MM-DD'),
      endDateTime: date.format('YYYY-MM-DD'),
      articleCode: itemCode
    }),
    enabled: true,

  })
  useEffect(() => {
    if (Array.isArray(userDetail?.organizationunitdefinition) && userDetail?.organizationunitdefinition?.length > 0) {
      setBranch(userDetail?.organizationunitdefinition?.filter((b: any) => b?.code === activeBranch))
      if (userDetail?.organizationunitdefinition?.length > 1) {
        setBranchSelectionOff(false)
      }
    }
  }, [userDetail, activeBranch])
  return (
    <Stack
      sx={{
        p: 1,
      }}
    >
      <Grid
        container
        columnGap={2}
        sx={{
          background: '#f8f9f9',
          p: 1
        }}
      >
        <Grid
          item
          xs={12}
          sm={4}
        >
          <Autocomplete
            options={sampleDocuments ? sampleDocuments : []}
            renderInput={(params) => <TextField {...params}
              label={`Filter By`} />}
            value={documentDef}
            inputValue={documentDefInputValue}
            onInputChange={handleDocumentDefInputChange}
            onChange={handleDocumentDefChange}
            getOptionLabel={(option: any) => `${option.name}`}
          />
        </Grid>
        <Grid
          item
          xs={12}
          sm={4}
        >
          <Autocomplete
            multiple
            disabled={branchSelectionOff}
            value={branch}
            onChange={handleBranchChange}
            inputValue={branchInputValue}
            onInputChange={handleBranchInputChange}
            options={userDetail?.organizationunitdefinition ? userDetail?.organizationunitdefinition : []}
            getOptionLabel={(option: any) => option?.branchdesc}
            renderInput={(params) => <TextField {...params} label="Branch" size='small' />}
            renderOption={(props, option, { inputValue }) => {
              const descriptionMatches = match(option.branchdesc, inputValue, { insideWords: true });
              const descriptionParts = parse(option.branchdesc, descriptionMatches);
              return (
                <Box component='li' sx={{ display: "flex" }} {...props} >
                  <li style={{ flexGrow: 1 }}>
                    <div>
                      {descriptionParts?.map((part: any, index: number) => (
                        <span
                          key={index}
                          style={{
                            fontWeight: part.highlight ? 700 : 400,
                            color: part.highlight ? theme.palette.primary.main : 'inherit',
                          }}
                        >
                          {part.text.toLowerCase()}
                        </span>
                      ))}
                    </div>
                  </li>
                </Box>

              );
            }}
          />
        </Grid>
      </Grid>
      {
        isFetching ? (
          <Box
            sx={{
              alignSelf: 'center'
            }}
          >
            <FadingBalls color="black" />
          </Box>
        ) :
          (
            <TableContainer sx={{ mt: 1 }}>
              <Table size='small'>
                <TableHead>
                  <TableRow>
                    <TableCell>Date</TableCell>
                    <TableCell>Document Code</TableCell>
                    <TableCell>Consignee</TableCell>
                    <TableCell align="right">Quantity</TableCell>
                    <TableCell align="right">Unit Amount</TableCell>
                    <TableCell align="right">Total Amount</TableCell>
                    <TableCell align="right">Discount</TableCell>
                    <TableCell align="right">Tax</TableCell>
                    <TableCell align="right">Grand Total</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {(() => {
                    const reportGroups: ReportDefinitionGroup[] = Array.isArray(reportData) ? reportData : [];
                    const hasTransactions = reportGroups.some(
                      (group) => Array.isArray(group?.voucherData) && group.voucherData.length > 0
                    );

                    if (!hasTransactions) {
                      return (
                        <TableRow>
                          <TableCell colSpan={9} align="center" sx={{ py: 3, color: 'text.secondary' }}>
                            No recent transactions found
                          </TableCell>
                        </TableRow>
                      );
                    }

                    return reportGroups.map((group, groupIdx) => {
                      const vouchers = Array.isArray(group?.voucherData) ? group.voucherData : [];
                      if (vouchers.length === 0) return null;

                      const docTypeSlug = (group?.definitionName || documentDef?.name || '')
                        .trim()
                        .replace(/\s/g, '-');

                      return (
                        <Fragment key={`${group?.voucherDefinition ?? 'def'}-${groupIdx}`}>
                          <TableRow sx={{ backgroundColor: '#f5f7fa' }}>
                            <TableCell colSpan={9}>
                              <Typography variant="subtitle2" fontWeight={600}>
                                {group?.definitionName || documentDef?.name}
                              </Typography>
                            </TableCell>
                          </TableRow>
                          {vouchers.map((voucher, voucherIdx) => {
                            const articles = Array.isArray(voucher?.articles) ? voucher.articles : [];

                            if (articles.length === 0) {
                              const dateStr = formatDate(voucher?.issuedDate);
                              return (
                                <TableRow key={`${voucher?.code ?? 'v'}-${voucherIdx}`} hover>
                                  <TableCell>{dateStr}</TableCell>
                                  <TableCell>
                                    <NavLink
                                      style={{ textDecoration: 'none', color: '#0087FE' }}
                                      to={`/document/${docTypeSlug}/view?dateCriteria=atdo&fromDate=${dateStr}&detailOpen=true&selectedDocument=${voucher?.code}`}
                                      target="_blank"
                                    >
                                      {voucher?.code}
                                    </NavLink>
                                  </TableCell>
                                  <TableCell>{voucher?.consigneeName || voucher?.consigneeCode || '-'}</TableCell>
                                  <TableCell align="right">-</TableCell>
                                  <TableCell align="right">-</TableCell>
                                  <TableCell align="right">-</TableCell>
                                  <TableCell align="right">-</TableCell>
                                  <TableCell align="right">-</TableCell>
                                  <TableCell align="right">{formatAmount(voucher?.grandTotal)}</TableCell>
                                </TableRow>
                              );
                            }

                            return articles.map((article, articleIdx) => {
                              const issuedDate = article?.IssuedDate || voucher?.issuedDate;
                              const dateStr = formatDate(issuedDate);
                              const voucherCode = article?.voucherCode || voucher?.code;
                              const consignee =
                                article?.consigneeName ||
                                voucher?.consigneeName ||
                                article?.consigneeCode ||
                                voucher?.consigneeCode ||
                                '-';

                              return (
                                <TableRow
                                  key={`${voucherCode ?? 'v'}-${article?.articleCode ?? 'a'}-${voucherIdx}-${articleIdx}`}
                                  hover
                                >
                                  <TableCell>{dateStr}</TableCell>
                                  <TableCell>
                                    <NavLink
                                      style={{ textDecoration: 'none', color: '#0087FE' }}
                                      to={`/document/${docTypeSlug}/view?dateCriteria=atdo&fromDate=${dateStr}&detailOpen=true&selectedDocument=${voucherCode}`}
                                      target="_blank"
                                    >
                                      {voucherCode}
                                    </NavLink>
                                  </TableCell>
                                  <TableCell>{consignee}</TableCell>
                                  <TableCell align="right">{article?.quantity ?? '-'}</TableCell>
                                  <TableCell align="right">{formatAmount(article?.unitAmt)}</TableCell>
                                  <TableCell align="right">{formatAmount(article?.totalAmount)}</TableCell>
                                  <TableCell align="right">{formatAmount(article?.lineItemDiscountAmt)}</TableCell>
                                  <TableCell align="right">{formatAmount(article?.taxAmount)}</TableCell>
                                  <TableCell align="right">
                                    {articleIdx === 0 ? formatAmount(voucher?.grandTotal) : '-'}
                                  </TableCell>
                                </TableRow>
                              );
                            });
                          })}
                        </Fragment>
                      );
                    });
                  })()}
                </TableBody>
              </Table>
            </TableContainer>
          )
      }
    </Stack>
  )
}