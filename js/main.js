(function ($) {
    "use strict";

    // Cinematic Splash Intro — plays only once per session
    var splashPlaying = false;
    var splashIntro = function () {
        var splash = document.getElementById('splash-intro');
        if (!splash) return;

        // If already shown this session, remove splash and use page fade-in instead
        if (sessionStorage.getItem('restoran_splash_shown')) {
            splash.remove();
            return;
        }

        // First visit: play splash animation
        splashPlaying = true;
        sessionStorage.setItem('restoran_splash_shown', '1');

        // Body must be visible for splash to show
        document.body.style.opacity = '1';

        // Add glow effect to icon after initial reveal
        setTimeout(function () {
            var icon = splash.querySelector('.splash-icon');
            if (icon) icon.classList.add('glow');
        }, 1000);

        // Dismiss splash after full animation
        setTimeout(function () {
            splash.classList.add('hide');
            setTimeout(function () {
                splash.remove();
            }, 900);
        }, 3800);
    };
    splashIntro();


    // Page Transition Effect (only when splash is NOT playing)
    if (!splashPlaying) {
        $('body').css('opacity', '0').animate({ opacity: 1 }, 400);
    }

    $(document).on('click', 'a', function (e) {
        var href = $(this).attr('href');
        if (!href) return;
        if (href.charAt(0) === '#') return;
        if (href === '') return;
        if ($(this).attr('target') === '_blank') return;
        if ($(this).hasClass('dropdown-toggle')) return;
        if (href.indexOf('javascript:') === 0) return;

        e.preventDefault();
        var url = href;
        $('body').animate({ opacity: 0 }, 300, function () {
            window.location.href = url;
        });
    });


    // Initiate the wowjs
    new WOW().init();


    // Sticky Navbar
    $(window).scroll(function () {
        if ($(this).scrollTop() > 45) {
            $('.navbar').addClass('sticky-top shadow-sm');
        } else {
            $('.navbar').removeClass('sticky-top shadow-sm');
        }
    });
    
    
    // Dropdown on mouse hover
    const $dropdown = $(".dropdown");
    const $dropdownToggle = $(".dropdown-toggle");
    const $dropdownMenu = $(".dropdown-menu");
    const showClass = "show";
    
    $(window).on("load resize", function() {
        if (this.matchMedia("(min-width: 992px)").matches) {
            $dropdown.hover(
            function() {
                const $this = $(this);
                $this.addClass(showClass);
                $this.find($dropdownToggle).attr("aria-expanded", "true");
                $this.find($dropdownMenu).addClass(showClass);
            },
            function() {
                const $this = $(this);
                $this.removeClass(showClass);
                $this.find($dropdownToggle).attr("aria-expanded", "false");
                $this.find($dropdownMenu).removeClass(showClass);
            }
            );
        } else {
            $dropdown.off("mouseenter mouseleave");
        }
    });
    
    
    // Back to top button
    $(window).scroll(function () {
        if ($(this).scrollTop() > 300) {
            $('.back-to-top').fadeIn('slow');
        } else {
            $('.back-to-top').fadeOut('slow');
        }
    });
    $('.back-to-top').click(function () {
        $('html, body').animate({scrollTop: 0}, 1500, 'easeInOutExpo');
        return false;
    });


    // Facts counter
    $('[data-toggle="counter-up"]').counterUp({
        delay: 10,
        time: 2000
    });


    // Modal Video
    $(document).ready(function () {
        var $videoSrc;
        $('.btn-play').click(function () {
            $videoSrc = $(this).data("src");
        });
        console.log($videoSrc);

        $('#videoModal').on('shown.bs.modal', function (e) {
            $("#video").attr('src', $videoSrc + "?autoplay=1&amp;modestbranding=1&amp;showinfo=0");
        })

        $('#videoModal').on('hide.bs.modal', function (e) {
            $("#video").attr('src', $videoSrc);
        })
    });


    // Testimonials carousel
    $(".testimonial-carousel").owlCarousel({
        autoplay: true,
        smartSpeed: 1000,
        center: true,
        margin: 24,
        dots: true,
        loop: true,
        nav : false,
        responsive: {
            0:{
                items:1
            },
            768:{
                items:2
            },
            992:{
                items:3
            }
        }
    });


    // Feedback & Rating System
    var ratingLabels = ['', 'Poor', 'Fair', 'Good', 'Very Good', 'Excellent'];

    // Main star rating interaction
    var $mainStars = $('#starRatingInput i');
    var $ratingLabel = $('#ratingLabel');
    var $ratingValue = $('#ratingValue');

    $mainStars.on('mouseenter', function () {
        var rating = $(this).data('rating');
        $mainStars.each(function () {
            var starRating = $(this).data('rating');
            $(this).toggleClass('hovered', starRating <= rating);
        });
        $ratingLabel.text(ratingLabels[rating]);
    });

    $mainStars.on('mouseleave', function () {
        $mainStars.removeClass('hovered');
        var selected = parseInt($ratingValue.val());
        $ratingLabel.text(selected > 0 ? ratingLabels[selected] : 'Select a rating');
    });

    $mainStars.on('click', function () {
        var rating = $(this).data('rating');
        $ratingValue.val(rating);
        $mainStars.each(function () {
            var starRating = $(this).data('rating');
            $(this).removeClass('far fas hovered');
            if (starRating <= rating) {
                $(this).addClass('fas selected');
            } else {
                $(this).addClass('far').removeClass('selected');
            }
        });
        $ratingLabel.text(ratingLabels[rating]).css('color', 'var(--primary)');
    });

    // Mini category star ratings
    $('.mini-stars').each(function () {
        var $container = $(this);
        var $stars = $container.find('i');

        $stars.on('mouseenter', function () {
            var rating = $(this).data('rating');
            $stars.each(function () {
                $(this).toggleClass('hovered', $(this).data('rating') <= rating);
            });
        });

        $stars.on('mouseleave', function () {
            $stars.removeClass('hovered');
        });

        $stars.on('click', function () {
            var rating = $(this).data('rating');
            $container.data('selected', rating);
            $stars.each(function () {
                var starRating = $(this).data('rating');
                $(this).removeClass('far fas hovered');
                if (starRating <= rating) {
                    $(this).addClass('fas selected');
                } else {
                    $(this).addClass('far').removeClass('selected');
                }
            });
        });
    });

    var API_BASE_URL = 'http://localhost:8080/api';

    // Form submission
    $('#feedbackForm').on('submit', function (e) {
        e.preventDefault();

        var rating = parseInt($ratingValue.val());
        if (rating === 0) {
            alert('Please select an overall rating before submitting.');
            return;
        }

        var $btn = $(this).find('button[type="submit"]');
        var originalText = $btn.html();
        $btn.html('<i class="fas fa-spinner fa-spin me-2"></i>Submitting...').prop('disabled', true);

        var feedback = {
            name: $('#feedbackName').val(),
            email: $('#feedbackEmail').val(),
            rating: rating,
            food: $('.mini-stars[data-category="food"]').data('selected') || 0,
            service: $('.mini-stars[data-category="service"]').data('selected') || 0,
            ambiance: $('.mini-stars[data-category="ambiance"]').data('selected') || 0,
            value: $('.mini-stars[data-category="value"]').data('selected') || 0,
            message: $('#feedbackMessage').val()
        };

        fetch(API_BASE_URL + '/feedback', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(feedback)
        })
        .then(response => response.json())
        .then(data => {
            if (data.success) {
                // Show thank you message
                $('#feedbackFormCard').fadeOut(300, function () {
                    $('#feedbackThankyou').fadeIn(300);
                });
            } else {
                alert(data.message || 'An error occurred. Please try again.');
            }
        })
        .catch(error => {
            console.error('Error:', error);
            alert('Could not connect to the server. Please try again later.');
        })
        .finally(() => {
            $btn.html(originalText).prop('disabled', false);
        });
    });

    // Submit another review
    $('#submitAnotherBtn').on('click', function () {
        $('#feedbackForm')[0].reset();
        $ratingValue.val(0);
        $mainStars.removeClass('fas selected').addClass('far');
        $ratingLabel.text('Select a rating').css('color', '#999');
        $('.mini-stars i').removeClass('fas selected').addClass('far');
        $('.mini-stars').removeData('selected');
        $('#feedbackThankyou').fadeOut(300, function () {
            $('#feedbackFormCard').fadeIn(300);
        });
    });

    // Table Reservation Submission
    $('#reservationForm').on('submit', function (e) {
        e.preventDefault();
        
        var $btn = $(this).find('button[type="submit"]');
        var originalText = $btn.html();
        $btn.html('<i class="fas fa-spinner fa-spin me-2"></i>Booking...').prop('disabled', true);
        
        var selectElement = document.getElementById('select1');
        var numPeopleStr = selectElement.options[selectElement.selectedIndex].value;
        
        var reservationData = {
            name: $('#name').val(),
            email: $('#email').val(),
            dateTime: $('#datetime').val(),
            numberOfPeople: parseInt(numPeopleStr),
            specialRequest: $('#message').val()
        };
        
        fetch(API_BASE_URL + '/reservations', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(reservationData)
        })
        .then(response => response.json())
        .then(data => {
            if (data.success) {
                alert(data.message || 'Table booked successfully! We\'ll see you soon.');
                $('#reservationForm')[0].reset();
            } else {
                alert(data.message || 'Failed to book the table. Please try again.');
            }
        })
        .catch(error => {
            console.error('Error:', error);
            alert('Could not connect to the server. Please try again later.');
        })
        .finally(() => {
            $btn.html(originalText).prop('disabled', false);
        });
    });
    
})(jQuery);

