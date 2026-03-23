/**
 * Auto Sales AI (ASA) — Frontend Logic
 * Handles: form validation, order submission, price display
 */

// ============================================
// CONFIG — Thay bằng giá trị thật khi deploy
// ============================================
const CONFIG = {
    // GAS Web App URL (doPost)
    GAS_URL: 'https://script.google.com/macros/s/AKfycbwvIaq5WgrQROY7IlEuneVRLvF9ZwXIR2u_lZQSRNL53NludkOcoTxP2eQTVGOdxKU/exec',

    // Danh sách sản phẩm
    PRODUCTS: [
        { id: 'giaphaai', name: 'Gia Phả AI — Bộ công cụ tạo gia phả', price: 299000 },
        { id: 'ads2sheet', name: 'Ads2Sheet — Tự động đổ data ads', price: 499000 },
        // Thêm sản phẩm mới tại đây
    ],
};

// ============================================
// INIT
// ============================================
document.addEventListener('DOMContentLoaded', () => {
    populateProducts();
    setupFormHandlers();
});

/**
 * Load danh sách sản phẩm vào <select>
 */
function populateProducts() {
    const select = document.getElementById('product');
    CONFIG.PRODUCTS.forEach(p => {
        const opt = document.createElement('option');
        opt.value = p.id;
        opt.textContent = p.name;
        opt.dataset.price = p.price;
        select.appendChild(opt);
    });
}

/**
 * Setup event handlers cho form
 */
function setupFormHandlers() {
    const form = document.getElementById('orderForm');
    const productSelect = document.getElementById('product');
    const priceDisplay = document.getElementById('priceDisplay');
    const priceValue = document.getElementById('priceValue');

    // Show price khi chọn sản phẩm
    productSelect.addEventListener('change', () => {
        const selected = productSelect.options[productSelect.selectedIndex];
        const price = parseInt(selected.dataset.price || '0');

        if (price > 0) {
            priceValue.textContent = formatVND(price);
            priceDisplay.style.display = 'block';
        } else {
            priceDisplay.style.display = 'none';
        }
    });

    // Submit form
    form.addEventListener('submit', handleSubmit);
}

/**
 * Xử lý submit đơn hàng
 */
async function handleSubmit(e) {
    e.preventDefault();

    const form = e.target;
    const submitBtn = document.getElementById('submitBtn');
    const btnText = submitBtn.querySelector('.btn-text');
    const btnLoading = submitBtn.querySelector('.btn-loading');

    // Validate
    if (!validateForm(form)) return;

    // Loading state
    submitBtn.disabled = true;
    btnText.style.display = 'none';
    btnLoading.style.display = 'inline';

    try {
        // Collect data
        const formData = {
            fullName: form.fullName.value.trim(),
            email: form.email.value.trim(),
            phone: form.phone.value.trim(),
            product: form.product.value,
            timestamp: new Date().toISOString(),
        };

        // Tìm price từ config
        const product = CONFIG.PRODUCTS.find(p => p.id === formData.product);
        formData.productName = product ? product.name : formData.product;
        formData.amount = product ? product.price : 0;

        // POST → GAS
        const response = await fetch(CONFIG.GAS_URL, {
            method: 'POST',
            headers: { 'Content-Type': 'text/plain' },
            body: JSON.stringify(formData),
        });

        const result = await response.json();

        if (result.status === 'success') {
            // Redirect to Thank You page with order code
            const params = new URLSearchParams({
                code: result.orderCode,
                amount: formData.amount,
                product: formData.productName,
            });
            window.location.href = `thankyou.html?${params.toString()}`;
        } else {
            showToast('❌ Có lỗi xảy ra. Vui lòng thử lại!', 'error');
        }
    } catch (err) {
        console.error('Submit error:', err);
        showToast('❌ Không thể kết nối. Vui lòng kiểm tra mạng!', 'error');
    } finally {
        submitBtn.disabled = false;
        btnText.style.display = 'inline';
        btnLoading.style.display = 'none';
    }
}

// ============================================
// UTILITIES
// ============================================

/**
 * Validate form fields
 */
function validateForm(form) {
    let valid = true;

    // Clear old errors
    form.querySelectorAll('.form-group').forEach(g => g.classList.remove('error'));

    // Name
    if (!form.fullName.value.trim()) {
        setError(form.fullName, 'Vui lòng nhập họ tên');
        valid = false;
    }

    // Email
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(form.email.value.trim())) {
        setError(form.email, 'Email không hợp lệ');
        valid = false;
    }

    // Phone
    const phoneRegex = /^(0|\+84)\d{9,10}$/;
    const cleanPhone = form.phone.value.replace(/\s/g, '');
    if (!phoneRegex.test(cleanPhone)) {
        setError(form.phone, 'Số điện thoại không hợp lệ');
        valid = false;
    }

    // Product
    if (!form.product.value) {
        setError(form.product, 'Vui lòng chọn sản phẩm');
        valid = false;
    }

    return valid;
}

function setError(input, message) {
    const group = input.closest('.form-group');
    group.classList.add('error');

    let msgEl = group.querySelector('.error-message');
    if (!msgEl) {
        msgEl = document.createElement('div');
        msgEl.className = 'error-message';
        group.appendChild(msgEl);
    }
    msgEl.textContent = message;
    msgEl.style.display = 'block';
}

/**
 * Format số tiền VND
 */
function formatVND(amount) {
    return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(amount);
}

/**
 * Show toast notification
 */
function showToast(message, type = 'success') {
    // Remove existing
    const existing = document.querySelector('.toast');
    if (existing) existing.remove();

    const toast = document.createElement('div');
    toast.className = 'toast';
    toast.textContent = message;
    if (type === 'error') toast.style.borderColor = '#ef4444';
    document.body.appendChild(toast);

    requestAnimationFrame(() => {
        toast.classList.add('show');
    });

    setTimeout(() => {
        toast.classList.remove('show');
        setTimeout(() => toast.remove(), 400);
    }, 4000);
}
