/**
 * Daily Construction Report - Main Application
 * Handles form management, data persistence, and user interactions
 */

// Application state
const App = {
    form: null,
    signaturePad: null,
    autoSaveTimer: null,
    autoSaveInterval: 3000, // Auto-save every 3 seconds
    storageKey: 'dailyConstructionReport',
    historyStorageKey: 'dailyConstructionReportHistory',
    currentViewingReport: null,

    init() {
        // Wait for DOM to be ready
        document.addEventListener('DOMContentLoaded', () => {
            this.form = document.getElementById('constructionReportForm');
            this.signaturePad = new SignaturePad('signatureCanvas', 'clearSignature');

            this.setupEventListeners();
            this.setupTabNavigation();
            this.initializeEquipmentTable();
            this.setCurrentDate();
            this.loadFormData();
            this.startAutoSave();
            this.initCollapsibleSections();
            this.renderHistory();
        });
    },

    setupEventListeners() {
        // Form buttons
        document.getElementById('submitForm').addEventListener('click', () => this.submitReport());
        document.getElementById('saveForm').addEventListener('click', () => this.saveFormData(true));
        document.getElementById('clearForm').addEventListener('click', () => this.clearForm());
        document.getElementById('printForm').addEventListener('click', () => this.printForm());
        document.getElementById('exportForm').addEventListener('click', () => this.exportToJSON());

        // Equipment table
        document.getElementById('addEquipmentRow').addEventListener('click', () => this.addEquipmentRow());

        // Form inputs - trigger auto-save
        this.form.addEventListener('input', () => {
            this.scheduleAutoSave();
        });

        // Signature pad - trigger auto-save
        const canvas = document.getElementById('signatureCanvas');
        canvas.addEventListener('mouseup', () => this.scheduleAutoSave());
        canvas.addEventListener('touchend', () => this.scheduleAutoSave());

        // Modal controls
        document.querySelectorAll('.modal-close').forEach(btn => {
            btn.addEventListener('click', () => this.closeModal());
        });

        document.getElementById('modalExportBtn').addEventListener('click', () => {
            if (this.currentViewingReport) {
                this.exportReportToJSON(this.currentViewingReport);
            }
        });

        document.getElementById('modalRestoreBtn').addEventListener('click', () => {
            if (this.currentViewingReport) {
                this.restoreReport(this.currentViewingReport);
            }
        });

        // Close modal on outside click
        document.getElementById('viewReportModal').addEventListener('click', (e) => {
            if (e.target.id === 'viewReportModal') {
                this.closeModal();
            }
        });
    },

    setupTabNavigation() {
        const tabButtons = document.querySelectorAll('.tab-btn');
        const tabContents = document.querySelectorAll('.tab-content');

        tabButtons.forEach(btn => {
            btn.addEventListener('click', () => {
                const targetTab = btn.getAttribute('data-tab');

                // Remove active class from all tabs and contents
                tabButtons.forEach(b => b.classList.remove('active'));
                tabContents.forEach(c => c.classList.remove('active'));

                // Add active class to clicked tab and corresponding content
                btn.classList.add('active');
                if (targetTab === 'current') {
                    document.getElementById('currentTab').classList.add('active');
                } else if (targetTab === 'history') {
                    document.getElementById('historyTab').classList.add('active');
                    this.renderHistory(); // Refresh history when tab is opened
                }
            });
        });
    },

    setCurrentDate() {
        const today = new Date().toISOString().split('T')[0];
        document.getElementById('signatureDate').value = today;

        // Set report date to today if empty
        if (!document.getElementById('reportDate').value) {
            document.getElementById('reportDate').value = today;
        }
    },

    initCollapsibleSections() {
        // Make sections collapsible on mobile only
        const isMobile = window.innerWidth <= 768;

        const headers = document.querySelectorAll('.form-section h2');
        headers.forEach(header => {
            header.addEventListener('click', () => {
                // Only allow collapsing on mobile
                if (window.innerWidth <= 768) {
                    const content = header.nextElementSibling;
                    const isCollapsed = content.classList.contains('collapsed');

                    if (isCollapsed) {
                        content.classList.remove('collapsed');
                        content.style.maxHeight = content.scrollHeight + 'px';
                        header.classList.remove('collapsed');
                    } else {
                        content.classList.add('collapsed');
                        content.style.maxHeight = '0';
                        header.classList.add('collapsed');
                    }
                }
            });
        });

        // Set initial max-height for smooth transitions
        const updateMaxHeights = () => {
            const contents = document.querySelectorAll('.section-content');
            contents.forEach(content => {
                if (!content.classList.contains('collapsed')) {
                    content.style.maxHeight = content.scrollHeight + 'px';
                }
            });
        };

        updateMaxHeights();
        window.addEventListener('resize', updateMaxHeights);
    },

    // Equipment Table Management
    initializeEquipmentTable() {
        // Add 5 default rows
        for (let i = 0; i < 5; i++) {
            this.addEquipmentRow();
        }
    },

    addEquipmentRow() {
        const tbody = document.getElementById('equipmentTableBody');
        const row = document.createElement('tr');

        row.innerHTML = `
            <td data-label="Name/Type"><input type="text" name="equipName[]" placeholder="Equipment name/type"></td>
            <td data-label="Make"><input type="text" name="equipMake[]" placeholder="Make"></td>
            <td data-label="Model"><input type="text" name="equipModel[]" placeholder="Model"></td>
            <td data-label="Hours Worked"><input type="number" name="equipHours[]" placeholder="Hours" min="0" step="0.5"></td>
            <td data-label="Type of Work"><input type="text" name="equipWork[]" placeholder="Work performed"></td>
            <td data-label="Action"><button type="button" class="btn btn-remove" onclick="App.removeEquipmentRow(this)">Remove</button></td>
        `;

        tbody.appendChild(row);
    },

    removeEquipmentRow(button) {
        const row = button.closest('tr');
        const tbody = document.getElementById('equipmentTableBody');

        // Keep at least one row
        if (tbody.children.length > 1) {
            row.remove();
            this.scheduleAutoSave();
        } else {
            alert('At least one equipment row must remain.');
        }
    },

    // Data Persistence
    getFormData() {
        const formData = {};

        // Get all simple form fields
        const inputs = this.form.querySelectorAll('input:not([name^="equip"]), textarea, select');
        inputs.forEach(input => {
            if (input.type === 'radio') {
                if (input.checked) {
                    formData[input.name] = input.value;
                }
            } else if (input.type === 'checkbox') {
                formData[input.name] = input.checked;
            } else {
                formData[input.name] = input.value;
            }
        });

        // Get equipment table data
        formData.equipment = [];
        const equipmentRows = document.querySelectorAll('#equipmentTableBody tr');
        equipmentRows.forEach(row => {
            const equipment = {
                name: row.querySelector('input[name="equipName[]"]').value,
                make: row.querySelector('input[name="equipMake[]"]').value,
                model: row.querySelector('input[name="equipModel[]"]').value,
                hours: row.querySelector('input[name="equipHours[]"]').value,
                work: row.querySelector('input[name="equipWork[]"]').value
            };
            formData.equipment.push(equipment);
        });

        // Get signature data
        formData.signature = this.signaturePad.getSignatureData();

        return formData;
    },

    setFormData(data) {
        if (!data) return;

        // Set simple form fields
        Object.keys(data).forEach(key => {
            if (key === 'equipment' || key === 'signature') return;

            const element = this.form.querySelector(`[name="${key}"]`);
            if (element) {
                if (element.type === 'radio') {
                    const radio = this.form.querySelector(`[name="${key}"][value="${data[key]}"]`);
                    if (radio) radio.checked = true;
                } else if (element.type === 'checkbox') {
                    element.checked = data[key];
                } else {
                    element.value = data[key];
                }
            }
        });

        // Set equipment table data
        if (data.equipment && data.equipment.length > 0) {
            // Clear existing rows
            const tbody = document.getElementById('equipmentTableBody');
            tbody.innerHTML = '';

            // Add rows with data
            data.equipment.forEach(equipment => {
                this.addEquipmentRow();
                const lastRow = tbody.lastElementChild;
                lastRow.querySelector('input[name="equipName[]"]').value = equipment.name || '';
                lastRow.querySelector('input[name="equipMake[]"]').value = equipment.make || '';
                lastRow.querySelector('input[name="equipModel[]"]').value = equipment.model || '';
                lastRow.querySelector('input[name="equipHours[]"]').value = equipment.hours || '';
                lastRow.querySelector('input[name="equipWork[]"]').value = equipment.work || '';
            });
        }

        // Set signature data
        if (data.signature) {
            this.signaturePad.setSignatureData(data.signature);
        }
    },

    saveFormData(showNotification = false) {
        try {
            const formData = this.getFormData();
            localStorage.setItem(this.storageKey, JSON.stringify(formData));

            if (showNotification) {
                this.showStatus('Form saved successfully!', 'saved');
            } else {
                this.showStatus('Auto-saved', 'saved');
            }

            return true;
        } catch (error) {
            console.error('Error saving form:', error);
            this.showStatus('Error saving form', 'error');
            return false;
        }
    },

    loadFormData() {
        try {
            const savedData = localStorage.getItem(this.storageKey);
            if (savedData) {
                const formData = JSON.parse(savedData);
                this.setFormData(formData);
                this.showStatus('Previous data loaded', 'saved');
            }
        } catch (error) {
            console.error('Error loading form:', error);
            this.showStatus('Error loading saved data', 'error');
        }
    },

    clearForm() {
        if (!confirm('Are you sure you want to clear the entire form? This action cannot be undone.')) {
            return;
        }

        // Reset the form
        this.form.reset();

        // Clear signature
        this.signaturePad.clear();

        // Reset equipment table
        const tbody = document.getElementById('equipmentTableBody');
        tbody.innerHTML = '';
        this.initializeEquipmentTable();

        // Reset dates
        this.setCurrentDate();

        // Clear localStorage
        localStorage.removeItem(this.storageKey);

        this.showStatus('Form cleared', 'saved');
    },

    // Auto-save functionality
    startAutoSave() {
        // Initial message
        this.showStatus('Auto-save enabled', 'saved');
    },

    scheduleAutoSave() {
        // Clear existing timer
        if (this.autoSaveTimer) {
            clearTimeout(this.autoSaveTimer);
        }

        // Show saving status
        this.showStatus('Saving...', 'saving');

        // Set new timer
        this.autoSaveTimer = setTimeout(() => {
            this.saveFormData(false);
        }, this.autoSaveInterval);
    },

    showStatus(message, type = '') {
        const statusElement = document.getElementById('autoSaveStatus');
        statusElement.textContent = message;
        statusElement.className = type;

        // Clear status after 3 seconds
        setTimeout(() => {
            statusElement.textContent = '';
            statusElement.className = '';
        }, 3000);
    },

    // Export functionality
    exportToJSON() {
        try {
            const formData = this.getFormData();
            const dataStr = JSON.stringify(formData, null, 2);
            const dataBlob = new Blob([dataStr], { type: 'application/json' });

            // Create download link
            const url = URL.createObjectURL(dataBlob);
            const link = document.createElement('a');
            link.href = url;

            // Use report date and number for filename
            const reportDate = formData.reportDate || 'unknown';
            const reportNo = formData.reportNo || 'report';
            link.download = `construction-report-${reportDate}-${reportNo}.json`;

            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
            URL.revokeObjectURL(url);

            this.showStatus('Report exported successfully', 'saved');
        } catch (error) {
            console.error('Error exporting:', error);
            this.showStatus('Error exporting report', 'error');
        }
    },

    // Print functionality
    printForm() {
        // Save before printing
        this.saveFormData(false);

        // Trigger browser print dialog
        window.print();
    },

    // Validation
    validateForm() {
        const requiredFields = this.form.querySelectorAll('[required]');
        let isValid = true;
        let missingFields = [];

        requiredFields.forEach(field => {
            if (!field.value) {
                isValid = false;
                field.style.borderColor = '#e74c3c';
                const label = this.form.querySelector(`label[for="${field.id}"]`);
                if (label) {
                    missingFields.push(label.textContent);
                }
            } else {
                field.style.borderColor = '';
            }
        });

        if (!isValid && missingFields.length > 0) {
            alert('Please fill in the following required fields:\n- ' + missingFields.join('\n- '));
        }

        return isValid;
    },

    // Submit Report - Save to history and clear form
    submitReport() {
        if (!this.validateForm()) {
            return;
        }

        if (!confirm('Submit this report? It will be saved to history and the form will be cleared for a new report.')) {
            return;
        }

        try {
            const formData = this.getFormData();

            // Add metadata
            const reportEntry = {
                id: Date.now(), // Unique ID
                submittedAt: new Date().toISOString(),
                ...formData
            };

            // Get existing history
            let history = this.getHistory();

            // Add new report to beginning of history
            history.unshift(reportEntry);

            // Save updated history
            localStorage.setItem(this.historyStorageKey, JSON.stringify(history));

            // Clear the form
            this.form.reset();
            this.signaturePad.clear();
            const tbody = document.getElementById('equipmentTableBody');
            tbody.innerHTML = '';
            this.initializeEquipmentTable();
            this.setCurrentDate();
            localStorage.removeItem(this.storageKey);

            this.showStatus('Report submitted successfully!', 'saved');

            // Switch to history tab to show the submitted report
            setTimeout(() => {
                const historyTabBtn = document.querySelector('.tab-btn[data-tab="history"]');
                historyTabBtn.click();
            }, 1000);

        } catch (error) {
            console.error('Error submitting report:', error);
            alert('Error submitting report. Please try again.');
        }
    },

    // History Management
    getHistory() {
        try {
            const historyData = localStorage.getItem(this.historyStorageKey);
            return historyData ? JSON.parse(historyData) : [];
        } catch (error) {
            console.error('Error loading history:', error);
            return [];
        }
    },

    renderHistory() {
        const historyList = document.getElementById('historyList');
        const history = this.getHistory();

        if (history.length === 0) {
            historyList.innerHTML = `
                <div class="history-empty">
                    <p>No submitted reports yet</p>
                    <small>Submit your first report to see it here</small>
                </div>
            `;
            return;
        }

        historyList.innerHTML = history.map(report => {
            const submittedDate = new Date(report.submittedAt);
            const formattedDate = submittedDate.toLocaleString();

            return `
                <div class="history-item" data-id="${report.id}">
                    <div class="history-item-header">
                        <div class="history-item-title">
                            <h3>Report #${report.reportNo || 'N/A'}</h3>
                            <div class="history-item-meta">
                                <strong>Report Date:</strong> ${report.reportDate || 'N/A'} |
                                <strong>Submitted:</strong> ${formattedDate}
                            </div>
                        </div>
                        <div class="history-item-actions">
                            <button class="btn btn-primary btn-sm" onclick="App.viewReport(${report.id})">View</button>
                            <button class="btn btn-secondary btn-sm" onclick="App.exportReportToJSON(${report.id})">Export</button>
                            <button class="btn btn-danger btn-sm" onclick="App.deleteReport(${report.id})">Delete</button>
                        </div>
                    </div>
                    <div class="history-item-details">
                        <p><strong>Location:</strong> ${report.location || 'N/A'}</p>
                        <p><strong>Company:</strong> ${report.company || 'N/A'}</p>
                        <p><strong>Preparer:</strong> ${report.preparerName || 'N/A'}</p>
                    </div>
                </div>
            `;
        }).join('');
    },

    viewReport(reportId) {
        const history = this.getHistory();
        const report = history.find(r => r.id === reportId);

        if (!report) {
            alert('Report not found');
            return;
        }

        this.currentViewingReport = report;
        const modal = document.getElementById('viewReportModal');
        const modalContent = document.getElementById('modalReportContent');

        // Build report details HTML
        let html = `
            <div class="report-detail-section">
                <h3>Report Information</h3>
                <div class="report-detail-row">
                    <span class="report-detail-label">Date:</span>
                    <span class="report-detail-value">${report.reportDate || 'N/A'}</span>
                </div>
                <div class="report-detail-row">
                    <span class="report-detail-label">Report No:</span>
                    <span class="report-detail-value">${report.reportNo || 'N/A'}</span>
                </div>
                <div class="report-detail-row">
                    <span class="report-detail-label">Location:</span>
                    <span class="report-detail-value">${report.location || 'N/A'}</span>
                </div>
                <div class="report-detail-row">
                    <span class="report-detail-label">Submitted:</span>
                    <span class="report-detail-value">${new Date(report.submittedAt).toLocaleString()}</span>
                </div>
            </div>

            <div class="report-detail-section">
                <h3>Contractor Information</h3>
                <div class="report-detail-row">
                    <span class="report-detail-label">Company:</span>
                    <span class="report-detail-value">${report.company || 'N/A'}</span>
                </div>
                <div class="report-detail-row">
                    <span class="report-detail-label">Contractor Ref:</span>
                    <span class="report-detail-value">${report.contractorRef || 'N/A'}</span>
                </div>
                <div class="report-detail-row">
                    <span class="report-detail-label">City File Number:</span>
                    <span class="report-detail-value">${report.cityFile || 'N/A'}</span>
                </div>
                <div class="report-detail-row">
                    <span class="report-detail-label">Proposal Number:</span>
                    <span class="report-detail-value">${report.proposalNo || 'N/A'}</span>
                </div>
            </div>

            <div class="report-detail-section">
                <h3>General Information</h3>
                <div class="report-detail-row">
                    <span class="report-detail-label">Working Day:</span>
                    <span class="report-detail-value">${report.workingDay ? report.workingDay.toUpperCase() : 'N/A'}</span>
                </div>
                <div class="report-detail-row">
                    <span class="report-detail-label">Impact:</span>
                    <span class="report-detail-value">${report.impact || 'N/A'}</span>
                </div>
                <div class="report-detail-row">
                    <span class="report-detail-label">Weather:</span>
                    <span class="report-detail-value">${report.weatherConditions || 'N/A'}</span>
                </div>
                <div class="report-detail-row">
                    <span class="report-detail-label">Temperature:</span>
                    <span class="report-detail-value">${report.tempLow || 'N/A'}°F - ${report.tempHigh || 'N/A'}°F</span>
                </div>
                <div class="report-detail-row">
                    <span class="report-detail-label">Comments:</span>
                    <span class="report-detail-value">${report.weatherComments || 'N/A'}</span>
                </div>
            </div>
        `;

        // Equipment section
        if (report.equipment && report.equipment.length > 0) {
            html += `
                <div class="report-detail-section">
                    <h3>Equipment Used</h3>
                    <table class="report-equipment-table">
                        <thead>
                            <tr>
                                <th>Name/Type</th>
                                <th>Make</th>
                                <th>Model</th>
                                <th>Hours</th>
                                <th>Work Performed</th>
                            </tr>
                        </thead>
                        <tbody>
                            ${report.equipment.map(eq => `
                                <tr>
                                    <td>${eq.name || ''}</td>
                                    <td>${eq.make || ''}</td>
                                    <td>${eq.model || ''}</td>
                                    <td>${eq.hours || ''}</td>
                                    <td>${eq.work || ''}</td>
                                </tr>
                            `).join('')}
                        </tbody>
                    </table>
                </div>
            `;
        }

        // Work details
        html += `
            <div class="report-detail-section">
                <h3>Coordination With Outside Agencies</h3>
                <p>${report.coordination || 'N/A'}</p>
            </div>

            <div class="report-detail-section">
                <h3>Work Activity</h3>
                <p>${report.workActivity || 'N/A'}</p>
            </div>

            <div class="report-detail-section">
                <h3>Additional Remarks</h3>
                <p>${report.additionalRemarks || 'N/A'}</p>
            </div>

            <div class="report-detail-section">
                <h3>Preparer Information</h3>
                <div class="report-detail-row">
                    <span class="report-detail-label">Name:</span>
                    <span class="report-detail-value">${report.preparerName || 'N/A'}</span>
                </div>
                <div class="report-detail-row">
                    <span class="report-detail-label">Title:</span>
                    <span class="report-detail-value">${report.preparerTitle || 'N/A'}</span>
                </div>
                <div class="report-detail-row">
                    <span class="report-detail-label">Signature Date:</span>
                    <span class="report-detail-value">${report.signatureDate || 'N/A'}</span>
                </div>
        `;

        if (report.signature) {
            html += `
                <div class="report-signature">
                    <strong>Signature:</strong><br>
                    <img src="${report.signature}" alt="Signature">
                </div>
            `;
        }

        html += `</div>`;

        modalContent.innerHTML = html;
        modal.classList.add('active');
    },

    closeModal() {
        const modal = document.getElementById('viewReportModal');
        modal.classList.remove('active');
        this.currentViewingReport = null;
    },

    restoreReport(report) {
        if (!confirm('Restore this report to the form? Current form data will be overwritten.')) {
            return;
        }

        this.setFormData(report);
        this.closeModal();

        // Switch to current tab
        const currentTabBtn = document.querySelector('.tab-btn[data-tab="current"]');
        currentTabBtn.click();

        this.showStatus('Report restored to form', 'saved');
    },

    exportReportToJSON(reportId) {
        let report;
        if (typeof reportId === 'object') {
            report = reportId; // Already a report object
        } else {
            const history = this.getHistory();
            report = history.find(r => r.id === reportId);
        }

        if (!report) {
            alert('Report not found');
            return;
        }

        try {
            const dataStr = JSON.stringify(report, null, 2);
            const dataBlob = new Blob([dataStr], { type: 'application/json' });

            const url = URL.createObjectURL(dataBlob);
            const link = document.createElement('a');
            link.href = url;

            const reportDate = report.reportDate || 'unknown';
            const reportNo = report.reportNo || 'report';
            link.download = `construction-report-${reportDate}-${reportNo}.json`;

            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
            URL.revokeObjectURL(url);

            this.showStatus('Report exported successfully', 'saved');
        } catch (error) {
            console.error('Error exporting:', error);
            alert('Error exporting report');
        }
    },

    deleteReport(reportId) {
        if (!confirm('Delete this report from history? This action cannot be undone.')) {
            return;
        }

        try {
            let history = this.getHistory();
            history = history.filter(r => r.id !== reportId);
            localStorage.setItem(this.historyStorageKey, JSON.stringify(history));
            this.renderHistory();
            this.showStatus('Report deleted', 'saved');
        } catch (error) {
            console.error('Error deleting report:', error);
            alert('Error deleting report');
        }
    }
};

// Initialize the application
App.init();

// Make App globally available for inline event handlers
window.App = App;
