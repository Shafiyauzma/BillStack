import * as React from 'react';
import Box from '@mui/material/Box';
import Tab from '@mui/material/Tab';
import TabContext from '@mui/lab/TabContext';
import TabList from '@mui/lab/TabList';
import TabPanel from '@mui/lab/TabPanel';
import Category from '../Category/Category';
import RecentBillsTable from '../../Table/RecentBillsTable'

const MenuTabs = () => {
  const [value, setValue] = React.useState('1');

  const handleChange = (event, newValue) => {
    setValue(newValue);
  };

  return (
    <Box sx={{ width: '100%', typography: 'body1', background: '#fff', padding: '10px' }}>
      <TabContext value={value}>
        <Box sx={{ borderBottom: 1, borderColor: 'divider' }}>
          <TabList onChange={handleChange} aria-label="lab API tabs example">
            <Tab label="Bills" value="1" />
            <Tab label="Manage Users" value="2" />
          </TabList>
        </Box>
        <TabPanel value="1">
            <Category />
            <RecentBillsTable />
        </TabPanel>
        <TabPanel value="2">

        </TabPanel>
      </TabContext>
    </Box>
  );
}

export default MenuTabs;