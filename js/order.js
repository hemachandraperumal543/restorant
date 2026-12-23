// Online Ordering Script for Restoran
(function ($) {
    'use strict';

    var API_BASE_URL = 'http://localhost:8080/api';
    var CART_KEY = 'restoran_cart';
    var SESSION_KEY = 'restoran_session';

    // Get cart from localStorage
    function getCart() {
        return JSON.parse(localStorage.getItem(CART_KEY) || '[]');
    }

    // Save cart to localStorage
    function saveCart(cart) {
        localStorage.setItem(CART_KEY, JSON.stringify(cart));
        updateCartUI();
    }

    // Add item to cart
    function addToCart(name, price) {
        var cart = getCart();
        var existing = cart.find(item => item.name === name);
        if (existing) {
            existing.quantity += 1;
        } else {
            cart.push({ name: name, price: price, quantity: 1 });
        }
        saveCart(cart);
        showMiniNotification(name + " added to cart!");
    }

    // Toast notification helper
    function showMiniNotification(message) {
        var $toast = $('<div class="toast-notification" style="position:fixed; bottom:20px; left:20px; background:rgba(15,23,43,0.9); color:var(--primary); border:1px solid var(--primary); padding:12px 24px; border-radius:30px; z-index:9999; font-weight:600; box-shadow:0 5px 15px rgba(0,0,0,0.3); display:none;"><i class="fas fa-check-circle me-2"></i>' + message + '</div>');
        $('body').append($toast);
        $toast.fadeIn(300).delay(2000).fadeOut(300, function() { $(this).remove(); });
    }

    // Inject "Add to Cart" buttons dynamically on menu.html
    function injectMenuButtons() {
        if (window.location.pathname.indexOf('menu.html') === -1) return;

        $('h5.d-flex.justify-content-between.border-bottom.pb-2').each(function () {
            var $h5 = $(this);
            var name = $h5.find('span:first-child').text().trim();
            var priceText = $h5.find('span.text-primary').text().trim(); // e.g., "₹349"
            var price = parseInt(priceText.replace(/[^\d]/g, ''));

            // Create button
            var $addBtn = $('<button class="btn btn-sm btn-primary ms-2 add-to-cart-btn" style="padding: 2px 10px; font-size: 0.8rem; border-radius: 4px; letter-spacing: 0.5px;"><i class="fas fa-plus me-1"></i>Add</button>');
            $addBtn.on('click', function (e) {
                e.preventDefault();
                addToCart(name, price);
            });
            $h5.find('span.text-primary').after($addBtn);
        });
    }

    // Inject Sidebar and Floating Cart structures to body
    function injectCartHTML() {
        if ($('.floating-cart').length > 0) return;

        // Floating Cart button
        var $floatingCart = $(
            '<div class="floating-cart" id="floatingCartBtn" style="display: none;">' +
                '<i class="fas fa-shopping-bag"></i>' +
                '<span class="cart-badge" id="cartBadgeCount">0</span>' +
            '</div>'
        );

        // Sidebar drawer
        var $sidebar = $(
            '<div class="cart-sidebar" id="cartSidebar">' +
                '<div class="cart-header">' +
                    '<h4 class="mb-0 text-white"><i class="fas fa-shopping-basket text-primary me-2"></i>My Order</h4>' +
                    '<button class="cart-close-btn" id="cartCloseBtn">&times;</button>' +
                '</div>' +
                '<div class="cart-body" id="cartItemsContainer">' +
                '</div>' +
                '<div class="cart-footer" id="cartFooterSection">' +
                    '<div class="cart-summary-row">' +
                        '<span>Subtotal</span>' +
                        '<span id="cartSubtotal">₹0</span>' +
                    '</div>' +
                    '<div class="cart-summary-row" id="deliveryRow" style="display:none;">' +
                        '<span>Delivery Fee</span>' +
                        '<span>₹49</span>' +
                    '</div>' +
                    '<div class="cart-summary-row total">' +
                        '<span>Total</span>' +
                        '<span id="cartTotal">₹0</span>' +
                    '</div>' +
                    '<div class="checkout-form" id="checkoutForm">' +
                        '<div class="mb-2">' +
                            '<label class="form-label">Order Type</label>' +
                            '<select class="form-select" id="orderTypeSel">' +
                                '<option value="TAKEAWAY">Takeaway (Self Pickup)</option>' +
                                '<option value="DELIVERY">Home Delivery</option>' +
                                '<option value="DINE_IN">Dine-In (At Table)</option>' +
                            '</select>' +
                        '</div>' +
                        '<div class="mb-2" id="tableNumDiv" style="display:none;">' +
                            '<label class="form-label">Table Number</label>' +
                            '<input type="text" class="form-control" id="orderTableNum" placeholder="e.g. Table 4">' +
                        '</div>' +
                        '<div class="mb-2" id="deliveryAddrDiv" style="display:none;">' +
                            '<label class="form-label">Delivery Address</label>' +
                            '<textarea class="form-control" id="orderDeliveryAddr" rows="2" placeholder="Flat, Street, Area, City, Pincode"></textarea>' +
                        '</div>' +
                        '<div class="mb-2">' +
                            '<label class="form-label">Your Name</label>' +
                            '<input type="text" class="form-control" id="orderName" placeholder="Enter name" required>' +
                        '</div>' +
                        '<div class="row g-2 mb-2">' +
                            '<div class="col-6">' +
                                '<label class="form-label">Phone</label>' +
                                '<input type="tel" class="form-control" id="orderPhone" placeholder="Phone" required>' +
                            '</div>' +
                            '<div class="col-6">' +
                                '<label class="form-label">Email</label>' +
                                '<input type="email" class="form-control" id="orderEmail" placeholder="Email" required>' +
                            '</div>' +
                        '</div>' +
                        '<div class="mb-3">' +
                            '<label class="form-label">Special Notes / Requests</label>' +
                            '<textarea class="form-control" id="orderNotes" rows="1" placeholder="Spice level, allergies, etc."></textarea>' +
                        '</div>' +
                        '<button class="btn btn-primary w-100 py-2 fw-bold" id="checkoutSubmitBtn"><i class="fas fa-utensils me-2"></i>PLACE ORDER</button>' +
                        '<small class="text-center d-block mt-2 text-muted" id="guestTip">Login to track orders in your dashboard</small>' +
                    '</div>' +
                '</div>' +
            '</div>' +
            '<div class="cart-sidebar-overlay" id="cartOverlay"></div>'
        );

        $('body').append($floatingCart).append($sidebar);

        // Backdrop click close
        $('#cartOverlay, #cartCloseBtn').on('click', function () {
            $('#cartSidebar').removeClass('open');
            $('#cartOverlay').fadeOut(300);
        });

        // Floating Cart Click Open
        $('#floatingCartBtn').on('click', function () {
            renderCartItems();
            $('#cartSidebar').addClass('open');
            $('#cartOverlay').fadeIn(300);
        });

        // Toggle form fields based on order type
        $('#orderTypeSel').on('change', function () {
            var val = $(this).val();
            if (val === 'DINE_IN') {
                $('#tableNumDiv').show();
                $('#deliveryAddrDiv').hide();
                $('#deliveryRow').hide();
            } else if (val === 'DELIVERY') {
                $('#tableNumDiv').hide();
                $('#deliveryAddrDiv').show();
                $('#deliveryRow').show();
            } else {
                $('#tableNumDiv').hide();
                $('#deliveryAddrDiv').hide();
                $('#deliveryRow').hide();
            }
            recalculateTotal();
        });

        // Payment method tab switching
        $(document).on('click', '.pay-opt-btn', function () {
            var method = $(this).data('method');
            $('.pay-opt-btn').removeClass('active');
            $(this).addClass('active');
            $('.pay-panel').hide();
            $('#payPanel' + method).show();
        });

        // Card number formatting (add spaces every 4 digits)
        $(document).on('input', '#cardNumber', function () {
            var v = $(this).val().replace(/\D/g, '').substring(0, 16);
            $(this).val(v.replace(/(.{4})/g, '$1 ').trim());
        });

        // Card expiry formatting
        $(document).on('input', '#cardExpiry', function () {
            var v = $(this).val().replace(/\D/g, '').substring(0, 4);
            if (v.length >= 3) v = v.substring(0, 2) + ' / ' + v.substring(2);
            $(this).val(v);
        });

        // Place order submit
        $('#checkoutSubmitBtn').on('click', function (e) {
            e.preventDefault();
            submitOrder();
        });
    }

    // Refresh Cart Badge and Visibility
    function updateCartUI() {
        var cart = getCart();
        var totalQty = cart.reduce((acc, item) => acc + item.quantity, 0);

        $('#cartBadgeCount').text(totalQty);

        // Show cart button on menu page always, on other pages only if cart has items
        if (window.location.pathname.indexOf('menu.html') !== -1 || totalQty > 0) {
            $('#floatingCartBtn').fadeIn(300);
        } else {
            $('#floatingCartBtn').fadeOut(300);
        }
    }

    // Render cart items inside the sidebar
    function renderCartItems() {
        var cart = getCart();
        var $container = $('#cartItemsContainer');
        $container.empty();

        if (cart.length === 0) {
            $container.html('<div class="cart-empty"><i class="fas fa-shopping-basket fa-3x mb-3 text-muted"></i><p>Your cart is empty</p><a href="menu.html" class="btn btn-outline-primary btn-sm mt-2">Browse Menu</a></div>');
            $('#cartFooterSection').hide();
            return;
        }

        $('#cartFooterSection').show();

        cart.forEach(function (item, index) {
            var $itemRow = $(
                '<div class="cart-item" data-index="' + index + '">' +
                    '<div class="cart-item-details">' +
                        '<div class="cart-item-name">' + escapeHTML(item.name) + '</div>' +
                        '<div class="cart-item-price">₹' + item.price + '</div>' +
                    '</div>' +
                    '<div class="cart-item-qty">' +
                        '<button class="qty-btn dec-qty-btn"><i class="fas fa-minus"></i></button>' +
                        '<span class="qty-val">' + item.quantity + '</span>' +
                        '<button class="qty-btn inc-qty-btn"><i class="fas fa-plus"></i></button>' +
                    '</div>' +
                    '<button class="cart-item-remove"><i class="fas fa-trash-alt"></i></button>' +
                '</div>'
            );

            // Quantity click handlers
            $itemRow.find('.inc-qty-btn').on('click', function () {
                var cart = getCart();
                cart[index].quantity += 1;
                saveCart(cart);
                renderCartItems();
            });

            $itemRow.find('.dec-qty-btn').on('click', function () {
                var cart = getCart();
                if (cart[index].quantity > 1) {
                    cart[index].quantity -= 1;
                } else {
                    cart.splice(index, 1);
                }
                saveCart(cart);
                renderCartItems();
            });

            $itemRow.find('.cart-item-remove').on('click', function () {
                var cart = getCart();
                cart.splice(index, 1);
                saveCart(cart);
                renderCartItems();
            });

            $container.append($itemRow);
        });

        recalculateTotal();
        prefillUserDetails();
    }

    // Prefill form details from session if logged in
    function prefillUserDetails() {
        var session = JSON.parse(localStorage.getItem(SESSION_KEY) || 'null');
        if (session) {
            $('#orderName').val(session.name);
            $('#orderEmail').val(session.email);
            // Lock inputs to the user
            $('#orderEmail').prop('disabled', true);
            $('#guestTip').hide();
        } else {
            $('#orderEmail').prop('disabled', false);
            $('#guestTip').show();
        }
    }

    // Calculate subtotals and totals
    function recalculateTotal() {
        var cart = getCart();
        var subtotal = cart.reduce((acc, item) => acc + (item.price * item.quantity), 0);
        var orderType = $('#orderTypeSel').val();
        var deliveryFee = 0;

        if (orderType === 'DELIVERY' && subtotal > 0) {
            deliveryFee = 49;
        }

        var total = subtotal + deliveryFee;

        $('#cartSubtotal').text('₹' + subtotal);
        $('#cartTotal').text('₹' + total);
    }

    // Submit order to API
    function submitOrder() {
        var cart = getCart();
        if (cart.length === 0) return;

        var name         = $('#orderName').val().trim();
        var email        = $('#orderEmail').val().trim();
        var phone        = $('#orderPhone').val().trim();
        var orderType    = $('#orderTypeSel').val();
        var notes        = $('#orderNotes').val().trim();
        var tableNum     = $('#orderTableNum').val().trim();
        var deliveryAddr = $('#orderDeliveryAddr').val().trim();
        var billingAddr  = $('#orderBillingAddr').val().trim();

        // Payment method
        var paymentMethod  = $('.pay-opt-btn.active').data('method') || 'COD';
        var paymentDetails = '';
        if (paymentMethod === 'UPI') {
            paymentDetails = $('#upiId').val().trim();
            if (!paymentDetails) {
                alert('Please enter your UPI ID to proceed.');
                return;
            }
        } else if (paymentMethod === 'CARD') {
            var cardNum    = $('#cardNumber').val().replace(/\s/g, '').trim();
            var cardExpiry = $('#cardExpiry').val().trim();
            var cardCVV    = $('#cardCVV').val().trim();
            if (cardNum.length < 16 || !cardExpiry || cardCVV.length < 3) {
                alert('Please enter valid card details (number, expiry, CVV).');
                return;
            }
            paymentDetails = '****' + cardNum.slice(-4); // store only last 4 digits
        }

        // Basic validation
        if (!name || !email || !phone) {
            alert('Please fill in Name, Email, and Phone number.');
            return;
        }
        if (orderType === 'DINE_IN' && !tableNum) {
            alert('Please enter your Table Number.');
            return;
        }
        if (orderType === 'DELIVERY' && !deliveryAddr) {
            alert('Please enter your Delivery Address.');
            return;
        }

        var subtotal = cart.reduce((acc, item) => acc + (item.price * item.quantity), 0);
        var total    = subtotal + (orderType === 'DELIVERY' ? 49 : 0);

        var orderItems = cart.map(item => ({
            name: item.name,
            price: item.price,
            quantity: item.quantity
        }));

        var orderPayload = {
            customerName:    name,
            customerEmail:   email,
            customerPhone:   phone,
            orderType:       orderType,
            deliveryAddress: orderType === 'DELIVERY' ? deliveryAddr : null,
            tableNumber:     orderType === 'DINE_IN'  ? tableNum    : null,
            billingAddress:  orderType !== 'DINE_IN'  ? (deliveryAddr || billingAddr || null) : null,
            specialNotes:    notes,
            items:           orderItems,
            totalAmount:     total,
            paymentMethod:   paymentMethod,
            paymentDetails:  paymentDetails
        };

        var $btn = $('#checkoutSubmitBtn');
        var originalText = $btn.html();
        $btn.html('<i class="fas fa-spinner fa-spin me-2"></i>Placing Order...').prop('disabled', true);

        fetch(API_BASE_URL + '/orders', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(orderPayload)
        })
        .then(res => res.json())
        .then(data => {
            if (data.success) {
                localStorage.removeItem(CART_KEY);
                updateCartUI();
                $('#cartSidebar').removeClass('open');
                $('#cartOverlay').fadeOut(300);
                alert('Order placed successfully! Order ID: ' + data.orderId + '. Redirecting to tracking page...');
                window.location.href = 'orders.html';
            } else {
                alert(data.message || 'An error occurred while placing order.');
            }
        })
        .catch(err => {
            console.error('Error placing order:', err);
            alert('Could not connect to the server. Please try again.');
        })
        .finally(() => {
            $btn.html(originalText).prop('disabled', false);
        });
    }

    function escapeHTML(str) {
        var div = document.createElement('div');
        div.appendChild(document.createTextNode(str));
        return div.innerHTML;
    }

    // Document Init
    $(document).ready(function () {
        injectCartHTML();
        injectMenuButtons();
        updateCartUI();
    });

})(jQuery);
