// Authentication System for Restoran
(function () {
    'use strict';

    var USERS_KEY = 'restoran_users';
    var SESSION_KEY = 'restoran_session';
    var ADMIN_CREDS = { username: 'admin', password: 'admin123' };

    function getUsers() { return JSON.parse(localStorage.getItem(USERS_KEY) || '[]'); }
    function saveUsers(u) { localStorage.setItem(USERS_KEY, JSON.stringify(u)); }
    function getSession() { return JSON.parse(localStorage.getItem(SESSION_KEY) || 'null'); }
    function setSession(s) { localStorage.setItem(SESSION_KEY, JSON.stringify(s)); }
    function clearSession() { localStorage.removeItem(SESSION_KEY); }

    // Update navbar based on login state (runs on every page)
    function updateNavbar() {
        var session = getSession();
        var $nav = $('.navbar-nav');
        var $bookBtn = $nav.parent().find('.btn-primary:contains("Book A Table")');

        // Remove any previously injected auth elements
        $nav.parent().find('.auth-nav-item').remove();

        if (session) {
            var icon = session.role === 'admin' ? 'fa-user-shield' : 'fa-user-circle';
            var color = session.role === 'admin' ? 'btn-dark' : 'btn-primary';
            var label = session.role === 'admin' ? 'Admin' : session.name;

            var $dropdown = $(
                '<div class="auth-nav-item dropdown ms-2">' +
                    '<button class="btn ' + color + ' py-2 px-3 dropdown-toggle" data-bs-toggle="dropdown">' +
                        '<i class="fas ' + icon + ' me-1"></i>' + label +
                    '</button>' +
                    '<ul class="dropdown-menu dropdown-menu-end">' +
                        (session.role === 'admin' ? '<li><a class="dropdown-item" href="orders.html"><i class="fas fa-tasks me-2"></i>Manage Orders</a></li><li><a class="dropdown-item" href="feedback.html"><i class="fas fa-chart-bar me-2"></i>Dashboard</a></li>' : '') +
                        (session.role === 'customer' ? '<li><a class="dropdown-item" href="orders.html"><i class="fas fa-shopping-bag me-2"></i>My Orders</a></li>' : '') +
                        '<li><a class="dropdown-item" href="feedback.html"><i class="fas fa-comment me-2"></i>My Feedback</a></li>' +
                        '<li><a class="dropdown-item" href="reservations.html"><i class="fas fa-calendar me-2"></i>Reservations</a></li>' +
                        '<li><hr class="dropdown-divider"></li>' +
                        '<li><a class="dropdown-item text-danger" href="#" id="logoutBtn"><i class="fas fa-sign-out-alt me-2"></i>Logout</a></li>' +
                    '</ul>' +
                '</div>'
            );
            $bookBtn.after($dropdown);

            // Logout handler
            $dropdown.find('#logoutBtn').on('click', function (e) {
                e.preventDefault();
                clearSession();
                window.location.href = 'index.html';
            });
        } else {
            // Show Login button
            var $loginBtn = $('<a href="login.html" class="btn btn-outline-light py-2 px-3 ms-2 auth-nav-item"><i class="fas fa-sign-in-alt me-1"></i>Login</a>');
            $bookBtn.after($loginBtn);
        }
    }

    var API_BASE_URL = 'http://localhost:8080/api';

    // Customer Login Form
    $('#customerLoginForm').on('submit', function (e) {
        e.preventDefault();
        var email = $('#custEmail').val().trim();
        var pass = $('#custPassword').val();
        var $btn = $(this).find('button[type="submit"]');
        var originalText = $btn.html();

        $btn.html('<i class="fas fa-spinner fa-spin me-2"></i>Logging in...').prop('disabled', true);

        fetch(API_BASE_URL + '/auth/login', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email: email, password: pass })
        })
        .then(response => response.json())
        .then(data => {
            if (data.success) {
                setSession({ role: data.role, name: data.name, email: data.email });
                window.location.href = 'index.html';
            } else {
                $('#custLoginError').text(data.message || 'Invalid email or password.').show();
            }
        })
        .catch(error => {
            console.error('Error:', error);
            $('#custLoginError').text('Could not connect to the server.').show();
        })
        .finally(() => {
            $btn.html(originalText).prop('disabled', false);
        });
    });

    // Admin Login Form
    $('#adminLoginForm').on('submit', function (e) {
        e.preventDefault();
        var user = $('#adminUsername').val().trim();
        var pass = $('#adminPassword').val();
        var $btn = $(this).find('button[type="submit"]');
        var originalText = $btn.html();

        $btn.html('<i class="fas fa-spinner fa-spin me-2"></i>Logging in...').prop('disabled', true);

        fetch(API_BASE_URL + '/auth/admin-login', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ username: user, password: pass })
        })
        .then(response => response.json())
        .then(data => {
            if (data.success) {
                setSession({ role: data.role, name: data.name });
                window.location.href = 'feedback.html';
            } else {
                $('#adminLoginError').text(data.message || 'Invalid admin credentials.').show();
            }
        })
        .catch(error => {
            console.error('Error:', error);
            $('#adminLoginError').text('Could not connect to the server.').show();
        })
        .finally(() => {
            $btn.html(originalText).prop('disabled', false);
        });
    });

    // Signup Form
    $('#signupPassword').on('input', function () {
        var pass = $(this).val();
        var strength = 0;
        if (pass.length >= 6) strength++;
        if (pass.length >= 10) strength++;
        if (/[A-Z]/.test(pass)) strength++;
        if (/[0-9]/.test(pass)) strength++;
        if (/[^A-Za-z0-9]/.test(pass)) strength++;

        var pct = (strength / 5) * 100;
        var colors = ['#dc3545', '#dc3545', '#ffc107', '#17a2b8', '#28a745'];
        var labels = ['Very Weak', 'Weak', 'Fair', 'Good', 'Strong'];
        var idx = Math.min(strength, 4);

        $('#strengthFill').css({ width: pct + '%', background: colors[idx] });
        $('#strengthText').text(pass.length > 0 ? labels[idx] : 'Minimum 6 characters')
            .css('color', colors[idx]);
    });

    $('#signupForm').on('submit', function (e) {
        e.preventDefault();
        var first = $('#signupFirst').val().trim();
        var last = $('#signupLast').val().trim();
        var email = $('#signupEmail').val().trim();
        var phone = $('#signupPhone').val().trim();
        var pass = $('#signupPassword').val();
        var confirm = $('#signupConfirm').val();

        if (pass !== confirm) {
            $('#signupError').text('Passwords do not match.').show();
            return;
        }
        if (pass.length < 6) {
            $('#signupError').text('Password must be at least 6 characters.').show();
            return;
        }

        var $btn = $(this).find('button[type="submit"]');
        var originalText = $btn.html();
        $btn.html('<i class="fas fa-spinner fa-spin me-2"></i>Creating Account...').prop('disabled', true);

        fetch(API_BASE_URL + '/auth/signup', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                firstName: first,
                lastName: last,
                email: email,
                phone: phone,
                password: pass
            })
        })
        .then(response => response.json())
        .then(data => {
            if (data.success) {
                // Show success
                $('#signupCard').fadeOut(300, function () {
                    $('#signupSuccess').fadeIn(300);
                });
            } else {
                $('#signupError').text(data.message || 'An error occurred during signup.').show();
            }
        })
        .catch(error => {
            console.error('Error:', error);
            $('#signupError').text('Could not connect to the server.').show();
        })
        .finally(() => {
            $btn.html(originalText).prop('disabled', false);
        });
    });

    // Initialize navbar on every page
    $(document).ready(function () {
        updateNavbar();
    });

})();
