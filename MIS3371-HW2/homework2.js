// =========================================================
// HOMEWORK 2 - External JavaScript File (homework2.js)
// Contains all modules and subroutines called from the form
// =========================================================

// =========================================================
// Global Real-Time Validation Function
// Called on 'oninput' for most fields
// =========================================================

function validateField(inputElement) {
    const errorSpanId = inputElement.id + 'Error';
    let errorSpan = document.getElementById(errorSpanId);

    // If no specific error span exists (like for Name fields), create one dynamically
    if (!errorSpan) {
        errorSpan = document.createElement('span');
        errorSpan.id = errorSpanId;
        errorSpan.className = 'error-message'; 
        // Insert the error span right after the input element
        inputElement.parentNode.insertBefore(errorSpan, inputElement.nextSibling);
    }
    
    // -----------------------------------------------------------------------
    // CRITICAL: This check runs on every single keystroke due to the 'oninput'
    // handler, ensuring the error message persists while typing/deleting.
    // -----------------------------------------------------------------------
    if (inputElement.checkValidity() === false) {
        // If the input is invalid (empty/fails pattern/minlength)
        inputElement.classList.add('invalid'); // **USE CSS CLASS**
        inputElement.classList.remove('valid');
        errorSpan.style.color = 'red';          // Ensures text is red
        
        // FIX FOR REDUNDANCY: Display the title content directly, which contains 
        // the full error message (e.g., "REQUIRED: Letters only...").
        if (inputElement.validationMessage) {
            errorSpan.textContent = inputElement.title; 
        } else {
            errorSpan.textContent = '';
        }
    } else {
        // If the input is valid (meets required, pattern, and length)
        inputElement.classList.add('valid'); // **USE CSS CLASS**
        inputElement.classList.remove('invalid');
        errorSpan.textContent = '';               // Clear the error message
    }
    
    // Special checks (REQUIRED for JS):
    // NOTE: Removed 'firstName' and 'lastName' from this check as it caused conflicts.
    // This complex validation is only needed for password and userid relationships.
    if (inputElement.id === 'password' || inputElement.id === 'repassword' || inputElement.id === 'userid') {
        validatePasswordFields();
    }
    
    if (inputElement.id === 'dob') {
        validateDOB(inputElement);
    }
    
    // Special check for the pain level slider value display
    if (inputElement.id === 'painLevel') {
        displayValue(inputElement.value, 'painValue');
    }
}


// =========================================================
// 1. DYNAMIC DATE RANGE CALCULATION & DOB Validation
// =========================================================
document.addEventListener('DOMContentLoaded', (event) => {
    const dobField = document.getElementById('dob');
    if (dobField) {
        const today = new Date();
        
        // Set Max Date (Cannot be in the future - today's date)
        const maxDate = today.toISOString().split('T')[0];
        dobField.setAttribute('max', maxDate);

        // Set Min Date (No older than 120 years ago)
        const minDateObj = new Date();
        minDateObj.setFullYear(today.getFullYear() - 120);
        const minDate = minDateObj.toISOString().split('T')[0];
        dobField.setAttribute('min', minDate);
    }
    
    // Initialize the pain level display on load
    const painLevelInput = document.getElementById('painLevel');
    if (painLevelInput) {
        // This ensures the initial "5 / 10" is displayed correctly
        displayValue(painLevelInput.value, 'painValue');
    }
});

// Function for advanced Date of Birth validation
function validateDOB(dobField) {
    const dobValue = dobField.value;
    const errorSpan = document.getElementById('dobError');

    // 1. Check if the date is empty or invalid
    if (!dobValue || dobField.checkValidity() === false) {
        if (errorSpan) errorSpan.textContent = 'REQUIRED: Invalid date format.';
        dobField.classList.add('invalid'); // **USE CSS CLASS**
        dobField.classList.remove('valid');
        return false;
    }
    
    // 2. Check future date 
    const dob = new Date(dobValue);
    const today = new Date();

    if (dob > today) {
        if (errorSpan) errorSpan.textContent = 'REQUIRED: Date of birth cannot be in the future.';
        dobField.classList.add('invalid'); // **USE CSS CLASS**
        dobField.classList.remove('valid');
        return false;
    }
    
    // If all checks pass
    if (errorSpan) errorSpan.textContent = '';
    dobField.classList.add('valid'); // **USE CSS CLASS**
    dobField.classList.remove('invalid');
    return true;
}


// =========================================================
// 2. PASSWORD VALIDATION (Absolute JS Requirement)
// Consolidated logic for single primary error message.
// =========================================================

function validatePasswordFields() {
    const pw1 = document.getElementById('password');
    const pw2 = document.getElementById('repassword');
    const pwError = document.getElementById('passwordError'); 
    const confirmError = document.getElementById('passwordConfirmError'); 
    let isValid = true;
    let errorMessage = '';
    
    // --- 1. Check Password Complexity (Most Critical Check) ---
    const complexityRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[!@#%^&*()_\-+=\/<>.,`~])[A-Za-z\d!@#%^&*()_\-+=\/<>.,`~]{8,30}$/;

    if (!complexityRegex.test(pw1.value)) {
        errorMessage = 'REQUIRED: Password lacks complexity (min 8 chars, 1 upper, 1 lower, 1 digit, 1 special).';
        isValid = false;
    } 
    
    // --- 2. Check Password vs. User ID / Name (Only if complexity passed) ---
    if (isValid) {
        const userId = document.getElementById('userid')?.value.toLowerCase() || '';
        const firstName = document.getElementById('firstName')?.value.toLowerCase() || '';
        const lastName = document.getElementById('lastName')?.value.toLowerCase() || '';
        const passwordLower = pw1.value.toLowerCase();

        if (passwordLower.includes(userId) || passwordLower.includes(firstName) || passwordLower.includes(lastName)) {
            errorMessage = 'REQUIRED: Password cannot contain your User ID or Name.';
            isValid = false;
        }
    }
    
    // --- 3. Update pw1/pwError based on complexity/inclusion checks ---
    if (!isValid) {
        if (pwError) pwError.textContent = errorMessage;
        pw1.classList.add('invalid'); // **USE CSS CLASS**
        pw1.classList.remove('valid');
    } else if (pw1.value.length > 0) {
        if (pwError) pwError.textContent = '';
        pw1.classList.add('valid'); // **USE CSS CLASS**
        pw1.classList.remove('invalid');
    } else {
        if (pwError) pwError.textContent = '';
        pw1.classList.remove('valid', 'invalid'); // Clear if empty
    }
    
    // --- 4. Check Password Match (Independent error in separate span) ---
    let matchCheckPassed = true;
    if (pw1.value !== pw2.value) {
        if (confirmError) confirmError.textContent = 'REQUIRED: Passwords do not match.';
        pw2.classList.add('invalid'); // **USE CSS CLASS**
        pw2.classList.remove('valid');
        matchCheckPassed = false;
    } else if (pw1.value.length > 0 && pw1.value === pw2.value) {
        if (confirmError) confirmError.textContent = '';
        // Only mark pw2 as valid if pw1 (the complex one) is also valid
        if (isValid) {
            pw2.classList.add('valid'); // **USE CSS CLASS**
            pw2.classList.remove('invalid');
        } else {
             // If they match but pw1 is invalid, pw2 should reflect invalid state (usually neutral)
            pw2.classList.remove('valid', 'invalid');
        }
    } else {
        if (confirmError) confirmError.textContent = '';
        pw2.classList.remove('valid', 'invalid');
    }

    return isValid && matchCheckPassed;
}


// =========================================================
// 3. SLIDE BAR DYNAMIC VALUE (Customized for Pain Scale)
// =========================================================
function displayValue(value, spanId) {
    const valueSpan = document.getElementById(spanId);
    if (valueSpan) {
        // Custom formatting for Pain Level (0 to 10)
        if (spanId === 'painValue') {
            valueSpan.textContent = value + ' / 10';
        } else {
            // General fallback if another slider is added later
            valueSpan.textContent = value; 
        }
    }
}


// =========================================================
// 4. REVIEW/SUBMIT HANDLERS
// =========================================================

function handleReview() {
    // Focus on the first element with an error message to make it visible
    const firstInvalidElement = document.querySelector('.invalid');

    if (!validateAllFinalChecks()) {
        if (firstInvalidElement) {
            firstInvalidElement.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }
        // IMPORTANT: Using console error instead of alert for better user experience in an IDE
        console.error("Please correct all form errors before reviewing.");
        return;
    }

    const formData = gatherFormData();
    displayReview(formData);
}

function handleSubmission() {
    const firstInvalidElement = document.querySelector('.invalid');

    if (validateAllFinalChecks()) {
        // IMPORTANT: Using console log instead of alert
        console.log("Form is valid! Submitting data (Data logged to console).");
        alert("Form is valid! Submitting to thankyou.html (Submission allowed).");
    } else {
        if (firstInvalidElement) {
            firstInvalidElement.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }
        // IMPORTANT: Using console error instead of alert
        console.error("Please correct all form errors before submitting.");
        alert("Please correct all form errors before submitting.");
    }
}

// Global final check function (runs validation logic not tied to a single field oninput)
function validateAllFinalChecks() {
    let finalCheckPassed = true;
    
    // Trigger browser's native HTML5 validation
    const form = document.getElementById('regForm');

    // Manually trigger validation on all required elements
    const requiredInputs = form.querySelectorAll('[required]');
    requiredInputs.forEach(input => {
        // We only call validateField for fields we have custom logic for or that are complex.
        // For basic required/pattern checks, we rely on checkValidity().
        if (input.id === 'dob' || input.id === 'password' || input.id === 'repassword' || input.id === 'userid') {
            validateField(input);
        } else if (!input.checkValidity()) {
             // For basic inputs, just apply the 'invalid' class if they fail native check
            input.classList.add('invalid');
            input.classList.remove('valid');
            finalCheckPassed = false;
        } else {
            input.classList.add('valid');
            input.classList.remove('invalid');
        }
    });

    // Run custom JS checks (These will set the classes)
    if (!validatePasswordFields()) {
        finalCheckPassed = false;
    }

    const dobField = document.getElementById('dob');
    if (dobField && !validateDOB(dobField)) {
        finalCheckPassed = false;
    }

    // Check if any element currently has the 'invalid' class
    if (form.querySelector('.invalid')) {
        finalCheckPassed = false;
    }
    
    return finalCheckPassed;
}


// -----------------------------------------------------------
// DATA GATHERING (Includes required processing)
// -----------------------------------------------------------
function gatherFormData() {
    const form = document.getElementById('regForm');
    const data = {};

    data.firstName = form.firstName.value;
    data.middleInitial = form.middleInitial.value;
    data.lastName = form.lastName.value;
    data.dob = form.dob.value;
    data.email = form.email.value;
    data.phone = form.phone.value;
    data.addr1 = form.addr1.value;
    data.addr2 = form.addr2.value;
    data.city = form.city.value;
    data.state = form.state.value;
    
    // Required Processing: Zip Code Truncation
    let zip = form.zip.value;
    data.zip = zip.length > 5 && zip.includes('-') ? zip.substring(0, 5) : zip;
    
    // Required Processing: User ID Lowercase Conversion
    data.userId = form.userid.value.toLowerCase(); 

    // Choices
    data.illness = Array.from(form.querySelectorAll('input[name="illness"]:checked'))
                        .map(cb => cb.value)
                        .join(', ');
    data.residence = form.querySelector('input[name="residence"]:checked')?.value || 'N/A';
    data.vax = form.querySelector('input[name="vax"]:checked')?.value || 'N/A';
    
    // UPDATED: Use the new pain level data
    data.painLevel = document.getElementById('painValue').textContent; 
    
    data.symptoms = form.symptoms.value;
    data.idNumber = form.ssn.value; 

    return data;
}

// -----------------------------------------------------------
// REVIEW DISPLAY (Secure DOM Manipulation)
// -----------------------------------------------------------
function displayReview(data) {
    const reviewContent = document.getElementById('reviewContent');
    const reviewArea = document.getElementById('reviewArea');
    
    if (!reviewContent || !reviewArea) {
        console.error("Review display elements not found (reviewContent or reviewArea).");
        return;
    }

    reviewContent.innerHTML = ''; 
    const table = document.createElement('table');
    
    // Helper function to create a review row
    const createRow = (label, value, status = 'pass') => {
        const row = table.insertRow();
        
        let cellLabel = row.insertCell();
        cellLabel.classList.add('review-label');
        cellLabel.textContent = label;
        
        let cellValue = row.insertCell();
        cellValue.classList.add('review-value');
        cellValue.innerHTML = value; 

        let cellStatus = row.insertCell();
        cellStatus.classList.add('review-status');
        
        if (status.includes('ERROR') || status.includes('REQUIRED')) {
            cellStatus.style.color = 'red';
        } else if (status === 'pass') {
            cellStatus.style.color = 'green';
        }
        cellStatus.textContent = status;
    };
    
    // Determine Status for Review Table
    const getStatus = (id) => {
        const inputElement = document.getElementById(id);
        if (inputElement && inputElement.classList.contains('invalid')) {
            const errorSpan = document.getElementById(id + 'Error');
            return errorSpan && errorSpan.textContent ? `ERROR: ${errorSpan.textContent}` : 'ERROR: Invalid format';
        }
        // Check for radio buttons manually if not required
        if ((id === 'residence' || id === 'vax') && !data[id]) {
            // Note: HTML 'required' handles this, but this is a fallback for review visibility
            return 'ERROR: Required selection missing';
        }

        return 'pass';
    };


    // Populate the table 
    
    // PERSONAL INFO
    createRow(
        "First, MI, Last Name", 
        `${data.firstName} ${data.middleInitial} ${data.lastName}`, 
        getStatus('firstName')
    );
    createRow("Date of Birth", data.dob, getStatus('dob'));
    createRow("Secret ID #", "[OBSCURED]", getStatus('ssn'));

    // CONTACT INFO
    createRow("Email address", data.email, getStatus('email'));
    createRow("Phone number", data.phone, getStatus('phone'));

    // ADDRESS
    const addressValue = `${data.addr1}<br>${data.addr2 ? data.addr2 + '<br>' : ''}${data.city}, ${data.state} ${data.zip}`;
    const zipStatus = document.getElementById('zip')?.classList.contains('invalid') ? getStatus('zip') : 'pass';
    createRow("Address", addressValue, zipStatus);
    
    
    // REQUESTED INFO
    const infoHeader = document.createElement('h3');
    infoHeader.textContent = 'REQUESTED INFO';
    reviewContent.appendChild(infoHeader);
    
    createRow("Illness History", data.illness || 'None Checked', 'pass');
    createRow("Residence Status", data.residence, getStatus('residence1')); // Check one of the radios
    createRow("Vaccinated Status", data.vax, getStatus('vax1')); // Check one of the radios
    
    // UPDATED: Use the new pain level data
    createRow("Pain Level Score", data.painLevel, getStatus('painLevel'));
    
    createRow("Symptoms/Notes", data.symptoms || '[No Notes]', 'pass');

    // ACCOUNT SETUP
    createRow("User ID (Corrected)", data.userId, getStatus('userid'));
    const pwStatus = getStatus('password');
    const pwConfirmStatus = getStatus('repassword');
    // If either password check failed, show error.
    createRow("Password", "[OBSCURED]", pwStatus !== 'pass' ? pwStatus : pwConfirmStatus);

    // Append the final table and show the area
    reviewContent.appendChild(table);
    reviewArea.style.display = 'block'; 
}

function clearReview() {
    const reviewArea = document.getElementById('reviewArea');
    if (reviewArea) {
        reviewArea.style.display = 'none';
    }
}