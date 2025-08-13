import React, { useState } from 'react';
import './CategoryModal.css';
import 'bootstrap/dist/css/bootstrap.min.css';
import AutoDate from '../Tools/AutoDate';

const CategoryModal = ({ isOpen, onClose, categoryName, categoryIcon, ptime, pdate }) => {
  const [previewImage, setPreviewImage] = useState(null);
  const [amount, setAmount] = useState('');
  const [reason, setReason] = useState('');
  const [paymentMode, setPaymentMode] = useState('');
  const [autoDateEnabled, setAutoDateEnabled] = useState(true);
  const [manualDate, setManualDate] = useState('');
  const [manualTime, setManualTime] = useState('');

  if (!isOpen) return null;

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      const imageURL = URL.createObjectURL(file);
      setPreviewImage(imageURL);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    alert('Form submitted!');
    setPreviewImage(null);
    setAmount('');
    setReason('');
    setPaymentMode('');
    setManualDate('');
    setManualTime('');
    onClose();
  };

  const handleAddAnotherBill = (e) => {
    e.preventDefault();
    confirm('Save and add new bill !');
    setPreviewImage(null);
    setAmount('');
    setReason('');
    setPaymentMode('');
    setManualDate('');
    setManualTime('');
    
  };

  const handleAutoDateToggle = (value) => {
    setAutoDateEnabled(value);
  };

  return (
    <div className="modal-overlay">
      <div className="modal-form">
        <button className="close-button" onClick={onClose}>×</button>
        <h2 className='model-title'>{categoryIcon} {categoryName}</h2>
        <div className="tools">
          <AutoDate checked={autoDateEnabled} onToggle={handleAutoDateToggle} />
        </div>

        <form onSubmit={handleSubmit}>
          <div className="form-container">
            {/* Left Column for Form Fields */}
            <div className="form-left">
              {
                categoryName === "Others" && (
                  <div className="form-row">
                    <div className="form-group">
                      <label>Category</label>
                      <input type="text" placeholder="Customizable Category" />
                    </div>
                  </div>
                )
              }

              <div className="form-row">
                <div className="form-group">
                  <label>Payment Mode:</label>
                  <select
                    value={paymentMode}
                    onChange={(e) => setPaymentMode(e.target.value)}
                    required
                  >
                    <option value="">Select</option>
                    <option value="Cash">Cash</option>
                    <option value="Card">Card</option>
                    <option value="UPI">UPI</option>
                  </select>
                </div>
                <div className="form-group">
                  <label>Amount:</label>
                  <input
                    type="number"
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                    placeholder="Enter amount"
                    required
                  />
                </div>
              </div>

              {/* Date and Time Fields - Only show if autoDateEnabled is false */}
              {!autoDateEnabled && (
                <div className="form-row">
                  <div className="form-group">
                    <label>Date:</label>
                    <input
                      type="date"
                      value={manualDate}
                      onChange={(e) => setManualDate(e.target.value)}
                      required={!autoDateEnabled}
                    />
                  </div>
                  <div className="form-group">
                    <label>Time:</label>
                    <input
                      type="time"
                      value={manualTime}
                      onChange={(e) => setManualTime(e.target.value)}
                      required={!autoDateEnabled}
                    />
                  </div>
                </div>
              )}

              <div className="form-row">
                <div className="form-group">
                  <label>Purpose:</label>
                  <input
                    type="text"
                    value={reason}
                    onChange={(e) => setReason(e.target.value)}
                    placeholder="Enter reason"
                    required
                  />
                </div>
                <div className="form-group" style={{ display: 'none' }}>
                  <label>Category:</label>
                  <input type="text" value={categoryName} disabled />
                </div>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label>Upload Bill:</label>
                  <input type="file" accept="image/*" onChange={handleFileChange} required />
                </div>
              </div>
            </div>

            {/* Right Column for Image Preview */}
            <div className="form-right">
                  <p>Image Preview:</p>

              {previewImage && (
                
                <div className="image-preview">
                  <img src={previewImage} alt="Uploaded Bill Preview" />
                </div>
              )}
            </div>
          </div>

          <div className="save-btn-container">
            <button type="submit" className="save-btn">Save Bill</button>
            <button
              type="button"
              className="add-another-btn"
              onClick={handleAddAnotherBill}
            >
              Add Another Bill
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default CategoryModal;
