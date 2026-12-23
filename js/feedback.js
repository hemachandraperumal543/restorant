// Feedback Page JS
(function () {
    'use strict';

    var ADMIN_PASS = 'admin123';
    var STORAGE_KEY = 'restoran_feedback_reviews';
    var ratingLabels = ['', 'Poor', 'Fair', 'Good', 'Very Good', 'Excellent'];

    var API_BASE_URL = 'http://localhost:8080/api';

    // Fetch reviews from backend
    function fetchGoodReviews() {
        return fetch(API_BASE_URL + '/feedback/good').then(res => res.json());
    }

    function fetchAllReviews() {
        return fetch(API_BASE_URL + '/feedback').then(res => res.json());
    }

    function fetchBadReviews() {
        return fetch(API_BASE_URL + '/feedback/bad').then(res => res.json());
    }

    // Star rating logic for main input
    var $stars = $('#fbStarInput i');
    var $ratingVal = $('#fbRatingVal');
    var $ratingLabel = $('#fbRatingLabel');

    $stars.on('mouseenter', function () {
        var r = $(this).data('rating');
        $stars.each(function () { $(this).toggleClass('hovered', $(this).data('rating') <= r); });
        $ratingLabel.text(ratingLabels[r]);
    });
    $stars.on('mouseleave', function () {
        $stars.removeClass('hovered');
        var s = parseInt($ratingVal.val());
        $ratingLabel.text(s > 0 ? ratingLabels[s] : 'Select a rating');
    });
    $stars.on('click', function () {
        var r = $(this).data('rating');
        $ratingVal.val(r);
        $stars.each(function () {
            $(this).removeClass('far fas hovered');
            if ($(this).data('rating') <= r) $(this).addClass('fas selected');
            else $(this).addClass('far').removeClass('selected');
        });
        $ratingLabel.text(ratingLabels[r]).css('color', 'var(--primary)');
    });

    // Photo upload
    var photoData = null;
    var $area = $('#photoUploadArea');
    var $fileInput = $('#fbPhoto');

    $area.on('click', function () { $fileInput.click(); });
    $area.on('dragover', function (e) { e.preventDefault(); $area.addClass('drag-over'); });
    $area.on('dragleave drop', function () { $area.removeClass('drag-over'); });
    $area.on('drop', function (e) {
        e.preventDefault();
        var files = e.originalEvent.dataTransfer.files;
        if (files.length) handleFile(files[0]);
    });
    $fileInput.on('change', function () {
        if (this.files.length) handleFile(this.files[0]);
    });

    function handleFile(file) {
        if (!file.type.startsWith('image/')) { alert('Please upload an image file.'); return; }
        if (file.size > 5 * 1024 * 1024) { alert('File size must be under 5MB.'); return; }
        var reader = new FileReader();
        reader.onload = function (e) {
            photoData = e.target.result;
            $('#previewImg').attr('src', photoData);
            $('#uploadPlaceholder').hide();
            $('#uploadPreview').show();
        };
        reader.readAsDataURL(file);
    }

    $('#removePhoto').on('click', function (e) {
        e.stopPropagation();
        photoData = null;
        $fileInput.val('');
        $('#uploadPreview').hide();
        $('#uploadPlaceholder').show();
    });

    // Form submission
    $('#fbForm').on('submit', function (e) {
        e.preventDefault();
        var rating = parseInt($ratingVal.val());
        if (rating === 0) { alert('Please select a rating.'); return; }

        var $btn = $(this).find('button[type="submit"]');
        var originalText = $btn.html();
        $btn.html('<i class="fas fa-spinner fa-spin me-2"></i>Submitting...').prop('disabled', true);

        var review = {
            name: $('#fbName').val(),
            dish: $('#fbDish').val(),
            rating: rating,
            comment: $('#fbComment').val(),
            photoUrl: photoData || null
        };

        fetch(API_BASE_URL + '/feedback', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(review)
        })
        .then(res => res.json())
        .then(data => {
            if (data.success) {
                $('#fbFormCard').fadeOut(300, function () { $('#fbThankyou').fadeIn(300); });
                renderCustomerReviews();
                if ($('#adminPanel').is(':visible')) renderAdminReviews();
            } else {
                alert(data.message || 'An error occurred.');
            }
        })
        .catch(err => {
            console.error(err);
            alert('Could not connect to the server.');
        })
        .finally(() => {
            $btn.html(originalText).prop('disabled', false);
        });
    });

    // Submit another
    $('#fbNewReview').on('click', function () {
        $('#fbForm')[0].reset();
        $ratingVal.val(0);
        $stars.removeClass('fas selected').addClass('far');
        $ratingLabel.text('Select a rating').css('color', '#999');
        photoData = null;
        $fileInput.val('');
        $('#uploadPreview').hide();
        $('#uploadPlaceholder').show();
        $('#fbThankyou').fadeOut(300, function () { $('#fbFormCard').fadeIn(300); });
    });

    // Render stars HTML
    function starsHTML(rating) {
        var html = '';
        for (var i = 1; i <= 5; i++) {
            if (i <= rating) html += '<i class="fas fa-star text-primary"></i>';
            else html += '<i class="far fa-star text-primary"></i>';
        }
        return html;
    }

    // Review card HTML
    function reviewCard(r, showBadge) {
        var isGood = r.rating >= 4;
        var badge = showBadge
            ? '<span class="badge ' + (isGood ? 'bg-success' : 'bg-danger') + ' ms-2">' + (isGood ? 'Positive' : 'Negative') + '</span>'
            : '';
        var photoHTML = r.photo
            ? '<div class="review-photo mb-3"><img src="' + r.photo + '" alt="Food photo" class="img-fluid rounded"></div>'
            : '';
        var dateStr = new Date(r.date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });

        return '<div class="col-lg-6 col-md-6">'
            + '<div class="review-card p-4 rounded h-100">'
            + '<div class="d-flex justify-content-between align-items-start mb-3">'
            + '<div><h5 class="mb-1">' + escapeHTML(r.name) + badge + '</h5>'
            + '<small class="text-muted"><i class="fas fa-utensils me-1"></i>' + escapeHTML(r.dish) + '</small></div>'
            + '<div class="text-end"><div class="mb-1">' + starsHTML(r.rating) + '</div>'
            + '<small class="text-muted">' + dateStr + '</small></div></div>'
            + photoHTML
            + '<p class="mb-0">' + escapeHTML(r.comment) + '</p>'
            + '</div></div>';
    }

    function escapeHTML(str) {
        var div = document.createElement('div');
        div.appendChild(document.createTextNode(str));
        return div.innerHTML;
    }

    // Render customer reviews (GOOD ONLY: 4-5 stars)
    function renderCustomerReviews() {
        var $grid = $('#goodReviewsGrid');
        $grid.html('<div class="col-12 text-center"><i class="fas fa-spinner fa-spin fa-2x text-primary"></i></div>');

        fetchGoodReviews().then(function (good) {
            $grid.empty();
            if (good.length === 0) {
                $('#noReviewsMsg').show();
            } else {
                $('#noReviewsMsg').hide();
                good.forEach(function (r) { $grid.append(reviewCard(r, false)); });
            }
        }).catch(function (err) {
            console.error(err);
            $grid.html('<div class="col-12 text-center text-danger">Failed to load reviews.</div>');
        });
    }

    // Render admin reviews (ALL with tabs)
    function renderAdminReviews() {
        var $all = $('#allReviewsGrid').html('<div class="col-12 text-center"><i class="fas fa-spinner fa-spin fa-2x text-primary"></i></div>');
        var $good = $('#adminGoodGrid').empty();
        var $bad = $('#adminBadGrid').empty();

        fetchAllReviews().then(function (reviews) {
            var good = reviews.filter(function (r) { return r.rating >= 4; });
            var bad = reviews.filter(function (r) { return r.rating < 4; });

            $('#allCount').text(reviews.length);
            $('#goodCount').text(good.length);
            $('#badCount').text(bad.length);

            $all.empty();
            $good.empty();
            $bad.empty();

            reviews.forEach(function (r) { $all.append(reviewCard(r, true)); });
            good.forEach(function (r) { $good.append(reviewCard(r, true)); });
            bad.forEach(function (r) { $bad.append(reviewCard(r, true)); });
        }).catch(function (err) {
            console.error(err);
            $all.html('<div class="col-12 text-center text-danger">Failed to load reviews.</div>');
        });
    }

    // Admin login
    $('#adminToggleBtn').on('click', function () {
        if ($('#adminPanel').is(':visible')) {
            $('#adminPanel').slideUp();
            $(this).html('<i class="fas fa-lock me-1"></i>Admin Access');
        } else {
            // Check if already logged in as admin via auth session
            var session = JSON.parse(localStorage.getItem('restoran_session') || 'null');
            if (session && session.role === 'admin') {
                renderAdminReviews();
                $('#adminPanel').slideDown();
                $(this).html('<i class="fas fa-lock-open me-1"></i>Hide Admin Panel');
            } else {
                var modal = new bootstrap.Modal(document.getElementById('adminModal'));
                modal.show();
            }
        }
    });

    $('#adminLoginBtn').on('click', function () {
        var pass = $('#adminPass').val();
        if (pass === ADMIN_PASS) {
            $('#adminError').hide();
            $('#adminPass').val('');
            bootstrap.Modal.getInstance(document.getElementById('adminModal')).hide();
            renderAdminReviews();
            $('#adminPanel').slideDown();
            $('#adminToggleBtn').html('<i class="fas fa-lock-open me-1"></i>Hide Admin Panel');
        } else {
            $('#adminError').show();
        }
    });

    $('#adminPass').on('keypress', function (e) {
        if (e.which === 13) $('#adminLoginBtn').click();
    });

    // Seed some demo reviews
    function seedDemoReviews() {
        if (getReviews().length > 0) return;
        var demos = [
            { id: 1, name: 'Ananya Iyer', dish: 'Filet Mignon', rating: 5, comment: 'Absolutely incredible! The meat was perfectly cooked and the truffle mash was heavenly. Will definitely come back!', photo: null, date: '2026-04-20T10:00:00Z' },
            { id: 2, name: 'Rahul Verma', dish: 'Truffle Mushroom Risotto', rating: 5, comment: 'Best risotto I have ever had. Creamy, rich, and full of flavor. The truffle oil makes all the difference.', photo: null, date: '2026-04-18T14:00:00Z' },
            { id: 3, name: 'Meera Kapoor', dish: 'Lobster Thermidor', rating: 4, comment: 'Beautifully presented and tasted amazing. The cheese crust was golden and crispy. Slightly pricey but worth it.', photo: null, date: '2026-04-15T18:00:00Z' },
            { id: 4, name: 'Vikram Singh', dish: 'Wagyu Beef Burger', rating: 2, comment: 'The burger was overcooked and the bun was a bit stale. Service was slow too. Expected better for the price.', photo: null, date: '2026-04-12T12:00:00Z' },
            { id: 5, name: 'Priya Nair', dish: 'Avocado Toast Supreme', rating: 5, comment: 'Fresh, delicious, and beautifully plated. The poached egg was perfectly runny. Great breakfast choice!', photo: null, date: '2026-04-10T09:00:00Z' },
            { id: 6, name: 'Arjun Das', dish: 'Thai Green Curry', rating: 3, comment: 'The curry was decent but not as flavorful as I expected. Could use more spice. Presentation was nice though.', photo: null, date: '2026-04-08T19:00:00Z' }
        ];
        saveReviews(demos);
    }

    // Initialize
    seedDemoReviews();
    renderCustomerReviews();

    // Auto-show admin panel if logged in as admin
    var session = JSON.parse(localStorage.getItem('restoran_session') || 'null');
    if (session && session.role === 'admin') {
        renderAdminReviews();
        $('#adminPanel').show();
        $('#adminToggleBtn').html('<i class="fas fa-lock-open me-1"></i>Hide Admin Panel');
    }

})();
