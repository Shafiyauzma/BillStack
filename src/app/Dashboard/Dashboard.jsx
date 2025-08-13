import React from 'react'
import Header from './Header/Header'
import MenuTabs from './MenuTabs/MenuTabs'

const Dashboard = () => {
  return (
    <div style={{ background: '#f8f8f8' }}>
        <Header />
        <h2 style={{color: '#54c4f3', textTransform: "uppercase", paddingLeft: '30px', paddingBottom: '10px', fontSize: '20px'}}> Welcome to, az bills stack </h2>
      <div style={{paddingLeft: '30px', paddingRight: '30px'}}>
          <MenuTabs />
      </div>
    </div>
  )
}

export default Dashboard
