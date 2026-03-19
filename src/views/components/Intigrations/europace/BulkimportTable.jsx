'use client';

import React, { useState } from 'react';
import {
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Checkbox,
  Paper,
  Button,
  Box,
  Stack,
  Typography,
  CircularProgress,
  Chip,
  Skeleton
} from '@mui/material';
import { ImportFromEuropaceApi, saveImportDataApi } from '@/services/api/private/Intigrations';
import Translations from '@/layouts/components/Translations';

function BulkimportTable({
  options,
  data,
  integrationId,
  page,
  setPage,
  navigationHandler,
  tableLoading,
  rowStatus,
  setRowStatus
}) {
  const rows = data?.data || [];
  const nextPage = data?.nextPage;
  const prevPage = data?.prevPage;

  const [selected, setSelected] = useState([]);
  const [isImporting, setIsImporting] = useState(false);
  const isSelected = (id) => selected.includes(id);

  // select all rows
  const handleSelectAll = (event) => {
    if (event.target.checked) {
      const selectableIds = rows
        .filter(
          (row) =>
            rowStatus[row.vorgangsNummer] !== 'success' &&
            rowStatus[row.vorgangsNummer] !== 'importing'
        )
        .map((row) => row.vorgangsNummer);

      setSelected(selectableIds);
    } else {
      setSelected([]);
    }
  };

  // select single row
  const handleSelectRow = (id) => {
    if (rowStatus[id] === 'success') return;
    if (selected.includes(id)) {
      setSelected(selected.filter((item) => item !== id));
    } else {
      setSelected([...selected, id]);
    }
  };

  const allSelected = rows.length > 0 && selected.length === rows.length;

  const importCase = async (caseId) => {
    setRowStatus((prev) => ({
      ...prev,
      [caseId]: 'importing'
    }));

    try {
      const res = await ImportFromEuropaceApi({
        service: 'BAUFI_SMART',
        integrationId,
        caseId
      });

      if (!res?.success) throw new Error();

      const importId = res?.data?.importId;

      if (!importId) throw new Error();

      let saved = await saveImportDataApi(importId, {}, 'BAUFI_SMART');
      if (saved && saved.success) {
        setRowStatus((prev) => ({
          ...prev,
          [caseId]: 'success'
        }));
      } else {
        setRowStatus((prev) => ({
          ...prev,
          [caseId]: 'failed'
        }));
      }
    } catch (err) {
      setRowStatus((prev) => ({
        ...prev,
        [caseId]: 'failed'
      }));
    } finally {
      setSelected([]);
    }
  };

  const importSelected = async () => {
    if (!selected.length) return;

    setIsImporting(true);

    const concurrency = 3; // number of parallel imports
    const queue = [...selected];

    const workers = new Array(concurrency).fill(null).map(async () => {
      while (queue.length) {
        const caseId = queue.shift();
        if (!caseId) break;

        await importCase(caseId);
      }
    });

    await Promise.all(workers);

    setIsImporting(false);
  };

  return (
    <Box sx={{ boxShadow: 8, py: 3 }}>
      <TableContainer component={Paper} sx={{ height: '65vh', overflowY: 'scroll' }}>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell padding="checkbox">
                <Checkbox
                  checked={allSelected}
                  indeterminate={selected.length > 0 && selected.length < rows.length}
                  onChange={handleSelectAll}
                />
              </TableCell>

              <TableCell>Vorgangs Nummer</TableCell>
              <TableCell>Daten Kontext</TableCell>
              <TableCell>Letztes Ereignis</TableCell>
              <TableCell>Letzte Änderung</TableCell>
              <TableCell></TableCell>
            </TableRow>
          </TableHead>

          <TableBody>
            {!tableLoading &&
              rows.map((row) => {
                const checked = isSelected(row.vorgangsNummer);

                return (
                  <TableRow key={row.vorgangsNummer} hover selected={checked}>
                    <TableCell padding="checkbox">
                      <Checkbox
                        disabled={
                          rowStatus[row.vorgangsNummer] === 'success' ||
                          rowStatus[row.vorgangsNummer] === 'importing'
                        }
                        checked={checked}
                        onChange={() => handleSelectRow(row.vorgangsNummer)}
                      />
                    </TableCell>

                    <TableCell>{row.vorgangsNummer}</TableCell>

                    <TableCell>{row.datenKontext}</TableCell>

                    <TableCell>
                      {row.letztesEreignis ? new Date(row.letztesEreignis).toLocaleString() : '-'}
                    </TableCell>

                    <TableCell>
                      {row.letzteAenderung ? new Date(row.letzteAenderung).toLocaleString() : '-'}
                    </TableCell>
                    <TableCell>
                      {rowStatus[row.vorgangsNummer] === 'importing' && (
                        <CircularProgress size={18} />
                      )}

                      {(rowStatus[row.vorgangsNummer] === 'success' ||
                        (row?.status && row?.status === 'SUCCESS')) &&
                        rowStatus[row.vorgangsNummer] !== 'importing' && (
                          <Chip label="Imported" color="success" size="small" />
                        )}

                      {rowStatus[row.vorgangsNummer] === 'failed' && (
                        <Chip label="Failed" color="error" size="small" />
                      )}
                    </TableCell>
                  </TableRow>
                );
              })}
            {tableLoading &&
              Array.from(new Array(10)).map((_, index) => (
                <TableRow key={index}>
                  <TableCell padding="checkbox">
                    <Skeleton variant="rectangular" width={18} height={18} />
                  </TableCell>

                  <TableCell>
                    <Skeleton variant="text" width="60%" />
                  </TableCell>

                  <TableCell>
                    <Skeleton variant="text" width="50%" />
                  </TableCell>

                  <TableCell>
                    <Skeleton variant="text" width="70%" />
                  </TableCell>

                  <TableCell>
                    <Skeleton variant="text" width="70%" />
                  </TableCell>

                  <TableCell></TableCell>
                </TableRow>
              ))}
          </TableBody>
        </Table>
      </TableContainer>

      {/* Pagination */}
      <Box
        sx={{
          display: 'flex',
          alignItems: 'center',
          gap: 4,
          mt: 5,
          pr: 4
        }}>
        <Box>
          <Stack direction={'row'} alignItems={'center'} gap={5}>
            <Typography as="p" variant="label2" ml={4}>
              {selected.length} / {rows.length} selected
            </Typography>
            <Button
              variant="contained"
              color="primary"
              onClick={importSelected}
              disabled={!selected.length || isImporting}>
              <Translations text="BULK_IMPORT" />
            </Button>
          </Stack>
        </Box>

        <Box ml={'auto'}>
          <Stack direction={'row'} alignItems={'center'} gap={4}>
            <Button
              variant="contained"
              disabled={!prevPage}
              onClick={navigationHandler.bind(null, 'prev')}>
              Prev
            </Button>

            <Button
              variant="contained"
              disabled={!nextPage}
              onClick={navigationHandler.bind(null, 'next')}>
              Next
            </Button>
          </Stack>
        </Box>
      </Box>
    </Box>
  );
}

export default BulkimportTable;
