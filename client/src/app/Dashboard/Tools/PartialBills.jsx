import * as React from 'react';
import Switch from '@mui/material/Switch';

const PartialBills = () => {
    const [checked, setChecked] = React.useState(false);

    const handleChange = (event) => {
        setChecked(event.target.checked);
    };

    return (
        <div style={{display:"flex", flexDirection:"row", alignItems:"baseline"}}>
            <p>Partial Bill</p>
            <Switch
                checked={checked}
                onChange={handleChange}
                slotProps={{ input: { 'aria-label': 'controlled' } }}
            />
        </div>
    );
}

export default PartialBills;
