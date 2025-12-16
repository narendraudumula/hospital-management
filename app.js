// Hospital Management System - Complete Implementation with Full UPI Payment Support
let hospitalData = {
    patients: [],
    doctors: [
        {
            id: 'DR-001',
            name: 'Dr. Emily Roberts',
            specialty: 'Cardiology',
            email: 'emily.roberts@hospital.com',
            phone: '(555) 100-0001',
            experience: '12'
        },
        {
            id: 'DR-002',
            name: 'Dr. David Smith',
            specialty: 'Neurology',
            email: 'david.smith@hospital.com',
            phone: '(555) 100-0002',
            experience: '15'
        },
        {
            id: 'DR-003',
            name: 'Dr. Sarah Johnson',
            specialty: 'Pediatrics',
            email: 'sarah.johnson@hospital.com',
            phone: '(555) 100-0003',
            experience: '8'
        },
        {
            id: 'DR-004',
            name: 'Dr. Michael Chen',
            specialty: 'Orthopedics',
            email: 'michael.chen@hospital.com',
            phone: '(555) 100-0004',
            experience: '10'
        }
    ],
    appointments: [],
    invoices: [],
    medicalRecords: []
};

// Load data from localStorage
function loadData() {
    const saved = localStorage.getItem('hospitalData');
    if (saved) {
        hospitalData = JSON.parse(saved);
    }
    updateDashboard();
}

// Save data to localStorage
function saveData() {
    localStorage.setItem('hospitalData', JSON.stringify(hospitalData));
    updateDashboard();
}

// Generate unique ID
function generateId(prefix) {
    const timestamp = Date.now();
    const random = Math.floor(Math.random() * 1000);
    return `${prefix}-${timestamp}-${random}`;
}

// Calculate age from date of birth
function calculateAge(dob) {
    const birthDate = new Date(dob);
    const today = new Date();
    let age = today.getFullYear() - birthDate.getFullYear();
    const monthDiff = today.getMonth() - birthDate.getMonth();
    if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
        age--;
    }
    return age;
}

// Get initials from name
function getInitials(name) {
    return name.split(' ').map(n => n[0]).join('').toUpperCase();
}

// Format date
function formatDate(date) {
    return new Date(date).toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric'
    });
}

// Show notification
function showNotification(message, type = 'success') {
    const notification = document.createElement('div');
    notification.className = `notification notification-${type}`;
    notification.textContent = message;
    notification.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        padding: 16px 24px;
        background: ${type === 'success' ? 'rgba(34, 197, 94, 0.9)' : 'rgba(239, 68, 68, 0.9)'};
        color: white;
        border-radius: 12px;
        box-shadow: 0 10px 25px rgba(0, 0, 0, 0.3);
        z-index: 10000;
        animation: slideIn 0.3s ease;
    `;
    document.body.appendChild(notification);
    setTimeout(() => {
        notification.style.animation = 'slideOut 0.3s ease';
        setTimeout(() => notification.remove(), 300);
    }, 3000);
}

// Add animation styles
const style = document.createElement('style');
style.textContent = `
    @keyframes slideIn {
        from { transform: translateX(400px); opacity: 0; }
        to { transform: translateX(0); opacity: 1; }
    }
    @keyframes slideOut {
        from { transform: translateX(0); opacity: 1; }
        to { transform: translateX(400px); opacity: 0; }
    }
`;
document.head.appendChild(style);

// NAVIGATION
function initNavigation() {
    const navItems = document.querySelectorAll('.nav-item');
    const pages = document.querySelectorAll('.page');

    navItems.forEach(item => {
        item.addEventListener('click', (e) => {
            e.preventDefault();
            const pageName = item.dataset.page;

            navItems.forEach(nav => nav.classList.remove('active'));
            item.classList.add('active');

            pages.forEach(page => page.classList.remove('active'));
            document.getElementById(`${pageName}-page`).classList.add('active');

            loadPageData(pageName);
        });
    });
}

function loadPageData(pageName) {
    switch (pageName) {
        case 'patients':
            renderPatientsTable();
            break;
        case 'appointments':
            renderAppointmentsList();
            break;
        case 'doctors':
            renderDoctorsGrid();
            break;
        case 'billing':
            renderInvoicesTable();
            break;
    }
}

// DASHBOARD
function updateDashboard() {
    document.getElementById('totalPatients').textContent = hospitalData.patients.length;
    document.getElementById('totalAppointments').textContent = hospitalData.appointments.length;
    document.getElementById('totalDoctors').textContent = hospitalData.doctors.length;

    const totalRevenue = hospitalData.invoices
        .filter(inv => inv.status === 'paid')
        .reduce((sum, inv) => sum + parseFloat(inv.amount), 0);
    document.getElementById('totalRevenue').textContent = `$${totalRevenue.toFixed(2)}`;
}

// PATIENTS MANAGEMENT
function renderPatientsTable(patients = hospitalData.patients) {
    const tbody = document.getElementById('patientsTableBody');
    if (!tbody) return;

    if (patients.length === 0) {
        tbody.innerHTML = '<tr><td colspan="7" style="text-align:center; padding:2rem;">No patients found</td></tr>';
        return;
    }

    tbody.innerHTML = patients.map(patient => `
        <tr>
            <td>${patient.id}</td>
            <td>${patient.firstName} ${patient.lastName}</td>
            <td>${patient.age}</td>
            <td>${patient.gender}</td>
            <td>${patient.phone}</td>
            <td><span class="badge badge-success">Active</span></td>
            <td>
                <button class="btn-icon" onclick="viewPatient('${patient.id}')" title="View">
                    <svg viewBox="0 0 24 24" fill="none" width="16" height="16">
                        <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" stroke="currentColor" stroke-width="2"/>
                        <circle cx="12" cy="12" r="3" stroke="currentColor" stroke-width="2"/>
                    </svg>
                </button>
                <button class="btn-icon" onclick="editPatient('${patient.id}')" title="Edit">
                    <svg viewBox="0 0 24 24" fill="none" width="16" height="16">
                        <path d="M11 4H4a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2v-7" stroke="currentColor" stroke-width="2"/>
                        <path d="M18.5 2.5a2.121 2.121 0 013 3L12 15l-4 1 1-4 9.5-9.5z" stroke="currentColor" stroke-width="2"/>
                    </svg>
                </button>
                <button class="btn-icon" onclick="deletePatient('${patient.id}')" title="Delete">
                    <svg viewBox="0 0 24 24" fill="none" width="16" height="16">
                        <path d="M3 6h18M19 6v14a2 2 0 01-2 2H7a2 2 0 01-2-2V6m3 0V4a2 2 0 012-2h4a2 2 0 012 2v2" stroke="currentColor" stroke-width="2"/>
                    </svg>
                </button>
            </td>
        </tr>
    `).join('');
}

function initPatientSearch() {
    const searchInput = document.getElementById('patientSearch');
    if (!searchInput) return;

    searchInput.addEventListener('input', (e) => {
        const searchTerm = e.target.value.toLowerCase();
        const filtered = hospitalData.patients.filter(patient =>
            patient.firstName.toLowerCase().includes(searchTerm) ||
            patient.lastName.toLowerCase().includes(searchTerm) ||
            patient.id.toLowerCase().includes(searchTerm) ||
            patient.phone.includes(searchTerm)
        );
        renderPatientsTable(filtered);
    });
}

function viewPatient(patientId) {
    const patient = hospitalData.patients.find(p => p.id === patientId);
    if (!patient) return;

    const details = `
        <div style="padding: 1rem;">
            <p><strong>ID:</strong> ${patient.id}</p>
            <p><strong>Name:</strong> ${patient.firstName} ${patient.lastName}</p>
            <p><strong>Age:</strong> ${patient.age}</p>
            <p><strong>Gender:</strong> ${patient.gender}</p>
            <p><strong>Phone:</strong> ${patient.phone}</p>
            <p><strong>Email:</strong> ${patient.email || 'N/A'}</p>
            <p><strong>Blood Group:</strong> ${patient.bloodGroup || 'N/A'}</p>
            <p><strong>Address:</strong> ${patient.address || 'N/A'}</p>
            <p><strong>Emergency Contact:</strong> ${patient.emergencyContact || 'N/A'}</p>
        </div>
    `;
    showCustomModal('Patient Details', details);
}

function editPatient(patientId) {
    const patient = hospitalData.patients.find(p => p.id === patientId);
    if (!patient) return;

    const form = document.getElementById('addPatientForm');
    form.elements['firstName'].value = patient.firstName;
    form.elements['lastName'].value = patient.lastName;
    form.elements['dob'].value = patient.dob;
    form.elements['gender'].value = patient.gender;
    form.elements['phone'].value = patient.phone;
    form.elements['email'].value = patient.email || '';
    form.elements['address'].value = patient.address || '';
    form.elements['bloodGroup'].value = patient.bloodGroup || '';
    form.elements['emergencyContact'].value = patient.emergencyContact || '';

    form.dataset.editId = patientId;
    openModal('addPatientModal');
}

function deletePatient(patientId) {
    if (confirm('Are you sure you want to delete this patient?')) {
        hospitalData.patients = hospitalData.patients.filter(p => p.id !== patientId);
        saveData();
        renderPatientsTable();
        showNotification('Patient deleted successfully!');
    }
}

// APPOINTMENTS MANAGEMENT
function renderAppointmentsList() {
    const container = document.getElementById('appointmentsList');
    if (!container) return;

    if (hospitalData.appointments.length === 0) {
        container.innerHTML = '<div class="empty-state"><h3>No Appointments</h3><p>Schedule your first appointment</p></div>';
        return;
    }

    container.innerHTML = hospitalData.appointments.map(apt => {
        const patient = hospitalData.patients.find(p => p.id === apt.patientId);
        const doctor = hospitalData.doctors.find(d => d.id === apt.doctorId);

        return `
            <div class="appointment-item">
                <div style="flex: 1;">
                    <div style="font-weight: 600; margin-bottom: 0.25rem;">${patient ? patient.firstName + ' ' + patient.lastName : 'Unknown Patient'}</div>
                    <div style="font-size: 0.875rem; color: var(--text-secondary);">${apt.type}</div>
                    <div style="font-size: 0.875rem; color: var(--text-tertiary); margin-top: 0.25rem;">
                        ${formatDate(apt.date)} at ${apt.time}
                    </div>
                    <div style="font-size: 0.875rem; color: var(--text-tertiary);">
                        Doctor: ${doctor ? doctor.name : 'Unknown'}
                    </div>
                    ${apt.notes ? `<div style="font-size: 0.875rem; margin-top: 0.5rem;">Notes: ${apt.notes}</div>` : ''}
                </div>
                <div>
                    <span class="badge badge-success">${apt.status || 'Scheduled'}</span>
                </div>
            </div>
        `;
    }).join('');
}

function populateAppointmentSelects() {
    const patientSelect = document.getElementById('appointmentPatientSelect');
    const doctorSelect = document.getElementById('appointmentDoctorSelect');

    if (patientSelect) {
        patientSelect.innerHTML = '<option value="">Select Patient</option>' +
            hospitalData.patients.map(p =>
                `<option value="${p.id}">${p.firstName} ${p.lastName}</option>`
            ).join('');
    }

    if (doctorSelect) {
        doctorSelect.innerHTML = '<option value="">Select Doctor</option>' +
            hospitalData.doctors.map(d =>
                `<option value="${d.id}">${d.name} - ${d.specialty}</option>`
            ).join('');
    }
}

// DOCTORS MANAGEMENT
function renderDoctorsGrid() {
    const grid = document.getElementById('doctorsGrid');
    if (!grid) return;

    if (hospitalData.doctors.length === 0) {
        grid.innerHTML = '<div class="empty-state"><h3>No Doctors</h3><p>Add your first doctor</p></div>';
        return;
    }

    grid.innerHTML = hospitalData.doctors.map(doctor => `
        <div class="doctor-card">
            <div class="doctor-card-avatar">${getInitials(doctor.name)}</div>
            <div class="doctor-card-name">${doctor.name}</div>
            <div class="doctor-card-specialty">${doctor.specialty}</div>
            <div style="margin-top: 1rem; font-size: 0.875rem; color: var(--text-secondary);">
                <p>📧 ${doctor.email}</p>
                <p>📱 ${doctor.phone}</p>
                <p>🎓 ${doctor.experience} years experience</p>
            </div>
        </div>
    `).join('');
}

// MEDICAL RECORDS
function initRecordsSearch() {
    const searchBtn = document.getElementById('searchRecordBtn');
    const searchInput = document.getElementById('recordSearch');

    if (searchBtn && searchInput) {
        searchBtn.addEventListener('click', () => {
            const searchTerm = searchInput.value.toLowerCase();
            const patient = hospitalData.patients.find(p =>
                p.id.toLowerCase().includes(searchTerm) ||
                (p.firstName + ' ' + p.lastName).toLowerCase().includes(searchTerm)
            );

            const container = document.getElementById('recordsContent');
            if (patient) {
                const records = hospitalData.medicalRecords.filter(r => r.patientId === patient.id);
                container.innerHTML = `
                    <div style="padding: 1rem;">
                        <h3>${patient.firstName} ${patient.lastName}</h3>
                        <p><strong>ID:</strong> ${patient.id}</p>
                        <p><strong>Age:</strong> ${patient.age} | <strong>Gender:</strong> ${patient.gender}</p>
                        <p><strong>Blood Group:</strong> ${patient.bloodGroup || 'N/A'}</p>
                        <hr style="margin: 1.5rem 0; border-color: var(--border-primary);">
                        <h4>Medical History</h4>
                        ${records.length > 0 ? records.map(r => `
                            <div style="margin-top: 1rem; padding: 1rem; background: var(--bg-tertiary); border-radius: 0.5rem;">
                                <p><strong>Date:</strong> ${formatDate(r.date)}</p>
                                <p><strong>Doctor:</strong> ${r.doctor}</p>
                                <p><strong>Diagnosis:</strong> ${r.diagnosis}</p>
                                <p><strong>Treatment:</strong> ${r.treatment}</p>
                                ${r.notes ? `<p><strong>Notes:</strong> ${r.notes}</p>` : ''}
                            </div>
                        `).join('') : '<p>No medical records found</p>'}
                    </div>
                `;
            } else {
                container.innerHTML = '<div class="empty-state"><h3>Patient Not Found</h3><p>No patient found with that ID or name</p></div>';
            }
        });
    }
}

// BILLING & PAYMENTS
function renderInvoicesTable() {
    const tbody = document.getElementById('invoicesTableBody');
    if (!tbody) return;

    if (hospitalData.invoices.length === 0) {
        tbody.innerHTML = '<tr><td colspan="6" style="text-align:center; padding:2rem;">No invoices found</td></tr>';
        return;
    }

    tbody.innerHTML = hospitalData.invoices.map(invoice => {
        const patient = hospitalData.patients.find(p => p.id === invoice.patientId);
        return `
            <tr>
                <td>${invoice.id}</td>
                <td>${patient ? patient.firstName + ' ' + patient.lastName : 'Unknown'}</td>
                <td>${formatDate(invoice.date)}</td>
                <td>$${parseFloat(invoice.amount).toFixed(2)}</td>
                <td><span class="badge badge-${invoice.status}">${invoice.status}</span></td>
                <td>
                    <button class="btn-icon" onclick="viewInvoice('${invoice.id}')" title="View">
                        <svg viewBox="0 0 24 24" fill="none" width="16" height="16">
                            <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" stroke="currentColor" stroke-width="2"/>
                            <circle cx="12" cy="12" r="3" stroke="currentColor" stroke-width="2"/>
                        </svg>
                    </button>
                    ${invoice.status === 'pending' ? `
                        <button class="btn-icon" onclick="initiatePayment('${invoice.id}')" title="Pay">
                            <svg viewBox="0 0 24 24" fill="none" width="16" height="16">
                                <path d="M12 1V23M17 5H9.5C8.57174 5 7.6815 5.36875 7.02513 6.02513C6.36875 6.6815 6 7.57174 6 8.5C6 9.42826 6.36875 10.3185 7.02513 10.9749C7.6815 11.6313 8.57174 12 9.5 12H14.5C15.4283 12 16.3185 12.3687 16.9749 13.0251C17.6313 13.6815 18 14.5717 18 15.5C18 16.4283 17.6313 17.3185 16.9749 17.9749C16.3185 18.6313 15.4283 19 14.5 19H6" stroke="currentColor" stroke-width="2"/>
                            </svg>
                        </button>
                    ` : ''}
                    <button class="btn-icon" onclick="printInvoice('${invoice.id}')" title="Print">
                        <svg viewBox="0 0 24 24" fill="none" width="16" height="16">
                            <path d="M6 9V2h12v7M6 18H4a2 2 0 01-2-2v-5a2 2 0 012-2h16a2 2 0 012 2v5a2 2 0 01-2 2h-2" stroke="currentColor" stroke-width="2"/>
                            <rect x="6" y="14" width="12" height="8" stroke="currentColor" stroke-width="2"/>
                        </svg>
                    </button>
                </td>
            </tr>
        `;
    }).join('');
}

function viewInvoice(invoiceId) {
    const invoice = hospitalData.invoices.find(inv => inv.id === invoiceId);
    if (!invoice) return;

    const patient = hospitalData.patients.find(p => p.id === invoice.patientId);
    const details = `
        <div style="padding: 1rem;">
            <p><strong>Invoice ID:</strong> ${invoice.id}</p>
            <p><strong>Patient:</strong> ${patient ? patient.firstName + ' ' + patient.lastName : 'Unknown'}</p>
            <p><strong>Date:</strong> ${formatDate(invoice.date)}</p>
            <p><strong>Amount:</strong> $${parseFloat(invoice.amount).toFixed(2)}</p>
            <p><strong>Status:</strong> <span class="badge badge-${invoice.status}">${invoice.status}</span></p>
            <hr style="margin: 1rem 0; border-color: var(--border-primary);">
            <p><strong>Description:</strong></p>
            <p>${invoice.description}</p>
            ${invoice.paymentMethod ? `<p><strong>Payment Method:</strong> ${invoice.paymentMethod.toUpperCase()}</p>` : ''}
            ${invoice.paymentDetails ? `<p><strong>Payment Details:</strong> ${invoice.paymentDetails}</p>` : ''}
            ${invoice.paymentDate ? `<p><strong>Payment Date:</strong> ${formatDate(invoice.paymentDate)}</p>` : ''}
        </div>
    `;
    showCustomModal('Invoice Details', details);
}

function initiatePayment(invoiceId) {
    const invoice = hospitalData.invoices.find(inv => inv.id === invoiceId);
    if (!invoice) return;

    const patient = hospitalData.patients.find(p => p.id === invoice.patientId);
    const paymentDetails = document.getElementById('paymentDetails');
    paymentDetails.innerHTML = `
        <div style="padding: 1rem; background: var(--bg-tertiary); border-radius: 0.5rem;">
            <h4>Invoice: ${invoice.id}</h4>
            <p>Patient: ${patient ? patient.firstName + ' ' + patient.lastName : 'Unknown'}</p>
            <p>Amount: <strong style="font-size: 1.5rem; color: var(--primary-500);">$${parseFloat(invoice.amount).toFixed(2)}</strong></p>
        </div>
    `;

    const paymentModal = document.getElementById('paymentModal');
    paymentModal.dataset.invoiceId = invoiceId;

    const paymentMethod = document.getElementById('paymentMethod');
    paymentMethod.addEventListener('change', updatePaymentMethodDetails);
    updatePaymentMethodDetails();

    openModal('paymentModal');
}

function updatePaymentMethodDetails() {
    const method = document.getElementById('paymentMethod').value;
    const detailsDiv = document.getElementById('paymentMethodDetails');

    if (method === 'upi') {
        detailsDiv.innerHTML = `
            <div class="form-group">
                <label>UPI ID</label>
                <input type="text" id="upiId" class="form-input" placeholder="yourname@upi (e.g., 9876543210@paytm)" required>
                <p style="font-size: 0.75rem; color: var(--text-tertiary); margin-top: 0.5rem;">Enter your UPI ID with @ symbol</p>
            </div>
        `;
    } else if (method === 'netbanking') {
        detailsDiv.innerHTML = `
            <div class="form-group">
                <label>Select Bank</label>
                <select id="bankName" class="form-input" required>
                    <option value="">Select Bank</option>
                    <option value="SBI">State Bank of India</option>
                    <option value="HDFC">HDFC Bank</option>
                    <option value="ICICI">ICICI Bank</option>
                    <option value="Axis">Axis Bank</option>
                    <option value="PNB">Punjab National Bank</option>
                    <option value="BOB">Bank of Baroda</option>
                    <option value="Kotak">Kotak Mahindra Bank</option>
                </select>
            </div>
        `;
    } else {
        detailsDiv.innerHTML = '<p style="color: var(--text-secondary);">Cash payment will be recorded upon receipt</p>';
    }
}

function processPayment() {
    const invoiceId = document.getElementById('paymentModal').dataset.invoiceId;
    const invoice = hospitalData.invoices.find(inv => inv.id === invoiceId);
    if (!invoice) return;

    const paymentMethod = document.getElementById('paymentMethod').value;
    let paymentDetails = '';

    // Validate payment method specific fields
    if (paymentMethod === 'upi') {
        const upiId = document.getElementById('upiId')?.value;
        if (!upiId) {
            showNotification('Please enter UPI ID', 'error');
            return;
        }
        if (!upiId.includes('@')) {
            showNotification('Please enter a valid UPI ID (e.g., 9876543210@paytm)', 'error');
            return;
        }
        paymentDetails = `UPI ID: ${upiId}`;
    } else if (paymentMethod === 'netbanking') {
        const bankName = document.getElementById('bankName')?.value;
        if (!bankName) {
            showNotification('Please select a bank', 'error');
            return;
        }
        paymentDetails = `Bank: ${bankName}`;
    } else {
        paymentDetails = 'Cash Payment';
    }

    // Update invoice
    invoice.status = 'paid';
    invoice.paymentMethod = paymentMethod;
    invoice.paymentDetails = paymentDetails;
    invoice.paymentDate = new Date().toISOString().split('T')[0];

    saveData();
    renderInvoicesTable();
    closeModal('paymentModal');

    showNotification(`Payment successful via ${paymentMethod.toUpperCase()}!`);

    // Auto-print receipt
    setTimeout(() => printInvoice(invoiceId), 500);
}

function printInvoice(invoiceId) {
    const invoice = hospitalData.invoices.find(inv => inv.id === invoiceId);
    if (!invoice) return;

    const patient = hospitalData.patients.find(p => p.id === invoice.patientId);

    const printWindow = window.open('', '_blank');
    printWindow.document.write(`
        <!DOCTYPE html>
        <html>
        <head>
            <title>Invoice - ${invoice.id}</title>
            <style>
                body { 
                    font-family: Arial, sans-serif; 
                    padding: 2rem; 
                    max-width: 800px; 
                    margin: 0 auto;
                }
                .header { 
                    border-bottom: 3px solid #7c3aed; 
                    padding-bottom: 1rem; 
                    margin-bottom: 2rem; 
                    display: flex;
                    justify-content: space-between;
                    align-items: center;
                }
                .logo {
                    font-size: 2rem;
                    font-weight: bold;
                    color: #7c3aed;
                }
                .invoice-title {
                    font-size: 1.5rem;
                    color: #333;
                }
                .details { 
                    margin: 1.5rem 0; 
                    display: grid;
                    grid-template-columns: 1fr 1fr;
                    gap: 1rem;
                }
                .detail-group {
                    padding: 1rem;
                    background: #f9fafb;
                    border-radius: 8px;
                }
                .detail-label {
                    font-size: 0.875rem;
                    color: #666;
                    margin-bottom: 0.25rem;
                }
                .detail-value {
                    font-size: 1rem;
                    font-weight: 600;
                    color: #333;
                }
                .amount { 
                    font-size: 2.5rem; 
                    color: #7c3aed; 
                    font-weight: bold; 
                    text-align: center;
                    margin: 2rem 0;
                    padding: 1.5rem;
                    background: #f3f4f6;
                    border-radius: 12px;
                }
                .payment-info {
                    background: #ecfdf5;
                    border: 2px solid #10b981;
                    border-radius: 8px;
                    padding: 1rem;
                    margin: 1.5rem 0;
                }
                .payment-info h3 {
                    color: #059669;
                    margin: 0 0 0.5rem 0;
                }
                .footer { 
                    margin-top: 3rem; 
                    border-top: 2px solid #e5e7eb; 
                    padding-top: 1.5rem; 
                    text-align: center;
                }
                .footer p {
                    margin: 0.5rem 0;
                    color: #666;
                }
                .status-badge {
                    display: inline-block;
                    padding: 0.5rem 1rem;
                    background: #10b981;
                    color: white;
                    border-radius: 20px;
                    font-weight: 600;
                    font-size: 0.875rem;
                }
                @media print {
                    body { padding: 0; }
                }
            </style>
        </head>
        <body>
            <div class="header">
                <div>
                    <div class="logo">MediCare Pro</div>
                    <p style="margin: 0.5rem 0 0 0; color: #666;">Hospital Management System</p>
                </div>
                <div style="text-align: right;">
                    <div class="invoice-title">INVOICE</div>
                    <p style="margin: 0.5rem 0 0 0; color: #666;">#${invoice.id}</p>
                </div>
            </div>
            
            <div class="details">
                <div class="detail-group">
                    <div class="detail-label">Invoice Date</div>
                    <div class="detail-value">${formatDate(invoice.date)}</div>
                </div>
                <div class="detail-group">
                    <div class="detail-label">Patient Name</div>
                    <div class="detail-value">${patient ? patient.firstName + ' ' + patient.lastName : 'Unknown'}</div>
                </div>
                <div class="detail-group">
                    <div class="detail-label">Patient ID</div>
                    <div class="detail-value">${invoice.patientId}</div>
                </div>
                <div class="detail-group">
                    <div class="detail-label">Status</div>
                    <div class="detail-value"><span class="status-badge">${invoice.status.toUpperCase()}</span></div>
                </div>
            </div>
            
            <div style="margin: 2rem 0;">
                <h3 style="color: #333; margin-bottom: 1rem;">Service Description</h3>
                <p style="background: #f9fafb; padding: 1rem; border-radius: 8px; color: #666;">${invoice.description}</p>
            </div>
            
            <div class="amount">
                <div style="font-size: 1rem; color: #666; margin-bottom: 0.5rem;">Total Amount</div>
                $${parseFloat(invoice.amount).toFixed(2)}
            </div>
            
            ${invoice.paymentMethod ? `
                <div class="payment-info">
                    <h3>✓ Payment Received</h3>
                    <p style="margin: 0; color: #065f46;"><strong>Method:</strong> ${invoice.paymentMethod.toUpperCase()}</p>
                    <p style="margin: 0.25rem 0 0 0; color: #065f46;"><strong>Details:</strong> ${invoice.paymentDetails || 'N/A'}</p>
                    <p style="margin: 0.25rem 0 0 0; color: #065f46;"><strong>Date:</strong> ${formatDate(invoice.paymentDate)}</p>
                </div>
            ` : ''}
            
            <div class="footer">
                <p style="font-weight: 600; color: #7c3aed;">Thank you for choosing MediCare Pro!</p>
                <p style="font-size: 0.875rem; color: #999;">This is a computer-generated invoice and does not require a signature.</p>
                <p style="font-size: 0.75rem; color: #ccc; margin-top: 1rem;">Generated on ${new Date().toLocaleString()}</p>
            </div>
        </body>
        </html>
    `);
    printWindow.document.close();
    printWindow.print();
}

function populateInvoicePatientSelect() {
    const select = document.getElementById('invoicePatientSelect');
    if (select) {
        select.innerHTML = '<option value="">Select Patient</option>' +
            hospitalData.patients.map(p =>
                `<option value="${p.id}">${p.firstName} ${p.lastName}</option>`
            ).join('');
    }
}

// MODALS
function openModal(modalId) {
    const modal = document.getElementById(modalId);
    if (modal) {
        modal.classList.add('active');
    }
}

function closeModal(modalId) {
    const modal = document.getElementById(modalId);
    if (modal) {
        modal.classList.remove('active');
    }
}

function showCustomModal(title, content) {
    const existingModal = document.getElementById('customModal');
    if (existingModal) existingModal.remove();

    const modal = document.createElement('div');
    modal.id = 'customModal';
    modal.className = 'modal active';
    modal.innerHTML = `
        <div class="modal-content">
            <div class="modal-header">
                <h3>${title}</h3>
                <button class="modal-close" onclick="document.getElementById('customModal').remove()">×</button>
            </div>
            ${content}
            <div class="modal-footer">
                <button class="btn-secondary" onclick="document.getElementById('customModal').remove()">Close</button>
            </div>
        </div>
    `;
    document.body.appendChild(modal);

    modal.addEventListener('click', (e) => {
        if (e.target === modal) modal.remove();
    });
}

// FORM HANDLERS
function initForms() {
    // Patient Form
    const patientForm = document.getElementById('addPatientForm');
    if (patientForm) {
        patientForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const formData = new FormData(patientForm);

            const patientData = {
                id: patientForm.dataset.editId || generateId('PT'),
                firstName: formData.get('firstName'),
                lastName: formData.get('lastName'),
                dob: formData.get('dob'),
                age: calculateAge(formData.get('dob')),
                gender: formData.get('gender'),
                phone: formData.get('phone'),
                email: formData.get('email'),
                address: formData.get('address'),
                bloodGroup: formData.get('bloodGroup'),
                emergencyContact: formData.get('emergencyContact')
            };

            if (patientForm.dataset.editId) {
                const index = hospitalData.patients.findIndex(p => p.id === patientForm.dataset.editId);
                hospitalData.patients[index] = patientData;
                delete patientForm.dataset.editId;
            } else {
                hospitalData.patients.push(patientData);
            }

            saveData();
            renderPatientsTable();
            closeModal('addPatientModal');
            patientForm.reset();
            showNotification('Patient saved successfully!');
        });
    }

    // Appointment Form
    const appointmentForm = document.getElementById('addAppointmentForm');
    if (appointmentForm) {
        appointmentForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const formData = new FormData(appointmentForm);

            const appointmentData = {
                id: generateId('APT'),
                patientId: formData.get('patientId'),
                doctorId: formData.get('doctorId'),
                date: formData.get('date'),
                time: formData.get('time'),
                type: formData.get('type'),
                notes: formData.get('notes'),
                status: 'Scheduled'
            };

            hospitalData.appointments.push(appointmentData);
            saveData();
            renderAppointmentsList();
            closeModal('addAppointmentModal');
            appointmentForm.reset();
            showNotification('Appointment scheduled successfully!');
        });
    }

    // Doctor Form
    const doctorForm = document.getElementById('addDoctorForm');
    if (doctorForm) {
        doctorForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const formData = new FormData(doctorForm);

            const doctorData = {
                id: generateId('DR'),
                name: formData.get('name'),
                specialty: formData.get('specialty'),
                email: formData.get('email'),
                phone: formData.get('phone'),
                experience: formData.get('experience')
            };

            hospitalData.doctors.push(doctorData);
            saveData();
            renderDoctorsGrid();
            closeModal('addDoctorModal');
            doctorForm.reset();
            showNotification('Doctor added successfully!');
        });
    }

    // Invoice Form
    const invoiceForm = document.getElementById('createInvoiceForm');
    if (invoiceForm) {
        invoiceForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const formData = new FormData(invoiceForm);

            const invoiceData = {
                id: generateId('INV'),
                patientId: formData.get('patientId'),
                date: new Date().toISOString().split('T')[0],
                amount: formData.get('amount'),
                description: formData.get('description'),
                status: 'pending'
            };

            hospitalData.invoices.push(invoiceData);
            saveData();
            renderInvoicesTable();
            closeModal('createInvoiceModal');
            invoiceForm.reset();
            showNotification('Invoice created successfully!');
        });
    }
}

// INITIALIZATION
document.addEventListener('DOMContentLoaded', () => {
    loadData();
    initNavigation();
    initForms();
    initPatientSearch();
    initRecordsSearch();

    // Button event listeners
    document.getElementById('addPatientBtn')?.addEventListener('click', () => {
        document.getElementById('addPatientForm').reset();
        delete document.getElementById('addPatientForm').dataset.editId;
        openModal('addPatientModal');
    });

    document.getElementById('addAppointmentBtn')?.addEventListener('click', () => {
        populateAppointmentSelects();
        openModal('addAppointmentModal');
    });

    document.getElementById('addDoctorBtn')?.addEventListener('click', () => {
        openModal('addDoctorModal');
    });

    document.getElementById('createInvoiceBtn')?.addEventListener('click', () => {
        populateInvoicePatientSelect();
        openModal('createInvoiceModal');
    });

    // Menu toggle for mobile
    document.getElementById('menuToggle')?.addEventListener('click', () => {
        document.getElementById('sidebar').classList.toggle('active');
    });

    showNotification('Welcome to MediCare Pro!');
});
