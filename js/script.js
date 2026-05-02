// ==================================================
// NHÀ THUỐC THÍCH 24 GIỜ - SCRIPT CHÍNH
// Xử lý tải dữ liệu, tìm kiếm, lọc, modal, dark mode
// ==================================================

document.addEventListener('DOMContentLoaded', () => {
  // ---------- Biến toàn cục ----------
  let allMedicines = [];
  let currentFilter = 'all';
  let searchTerm = '';

  const productsGrid = document.getElementById('products-grid');
  const searchInput = document.getElementById('product-search');
  const filterBtns = document.querySelectorAll('.filter-btn');
  const expiryAlert = document.getElementById('expiry-alert');
  const alertCountSpan = document.querySelector('.alert-count');

  // ---------- Hàm tải dữ liệu từ config.json ----------
  async function loadMedicines() {
    try {
      // Đường dẫn tới file config.json (cùng cấp với index.html)
      const response = await fetch('./config.json');
      if (!response.ok) throw new Error(`HTTP ${response.status} - ${response.statusText}`);
      const data = await response.json();
      allMedicines = data;
      console.log('Đã tải thành công', allMedicines.length, 'loại thuốc');
      hideLoadingScreen();
      renderProducts();
      updateExpiryAlert();
    } catch (error) {
      console.error('Lỗi tải config.json:', error);
      if (productsGrid) {
        productsGrid.innerHTML = `
          <div style="grid-column:1/-1;text-align:center;padding:60px;color:var(--text-muted);">
            <div style="font-size:2.5rem;margin-bottom:12px;">⚠️</div>
            <strong>Không thể tải dữ liệu thuốc.</strong><br>
            Vui lòng kiểm tra file <code style="background:#eee;padding:2px 6px;border-radius:8px;">config.json</code> có tồn tại và đúng định dạng.
          </div>
        `;
      }
      hideLoadingScreen();
    }
  }
  async function loadProducts() {
    try {
        const response = await fetch('config.json'); // Đọc file dữ liệu
        if (!response.ok) throw new Error('Không thể tải file config.json');
        
        const products = await response.json();
        const grid = document.getElementById('products-grid');
        grid.innerHTML = ''; // Xóa thông báo lỗi "Đang tải"

        products.forEach(item => {
            const card = document.createElement('div');
            card.className = 'product-card';
            // Gán category để lọc thuốc
            card.setAttribute('data-category', item.category); 
            
            card.innerHTML = `
                <img src="${item.image}" alt="${item.name}">
                <div class="product-info">
                    <h3>${item.name}</h3>
                    <p>${item.description}</p>
                    <button class="btn-detail">CHI TIẾT</button>
                </div>
            `;
            grid.appendChild(card);
        });
    } catch (error) {
        console.error('Lỗi:', error);
        document.getElementById('products-grid').innerHTML = 'Lỗi tải dữ liệu thuốc.';
    }
}
async function loadProducts() {
    try {
        const response = await fetch('config.json'); // Đọc file dữ liệu
        if (!response.ok) throw new Error('Không thể tải file config.json');
        
        const products = await response.json();
        const grid = document.getElementById('products-grid');
        grid.innerHTML = ''; // Xóa thông báo lỗi "Đang tải"

        products.forEach(item => {
            const card = document.createElement('div');
            card.className = 'product-card';
            // Gán category để lọc thuốc
            card.setAttribute('data-category', item.category); 
            
            card.innerHTML = `
                <img src="${item.image}" alt="${item.name}">
                <div class="product-info">
                    <h3>${item.name}</h3>
                    <p>${item.description}</p>
                    <button class="btn-detail">CHI TIẾT</button>
                </div>
            `;
            grid.appendChild(card);
        });
    } catch (error) {
        console.error('Lỗi:', error);
        document.getElementById('products-grid').innerHTML = 'Lỗi tải dữ liệu thuốc.';
    }
}
  function hideLoadingScreen() {
    const loading = document.getElementById('loading-screen');
    if (loading) loading.style.display = 'none';
  }

  // ---------- Hiển thị danh sách thuốc (đã lọc, tìm kiếm) ----------
  function renderProducts() {
    if (!productsGrid) return;

    let filtered = [...allMedicines];

    // Lọc theo danh mục hoặc "sắp hết hạn"
    if (currentFilter !== 'all') {
      if (currentFilter === 'expiring') {
        filtered = filtered.filter(m => m.status === 'expiring');
      } else {
        filtered = filtered.filter(m => m.category === currentFilter);
      }
    }

    // Tìm kiếm theo tên, thương hiệu, danh mục
    if (searchTerm.trim() !== '') {
      const term = searchTerm.trim().toLowerCase();
      filtered = filtered.filter(m =>
        m.name.toLowerCase().includes(term) ||
        (m.brand && m.brand.toLowerCase().includes(term)) ||
        (m.category && m.category.toLowerCase().includes(term))
      );
    }

    if (filtered.length === 0) {
      productsGrid.innerHTML = `
        <div style="grid-column:1/-1;text-align:center;padding:60px;color:var(--text-muted);">
          🔍 Không tìm thấy thuốc nào phù hợp
        </div>
      `;
      return;
    }

    // Render từng thẻ sản phẩm (bỏ qua hạn dùng, chỉ hiển thị thông tin chính)
    productsGrid.innerHTML = filtered.map(item => `
      <div class="product-card" data-id="${item.id}">
        <div class="product-img">
          ${item.image ? `<img src="${item.image}" alt="${item.name}" onerror="this.onerror=null;this.parentElement.innerHTML='<div style=\\'font-size:3rem\\'>${item.icon || '💊'}</div>';">` : `<div style="font-size:3rem">${item.icon || '💊'}</div>`}
        </div>
        <div class="product-info">
          <div class="product-name">${item.name}</div>
          <div class="product-category">${item.category}</div>
          <div class="product-desc">${item.description || 'Không có mô tả'}</div>
          <div class="product-meta">
            <span>📦 ${item.quantity} ${item.unit}</span>
            <span class="product-status ${item.status === 'expiring' ? 'expiring' : ''}">
              ${item.status === 'expiring' ? '⚠️ Sắp hết hạn' : '✅ Còn tốt'}
            </span>
          </div>
        </div>
      </div>
    `).join('');

    // Gắn sự kiện click cho từng thẻ để mở modal chi tiết
    document.querySelectorAll('.product-card').forEach(card => {
      card.addEventListener('click', (e) => {
        const id = parseInt(card.dataset.id);
        const medicine = allMedicines.find(m => m.id === id);
        if (medicine) showModal(medicine);
      });
    });
  }

  // ---------- Modal chi tiết thuốc (không hiển thị hạn dùng) ----------
  function showModal(med) {
    const modal = document.getElementById('productModal');
    if (!modal) return;
    const modalImg = document.getElementById('modalImg');
    const modalName = document.getElementById('modalName');
    const modalDesc = document.getElementById('modalDesc');
    const modalDosage = document.getElementById('modalDosage');
    const modalWarning = document.getElementById('modalWarning');

    modalName.innerText = med.name;
    modalDesc.innerText = med.description || 'Không có mô tả.';
    modalDosage.innerText = med.dosage || 'Theo hướng dẫn của bác sĩ.';
    modalWarning.innerText = med.warning || 'Không có cảnh báo đặc biệt.';

    if (med.image) {
      modalImg.src = med.image;
      modalImg.onerror = () => { modalImg.style.display = 'none'; };
      modalImg.style.display = 'block';
    } else {
      modalImg.style.display = 'none';
    }

    modal.style.display = 'flex';
  }

  // Đóng modal (gọi từ onclick trong HTML)
  window.closeModal = function() {
    const modal = document.getElementById('productModal');
    if (modal) modal.style.display = 'none';
  };

  // ---------- Cập nhật thanh cảnh báo sắp hết hạn ----------
  function updateExpiryAlert() {
    const expiringCount = allMedicines.filter(m => m.status === 'expiring').length;
    if (expiringCount > 0 && expiryAlert) {
      if (alertCountSpan) alertCountSpan.innerText = expiringCount;
      expiryAlert.style.display = 'flex';
    } else if (expiryAlert) {
      expiryAlert.style.display = 'none';
    }
  }

  // ---------- Sự kiện tìm kiếm ----------
  if (searchInput) {
    searchInput.addEventListener('input', (e) => {
      searchTerm = e.target.value;
      renderProducts();
    });
  }

  // ---------- Sự kiện lọc theo danh mục ----------
  if (filterBtns.length) {
    filterBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        filterBtns.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        currentFilter = btn.dataset.filter;
        renderProducts();
      });
    });
  }

  // ---------- Dark mode (tự động lưu) ----------
  const darkToggle = document.querySelector('.dark-toggle');
  if (darkToggle) {
    darkToggle.addEventListener('click', () => {
      document.documentElement.classList.toggle('dark');
      const isDark = document.documentElement.classList.contains('dark');
      localStorage.setItem('theme', isDark ? 'dark' : 'light');
      darkToggle.innerText = isDark ? '☀️' : '🌙';
    });
    const savedTheme = localStorage.getItem('theme');
    if (savedTheme === 'dark') {
      document.documentElement.classList.add('dark');
      darkToggle.innerText = '☀️';
    }
  }

  // ---------- Mobile menu ----------
  const hamburger = document.querySelector('.nav-hamburger');
  const mobileMenu = document.querySelector('.nav-mobile');
  if (hamburger && mobileMenu) {
    hamburger.addEventListener('click', () => {
      mobileMenu.classList.toggle('active');
    });
  }

  // ---------- Nút Back to Top ----------
  const backBtn = document.getElementById('back-to-top');
  if (backBtn) {
    window.addEventListener('scroll', () => {
      if (window.scrollY > 300) backBtn.style.opacity = '1';
      else backBtn.style.opacity = '0';
    });
    backBtn.addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

  // ---------- Khởi động tải dữ liệu ----------
  loadMedicines();
  document.addEventListener('DOMContentLoaded', () => {
    const filterButtons = document.querySelectorAll('.filter-btn');
    
    filterButtons.forEach(btn => {
        btn.addEventListener('click', () => {
            // 1. Đổi trạng thái active cho nút
            filterButtons.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');

            // 2. Lấy giá trị lọc
            const filterValue = btn.getAttribute('data-filter');
            const products = document.querySelectorAll('.product-card');

            products.forEach(product => {
                // Lấy danh mục của sản phẩm (phải khớp với field 'category' trong json)
                const productCat = product.getAttribute('data-category');
                const isExpiring = product.classList.contains('status-expiring');

                if (filterValue === 'all') {
                    product.style.display = 'block';
                } else if (filterValue === 'expiring') {
                    product.style.display = isExpiring ? 'block' : 'none';
                } else if (productCat === filterValue) {
                    product.style.display = 'block';
                } else {
                    product.style.display = 'none';
                }
            });
        });
    });
});
});