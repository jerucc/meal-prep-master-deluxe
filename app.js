/* Inside injectIntenseDashboardStyles() — replace modal & scan styles with this */
.modal {
  display: none !important;
  position: fixed !important;
  inset: 0 !important;
  z-index: 999 !important;
  background: rgba(3, 3, 7, 0.84) !important;
  backdrop-filter: blur(8px) !important;
  align-items: center !important;
  justify-content: center !important;
  padding: 16px !important;
}
.modal.open { display: flex !important; }

.modal-card {
  background: rgba(15, 14, 25, 0.96) !important;
  color: #f7f6fb !important;
  border: 1px solid rgba(255, 77, 125, 0.45) !important;
  border-radius: 18px !important;
  padding: 18px !important;
  max-width: 460px !important;
  width: 100% !important;
  max-height: 88vh !important;
  overflow-y: auto !important;
  box-shadow: 0 20px 50px rgba(0, 0, 0, 0.75) !important;
}

.modal-head {
  display: flex !important;
  align-items: center !important;
  justify-content: space-between !important;
  gap: 12px !important;
  padding-bottom: 10px !important;
  margin-bottom: 14px !important;
  border-bottom: 1px solid rgba(255, 255, 255, 0.1) !important;
}

.scan-stack {
  display: flex !important;
  flex-direction: column !important;
  gap: 12px !important;
}

.scan-section {
  background: rgba(255, 255, 255, 0.03) !important;
  border: 1px solid rgba(255, 255, 255, 0.1) !important;
  border-radius: 12px !important;
  padding: 12px !important;
  display: flex !important;
  flex-direction: column !important;
  gap: 8px !important;
}

.scan-field-label {
  display: flex !important;
  flex-direction: column !important;
  gap: 6px !important;
  font-size: 12.5px !important;
  font-weight: 600 !important;
  color: #d8d2e8 !important;
}

.scan-toolbar {
  display: flex !important;
  align-items: center !important;
  gap: 8px !important;
  flex-wrap: wrap !important;
}

.scan-btn-secondary {
  background: rgba(255, 255, 255, 0.07) !important;
  color: #ffffff !important;
  border: 1px solid rgba(255, 77, 125, 0.45) !important;
  border-radius: 10px !important;
  padding: 8px 12px !important;
  font-size: 12.5px !important;
  font-weight: 600 !important;
  cursor: pointer !important;
}

.scan-btn-primary {
  background: linear-gradient(90deg, #ff9f00 0%, #ffb703 100%) !important;
  color: #110b00 !important;
  border: none !important;
  border-radius: 10px !important;
  padding: 9px 14px !important;
  font-size: 13px !important;
  font-weight: 800 !important;
  cursor: pointer !important;
  flex: 1 !important;
}

.scan-btn-ghost {
  background: transparent !important;
  color: #c8c0dc !important;
  border: 1px solid rgba(255, 255, 255, 0.18) !important;
  border-radius: 10px !important;
  padding: 9px 12px !important;
  font-size: 12.5px !important;
  font-weight: 600 !important;
  cursor: pointer !important;
}

.scan-footer {
  display: flex !important;
  align-items: center !important;
  gap: 10px !important;
  margin-top: 4px !important;
}

.scan-status {
  font-size: 12px !important;
  color: #b7aed0 !important;
  min-height: 16px !important;
}
