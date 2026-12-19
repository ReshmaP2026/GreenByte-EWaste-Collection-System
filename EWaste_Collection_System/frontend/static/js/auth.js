// Authentication JS Form Validation

document.addEventListener('DOMContentLoaded', () => {
    const registerForm = document.querySelector('form[action="/register_user"]');
    
    if (registerForm) {
        const nameInput = registerForm.querySelector('input[name="name"]');
        const emailInput = registerForm.querySelector('input[name="email"]');
        const phoneInput = registerForm.querySelector('input[name="phone"]');
        const passwordInput = registerForm.querySelector('input[name="password"]');

        registerForm.addEventListener('submit', (e) => {
            let isValid = true;
            
            // Name validation
            if (nameInput.value.trim().length < 2) {
                alert('Please enter a valid name (at least 2 characters).');
                nameInput.focus();
                isValid = false;
            }

            // Phone validation (numeric, 10 digits)
            const cleanPhone = phoneInput.value.replace(/[^0-9]/g, '');
            if (cleanPhone.length < 10) {
                alert('Please enter a valid 10-digit phone number.');
                phoneInput.focus();
                isValid = false;
            }

            // Password length check
            if (passwordInput.value.length < 6) {
                alert('Password must be at least 6 characters long.');
                passwordInput.focus();
                isValid = false;
            }

            if (!isValid) {
                e.preventDefault();
            }
        });

        // Live formatting for phone field
        phoneInput.addEventListener('input', (e) => {
            e.target.value = e.target.value.replace(/[^0-9]/g, '').slice(0, 10);
        });
    }

    // Toggle Password Visibility if present
    const toggleBtns = document.querySelectorAll('.password-toggle-btn');
    toggleBtns.forEach(btn => {
        btn.addEventListener('click', (e) => {
            e.preventDefault();
            const input = btn.previousElementSibling;
            if (input.type === 'password') {
                input.type = 'text';
                btn.innerHTML = '👁️';
            } else {
                input.type = 'password';
                btn.innerHTML = '🙈';
            }
        });
    });
});
