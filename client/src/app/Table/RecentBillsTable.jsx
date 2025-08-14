import * as React from 'react';
import Paper from '@mui/material/Paper';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableContainer from '@mui/material/TableContainer';
import TableHead from '@mui/material/TableHead';
import TablePagination from '@mui/material/TablePagination';
import TableRow from '@mui/material/TableRow';
import Button from '@mui/material/Button';
import Stack from '@mui/material/Stack';
import Skeleton from '@mui/material/Skeleton';
import { FaEye } from "react-icons/fa";
import { MdDelete, MdEditSquare } from 'react-icons/md';
import './RecentBillsTable.css';

const columns = [
  { id: 'date', label: 'Date', minWidth: 100 },
  { id: 'category', label: 'Category', minWidth: 160 },
  { id: 'purpose', label: 'Purpose', minWidth: 300 },
  { id: 'paymentMode', label: 'Payment Mode', minWidth: 100 },
  {
    id: 'amount',
    label: 'Amount (₹)',
    minWidth: 100,
    format: (value) => value.toFixed(2),
  },
  {
    id: 'actions',
    label: 'Actions',
    minWidth: 180,
    align: 'center',
  }
];

const RecentBillsTable = () => {
  const [data, setData] = React.useState([]);
  const [loading, setLoading] = React.useState(true);
  const [page, setPage] = React.useState(0);
  const [rowsPerPage, setRowsPerPage] = React.useState(10);
  const [searchQuery, setSearchQuery] = React.useState('');
  const [categoryFilter, setCategoryFilter] = React.useState('');
  const [startDate, setStartDate] = React.useState(null);
  const [endDate, setEndDate] = React.useState(null);

  const categories = ["Food", "Stationery", "Travel", "Event", "Medical", "House Keeping", "Office Supplies"];

  React.useEffect(() => {
    setLoading(true);
    setTimeout(() => {
      setData([
        { id: 1, date: '2025-08-01', category: 'Food', purpose: 'Lunch Meeting', paymentMode: 'Cash', amount: 250 },
        { id: 2, date: '2025-08-02', category: 'Travel', purpose: 'Taxi fare', paymentMode: 'Card', amount: 600 },
        { id: 3, date: '2025-08-03', category: 'Stationery', purpose: 'Pens and Notebooks', paymentMode: 'UPI', amount: 150 },
        { id: 4, date: '2025-08-01', category: 'Food', purpose: 'Lunch Meeting', paymentMode: 'Cash', amount: 250 },
        { id: 5, date: '2025-08-02', category: 'Travel', purpose: 'Taxi fare', paymentMode: 'Card', amount: 600 },
        { id: 6, date: '2025-08-03', category: 'Stationery', purpose: 'Pens and Notebooks', paymentMode: 'UPI', amount: 150 },
        { id: 7, date: '2025-08-01', category: 'Food', purpose: 'Lunch Meeting', paymentMode: 'Cash', amount: 250 },
        { id: 8, date: '2025-08-02', category: 'Travel', purpose: 'Taxi fare', paymentMode: 'Card', amount: 600 },
        { id: 9, date: '2025-08-03', category: 'Stationery', purpose: 'Pens and Notebooks', paymentMode: 'UPI', amount: 150 },
      
      ]);
      setLoading(false);
    }, 1000);
  }, []);

  const filteredData = data
    .filter(row =>
      row.purpose.toLowerCase().includes(searchQuery.toLowerCase()) ||
      row.category.toLowerCase().includes(searchQuery.toLowerCase())
    )
    .filter(row => !categoryFilter || row.category === categoryFilter)
    .filter(row => {
      if (startDate && new Date(row.date) < new Date(startDate)) return false;
      if (endDate && new Date(row.date) > new Date(endDate)) return false;
      return true;
    });

  const handleChangePage = (event, newPage) => {
    setPage(newPage);
  };

  const handleChangeRowsPerPage = (event) => {
    setRowsPerPage(+event.target.value);
    setPage(0);
  };

  const handleView = (row) => {
    alert(`View details for: ${row.purpose}`);
  };

  const handleEdit = (row) => {
    alert(`Edit entry: ${row.purpose}`);
  };

  const handleDelete = (row) => {
    alert(`Delete entry: ${row.purpose}`);
  };

  return (
    <div>
      <Paper sx={{ width: '100%', overflow:'hidden', padding: '15px'}} >
        <select name="role-dropdown" id="role-dropdown">
          <option value="User">User</option>
        </select>
        <select name="category-dropdown" id="category-dropdown">
          <option value="User">Food</option>
          <option value="User">Travel</option>
          <option value="User">Events</option>
          <option value="User">Stationery</option>
          <option value="User">Medical</option>
          <option value="User">Fuel</option>
          <option value="User">House Keeping</option>
          <option value="User">Office Supplies</option>
          <option value="User">Others</option>
        </select>
      </Paper>

      <Paper sx={{ marginTop: '20px', width: '100%', overflow: 'hidden' }}>
        <TableContainer sx={{ maxHeight: 440 }} className="table-scroll">
          <Table stickyHeader aria-label="sticky table">
            <TableHead>
              <TableRow >
                {columns.map((column) => (
                  <TableCell key={column.id} align={column.align} style={{ minWidth: column.minWidth }} >
                    {loading ? <Skeleton /> : 
                    <div className='table-header'>
                         {column.label}
                    </div>}
                  </TableCell>
                ))}
              </TableRow>
            </TableHead>
            <TableBody>
              {loading ? (
                [...Array(rowsPerPage)].map((_, index) => (
                  <TableRow key={index}>
                    {columns.map((column) => (
                      <TableCell key={column.id} align={column.align}>
                        <Skeleton width="100%" />
                      </TableCell>
                    ))}
                  </TableRow>
                ))
              ) : (
                filteredData
                  .slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage)
                  .map((row) => (
                    <TableRow hover role="checkbox" tabIndex={-1} key={row.id}>
                      {columns.map((column) => {
                        const value = row[column.id];
                        if (column.id === 'actions') {
                          return (
                            <TableCell key={column.id} align={column.align}>
                              <Stack direction="row" spacing={1} justifyContent="center" alignItems="center">
                                <Button size="small" color="primary" onClick={() => handleView(row)} title='View Bill'>
                                  <FaEye size={22} />
                                </Button>
                                <Button size="small" color="success" onClick={() => handleEdit(row)} title="Edit Bill">
                                  <MdEditSquare size={22} />
                                </Button>
                                <Button size="small" color="error" onClick={() => handleDelete(row)} title="Delete Bill">
                                  <MdDelete size={22} />
                                </Button>
                              </Stack>
                            </TableCell>
                          );
                        } else {
                          return (
                            <TableCell key={column.id} align={column.align}>
                              {column.format && typeof value === 'number' ? column.format(value) : value}
                            </TableCell>
                          );
                        }
                      })}
                    </TableRow>
                  ))
              )}
            </TableBody>
          </Table>
        </TableContainer>
        <TablePagination
          rowsPerPageOptions={[5, 10, 25]}
          component="div"
          count={filteredData.length}
          rowsPerPage={rowsPerPage}
          page={page}
          onPageChange={handleChangePage}
          onRowsPerPageChange={handleChangeRowsPerPage}
        />
      </Paper>
    </div>
  );
};

export default RecentBillsTable;
