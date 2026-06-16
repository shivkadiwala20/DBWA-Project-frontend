import { DataGrid } from '@mui/x-data-grid';
import { Box } from '@mui/material';

export default function DataTable({ rows, columns, loading, height = 400 }) {
  return (
    <Box sx={{ height, width: '100%' }}>
      <DataGrid
        rows={rows}
        columns={columns}
        loading={loading}
        pageSizeOptions={[10, 25, 50]}
        initialState={{ pagination: { paginationModel: { pageSize: 10 } } }}
        disableRowSelectionOnClick
        density="compact"
      />
    </Box>
  );
}
