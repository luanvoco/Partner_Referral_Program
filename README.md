# Đồng hành cùng Luân Võ — Partner App

App theo dõi hành trình giới thiệu khách hàng dành cho đối tác của Luân Võ.

## Cấu trúc file

```
luanvo-app/
├── login.html          Đăng nhập (Google OAuth)
├── register.html       Đăng ký làm đối tác mới
├── app.html            App chính, 5 màn hình SPA
├── refer.html          Form giới thiệu khách hàng
├── styles.css          Toàn bộ styles, responsive desktop + mobile
├── app.js              Navigation, filter, copy template, claim quà
└── assets/
    └── icons/          Tabler Icons webfont (self-hosted)
```

## Cách hoạt động

App.html chứa 5 view trong cùng một file, JavaScript chuyển đổi qua lại không reload trang. Đây là kiến trúc SPA nhẹ, không cần framework.

Sidebar hiện trên desktop từ 768px trở lên. Mobile dùng bottom nav 5 mục và floating action button để giới thiệu nhanh.

Navigation dùng URL hash, ví dụ `app.html#rewards` mở thẳng trang quà. Tiện cho việc gửi link sâu vào một màn hình cụ thể.

## Việc cần làm để chạy thật

### 1. Google OAuth

File login.html hiện đang chuyển thẳng vào app khi bấm nút Google. Để chạy thật:

```html
<!-- Trong <head> -->
<script src="https://accounts.google.com/gsi/client" async defer></script>
```

```javascript
// Thay function signInWithGoogle() trong login.html
google.accounts.id.initialize({
  client_id: 'YOUR_CLIENT_ID.apps.googleusercontent.com',
  callback: handleCredentialResponse
});

function handleCredentialResponse(response) {
  // Gửi response.credential lên backend để xác thực
  fetch('/api/auth/google', {
    method: 'POST',
    body: JSON.stringify({ token: response.credential })
  }).then(() => window.location.href = 'app.html');
}
```

Đăng ký Client ID tại Google Cloud Console, mục APIs & Services > Credentials.

### 2. Lưu dữ liệu

Hiện tại data trong app là hardcode để demo. Để chạy thật, cần backend lưu trữ:

- Danh sách đối tác (name, email, phone, joined date)
- Danh sách referral (company, contact, status, date, partner_id)
- Trạng thái phần quà (claimed/pending, date_received)

Đề xuất stack đơn giản:
- Supabase (Postgres + Auth + Realtime, free tier đủ dùng)
- Hoặc tiếp tục dùng Make + Base Workflow như hiện tại, expose qua webhook

### 3. Form submission

Form refer.html và register.html hiện submit local. Để gửi về Base.vn qua Make:

```javascript
// Thay phần xử lý submit
const formData = new FormData(this);
const data = Object.fromEntries(formData);

fetch('https://hook.eu1.make.com/YOUR_WEBHOOK_ID', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify(data)
});
```

### 4. Cá nhân hóa theo từng đối tác

Khi đối tác đăng nhập, đọc user info từ session và populate vào app:

```javascript
// Trong app.js
async function loadPartnerData() {
  const me = await fetch('/api/me').then(r => r.json());
  document.querySelector('.greeting-hello').textContent = `Chào anh ${me.name}`;
  document.querySelector('.sidebar-user-name').textContent = me.name;
  // ... cập nhật stats, referrals, rewards từ API
}
```

## Triển khai

App là static files, có thể host ở:

- Vercel (kéo thả thư mục, có HTTPS sẵn)
- Netlify (tương tự Vercel)
- Cloudflare Pages (free, nhanh nhất ở VN)
- Hosting hiện có của luanvo.co (upload qua FTP vào subfolder /partners)

## Branding

Màu chủ đạo định nghĩa trong styles.css :root, đổi một chỗ là cả app theo:

```css
--primary: #1E88E5;       /* Xanh chính */
--primary-hover: #1565C0; /* Khi hover */
--primary-soft: #E3F2FD;  /* Background soft */
```

## Lưu ý

- Tabler icons self-hosted trong assets/icons/, không phụ thuộc CDN
- Font Inter load từ Google Fonts qua CDN
- Responsive breakpoint duy nhất ở 768px (mobile dưới, desktop trên)
- Dark mode chưa có, nếu cần thêm sau dùng CSS variables sẵn có
