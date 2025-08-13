import * as React from 'react';
import Switch from '@mui/material/Switch';

const AutoDate = ({ checked, onToggle }) => {
  const [time, setTime] = React.useState(new Date());

  const handleChange = (event) => {
    onToggle(event.target.checked);
  };

  React.useEffect(() => {
    const interval = setInterval(() => {
      setTime(new Date());
    }, 1000);

    return () => clearInterval(interval);
  }, []);

  return (
    <div style={{ display: "flex", flexDirection: "row", alignItems: "baseline" }}>
      <p style={{ color: "#0D4C8B" }}>
        {time.toLocaleDateString()} {time.toLocaleTimeString()}
      </p>
      <Switch
        checked={checked}
        onChange={handleChange}
        inputProps={{ 'aria-label': 'controlled' }}
      />
    </div>
  );
};

export default AutoDate;
