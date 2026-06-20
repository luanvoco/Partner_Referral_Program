/* ============================================
   Đồng hành cùng Luân Võ — Partner App
   Navigation + interactions
   ============================================ */

// ---------- Navigation ----------
function goto(viewName) {
  document.querySelectorAll('.view').forEach(v => {
    const isActive = v.dataset.view === viewName;
    v.classList.toggle('active', isActive);
    if (isActive) { v.removeAttribute('hidden'); } else { v.setAttribute('hidden', ''); }
  });

  document.querySelectorAll('[data-nav]').forEach(item => {
    item.classList.toggle('active', item.dataset.nav === viewName);
  });

  if (location.hash !== '#' + viewName) {
    history.replaceState(null, '', '#' + viewName);
  }

  window.scrollTo({ top: 0, behavior: 'smooth' });
}

document.querySelectorAll('.sidebar-nav-item').forEach(link => {
  link.addEventListener('click', (e) => {
    e.preventDefault();
    goto(link.dataset.nav);
  });
});

window.addEventListener('hashchange', () => {
  const view = (location.hash || '#overview').slice(1);
  goto(view);
});

(function initFromHash() {
  const view = (location.hash || '#overview').slice(1);
  if (document.querySelector(`[data-view="${view}"]`)) {
    goto(view);
  }
})();

// ---------- Filter tabs (Referrals) ----------
document.querySelectorAll('.tab').forEach(tab => {
  tab.addEventListener('click', () => {
    document.querySelectorAll('.tab').forEach(t => t.classList.remove('active'));
    tab.classList.add('active');
    const filter = tab.dataset.filter;
    document.querySelectorAll('.referral').forEach(r => {
      const matches = filter === 'all' || r.dataset.status === filter;
      r.style.display = matches ? '' : 'none';
    });
  });
});

// ---------- Claim reward ----------
function claimReward(type) {
  const card = document.getElementById('reward-' + type);
  if (!card) return;

  card.classList.remove('reward-claimable');
  card.classList.add('reward-requested');

  card.innerHTML = `
    <div class="reward-icon"><i class="ti ti-mail-check" aria-hidden="true"></i></div>
    <div class="reward-content">
      <div class="reward-title">Đã ghi nhận yêu cầu nhận quà</div>
      <div class="reward-desc">Luân sẽ nhắn Zalo anh sớm để gửi e-gift</div>
    </div>
  `;

  showToast('Đã ghi nhận. Luân sẽ liên hệ Zalo sớm.');
}

// ---------- Copy template ----------
const templates = {
  manager: `Anh/chị ơi, em muốn giới thiệu anh/chị một người bạn em rất tin tưởng tên là Luân Võ.

Anh Luân làm Business Consultant tại Base.vn và là Admin Cộng đồng Base.vn. Anh đã có 7,000 giờ tư vấn và triển khai hệ thống quản trị doanh nghiệp Base cho nhiều công ty từ vài chục đến vài trăm nhân sự.

Em nghĩ anh/chị có thể trao đổi với anh Luân để xem Base có giúp được gì cho công ty mình không, kể cả về quy trình, nhân sự, hay tài chính.

Anh/chị có muốn em kết nối không ạ?`,

  hr: `Chị ơi, em muốn giới thiệu chị một anh tên Luân Võ ở Base.vn.

Base có một bộ giải pháp riêng cho HR gọi là Base HRM, em thấy nhiều công ty đã dùng để chuẩn hoá quy trình tuyển dụng, onboarding, đánh giá hiệu suất, và quản lý nhân sự.

Anh Luân tư vấn rất tận tâm và đã làm cho nhiều khách quy mô từ 50 đến 500 nhân sự. Em kết nối anh ấy với chị nhé?`,

  sales: `Anh/chị ơi, mình muốn giới thiệu anh/chị một người làm Sales bên Base.vn tên là Luân Võ.

Anh Luân có một chương trình referral khá hay, mình đang tham gia. Bên cạnh sản phẩm Base, anh ấy còn chia sẻ rất nhiều về tư duy hệ thống và quy trình hoá cho team sales.

Nếu anh/chị quan tâm đến cơ chế CRM, automation hoặc cách xây hệ thống referral, có thể trao đổi với anh Luân để tham khảo. Mình kết nối nhé?`
};

function copyTemplate(type) {
  const text = templates[type];
  if (!text) return;

  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(text).then(() => {
      showToast('Đã copy mẫu vào clipboard, anh dán vào tin nhắn được rồi.');
    }).catch(() => {
      fallbackCopy(text);
    });
  } else {
    fallbackCopy(text);
  }
}

function fallbackCopy(text) {
  const ta = document.createElement('textarea');
  ta.value = text;
  ta.style.position = 'fixed';
  ta.style.opacity = '0';
  document.body.appendChild(ta);
  ta.select();
  try {
    document.execCommand('copy');
    showToast('Đã copy mẫu vào clipboard.');
  } catch (e) {
    showToast('Không copy được, anh chọn tay và copy giúp em.');
  }
  document.body.removeChild(ta);
}

// ---------- Referral form (mở tab mới hoặc dialog) ----------
function openReferralForm() {
  // Trong production: mở form modal hoặc chuyển đến /partners/refer
  window.location.href = 'refer.html';
}

// ---------- Logout ----------
function logout() {
  if (confirm('Anh có chắc muốn đăng xuất khỏi app không?')) {
    window.location.href = 'login.html';
  }
}

// ---------- Toast notifications ----------
function showToast(message) {
  let toast = document.getElementById('toast');
  if (!toast) {
    toast = document.createElement('div');
    toast.id = 'toast';
    toast.style.cssText = `
      position: fixed;
      bottom: calc(var(--bottom-nav-h) + var(--space-5));
      left: 50%;
      transform: translateX(-50%) translateY(20px);
      background: var(--text);
      color: var(--surface);
      padding: 10px 20px;
      border-radius: var(--radius-md);
      font-size: 13px;
      font-weight: 500;
      box-shadow: 0 4px 16px rgba(0,0,0,0.15);
      z-index: 100;
      opacity: 0;
      transition: opacity 0.2s, transform 0.2s;
      max-width: calc(100% - 32px);
      text-align: center;
    `;
    document.body.appendChild(toast);
  }

  toast.textContent = message;

  requestAnimationFrame(() => {
    toast.style.opacity = '1';
    toast.style.transform = 'translateX(-50%) translateY(0)';
  });

  clearTimeout(toast._timeout);
  toast._timeout = setTimeout(() => {
    toast.style.opacity = '0';
    toast.style.transform = 'translateX(-50%) translateY(20px)';
  }, 3000);
}

// ---------- Format today's date in Vietnamese ----------
(function setTodayDate() {
  const el = document.getElementById('today-date');
  if (!el) return;
  const days = ['Chủ nhật', 'Thứ hai', 'Thứ ba', 'Thứ tư', 'Thứ năm', 'Thứ sáu', 'Thứ bảy'];
  const now = new Date();
  el.textContent = `${days[now.getDay()]}, ${now.getDate()} tháng ${now.getMonth() + 1}`;
})();
