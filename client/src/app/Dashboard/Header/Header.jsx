import React, { useState, useEffect } from 'react';
import './Header.css';
import { IoMdTrendingDown } from "react-icons/io";
import Avatar from '@mui/material/Avatar';
import Menu from '@mui/material/Menu';
import MenuItem from '@mui/material/MenuItem';
import ListItemIcon from '@mui/material/ListItemIcon';
import Divider from '@mui/material/Divider';
import IconButton from '@mui/material/IconButton';
import Tooltip from '@mui/material/Tooltip';
import Logout from '@mui/icons-material/Logout';
import Skeleton from '@mui/material/Skeleton';
import { MdLockReset } from "react-icons/md";

const Header = () => {
  const [anchorEl, setAnchorEl] = useState(null);
  const [loading, setLoading] = useState(true);
  const open = Boolean(anchorEl);

  useEffect(() => {
    const timer = setTimeout(() => {
      setLoading(false);
    }, 2000); // simulate data loading delay
    return () => clearTimeout(timer);
  }, []);

  const handleClick = (event) => {
    setAnchorEl(event.currentTarget);
  };
  const handleClose = () => {
    setAnchorEl(null);
  };

  return (
    <div className='header-container'>
      {
        loading ? (
          <>
            <Skeleton variant="text" width={90} height={40} />
          </>
        ) : (
          <img src="./logo.png" className="logo" alt="Logo" />
        )
      }
      <div className='header-right'>
        <div className="amount-details">
          {loading ? (
            <>
              <Skeleton variant="text" width={100} height={20} />
              <Skeleton variant="text" width={80} height={30} />
            </>
          ) : (
            <>
              <p><IoMdTrendingDown color='red' /> Total Amount</p>
              <p>₹ 1,20,000</p>
            </>
          )}
        </div>
        {loading ? (
          <Skeleton variant="circular" width={30} height={30} />
        ) : (
          <>
            <button className="profile-tooltip">
                <Tooltip title="Vinay Sriram">
              <IconButton
                onClick={handleClick}
                size="small"
                sx={{ ml: 2 }}
                aria-controls={open ? 'account-menu' : undefined}
                aria-haspopup="true"
                aria-expanded={open ? 'true' : undefined}
              >
                <Avatar sx={{ width: 30, height: 30 }} style={{ background: "#54c4f3" }}>V</Avatar>
                
              </IconButton>
            </Tooltip>
            <p>Vinay Sriram</p>
            </button>
            <Menu
              anchorEl={anchorEl}
              id="account-menu"
              open={open}
              onClose={handleClose}
              onClick={handleClose}
              slotProps={{
                paper: {
                  elevation: 0,
                  sx: {
                    overflow: 'visible',
                    filter: 'drop-shadow(0px 2px 8px rgba(0,0,0,0.32))',
                    mt: 1.5,
                    '& .MuiAvatar-root': {
                      width: 32,
                      height: 32,
                      ml: -0.5,
                      mr: 1,
                    },
                    '&::before': {
                      content: '""',
                      display: 'block',
                      position: 'absolute',
                      top: 0,
                      right: 14,
                      width: 10,
                      height: 10,
                      bgcolor: 'background.paper',
                      transform: 'translateY(-50%) rotate(45deg)',
                      zIndex: 0,
                    },
                  },
                },
              }}
              transformOrigin={{ horizontal: 'right', vertical: 'top' }}
              anchorOrigin={{ horizontal: 'right', vertical: 'bottom' }}
            >
              <Divider />
              <MenuItem onClick={handleClose}>
                <ListItemIcon>
                  <MdLockReset size={22} />
                </ListItemIcon>
                Reset Password
              </MenuItem>
              <MenuItem onClick={handleClose}>
                <ListItemIcon>
                  <Logout fontSize="small" />
                </ListItemIcon>
                Logout
              </MenuItem>
            </Menu>
          </>
        )}
      </div>
    </div>
  );
};

export default Header;
