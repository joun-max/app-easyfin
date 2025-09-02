import { Box, TableCell, TableHead, TableRow, TableSortLabel } from '@mui/material';
import React from 'react';
import { visuallyHidden } from '@mui/utils';

const EnhanchedTableHeader = (props) => {
  const { headCells, onSelectAllClick, order, orderBy, numSelected, rowCount, onRequestSort } =
    props;
  const createSortHandler = (property) => (event) => {
    onRequestSort(event, property);
  };
  return (
    <TableHead>
      <TableRow>
        {headCells.map((headCell) => (
          <TableCell
            key={headCell.field}
            align={'left'}
            padding={'normal'}
            sx={{ width: `${headCell.width}px` }}
            sortDirection={orderBy === headCell.field ? order : false}>
            {headCell.sortable ? (
              <TableSortLabel
                active={orderBy === headCell.field}
                direction={orderBy === headCell.field ? order : 'asc'}
                onClick={createSortHandler(headCell.field)}>
                {headCell.headerName}
                {orderBy === headCell.field ? (
                  <Box component="span" sx={visuallyHidden}>
                    {order === 'desc' ? 'sorted descending' : 'sorted ascending'}
                  </Box>
                ) : null}
              </TableSortLabel>
            ) : (
              <> {headCell.headerName}</>
            )}
          </TableCell>
        ))}
      </TableRow>
    </TableHead>
  );
};

export default EnhanchedTableHeader;
