// ====================== STORAGE KEYS ====================
const STORAGE = {
  pelanggan: 'wifi_pelanggan_list',
  riwayat: 'wifi_riwayat',
  totalUang: 'wifi_total_uang',
  passwordCash: 'wifi_password_cash',
  telegramChatId: 'wifi_telegram_chat_id',
  stokPassword: 'wifi_stok_password'
};

// ==================== TELEGRAM BOT ====================
const TELEGRAM_BOT_TOKEN = '8889807183:AAGpcbwHkAfA0CWV1DJuDD63C3wZZOTKAlo';
const ADMIN_PASSWORD = '2206';

function getTelegramChatId() {
  return localStorage.getItem(STORAGE.telegramChatId);
}

function setTelegramChatId(chatId) {
  localStorage.setItem(STORAGE.telegramChatId, chatId);
}

async function kirimPesanTelegram(pesan) {
  const chatId = getTelegramChatId();
  if (!chatId) return false;
  const url = `https://api.telegram.org/bot${TELEGRAM_BOT_TOKEN}/sendMessage`;
  try {
    await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ chat_id: chatId, text: pesan, parse_mode: 'Markdown' })
    });
    return true;
  } catch(e) {
    console.error('Gagal kirim ke Telegram:', e);
    return false;
  }
}

async function setupChatId() {
  const url = `https://api.telegram.org/bot${TELEGRAM_BOT_TOKEN}/getUpdates`;
  try {
    const res = await fetch(url);
    const data = await res.json();
    if (data.ok && data.result && data.result.length > 0) {
      const lastMessage = data.result[data.result.length - 1];
      const chatId = lastMessage.message.chat.id;
      setTelegramChatId(chatId);
      alert(`✅ Chat ID berhasil disimpan: ${chatId}`);
      return chatId;
    } else {
      alert('❌ Kirim pesan dulu ke @wifikyy_bot di Telegram, lalu klik Setup lagi!');
      return null;
    }
  } catch(e) {
    alert('Error: ' + e.message);
    return null;
  }
}

// ====================== JAM REAL TIME ====================
function updateJam() {
  const jamElements = document.querySelectorAll('#jamSekarang');
  const now = new Date();
  const formatted = now.toLocaleDateString('id-ID', { 
    weekday: 'long', year: 'numeric', month: 'long', day: 'numeric',
    hour: '2-digit', minute: '2-digit', second: '2-digit'
  });
  jamElements.forEach(el => { if (el) el.innerText = `🕐 ${formatted}`; });
}
setInterval(updateJam, 1000);
updateJam();

// ====================== TEMA ====================
function setTema(tema) {
  if (tema === 'light') {
    document.body.classList.remove('dark-mode');
    document.body.classList.add('light-mode');
    localStorage.setItem('theme', 'light');
    const btnTheme = document.getElementById('toggleTheme');
    if (btnTheme) btnTheme.innerText = '☀️';
  } else {
    document.body.classList.remove('light-mode');
    document.body.classList.add('dark-mode');
    localStorage.setItem('theme', 'dark');
    const btnTheme = document.getElementById('toggleTheme');
    if (btnTheme) btnTheme.innerText = '🌙';
  }
}

function loadTema() {
  const savedTheme = localStorage.getItem('theme');
  if (savedTheme === 'light') {
    setTema('light');
  } else {
    setTema('dark');
  }
}

// ====================== DATA INIT ====================
function initData() {
  if (!localStorage.getItem(STORAGE.pelanggan)) {
    localStorage.setItem(STORAGE.pelanggan, JSON.stringify([]));
  }
  if (!localStorage.getItem(STORAGE.riwayat)) {
    localStorage.setItem(STORAGE.riwayat, JSON.stringify([]));
  }
  if (!localStorage.getItem(STORAGE.totalUang)) {
    localStorage.setItem(STORAGE.totalUang, '0');
  }
  if (!localStorage.getItem(STORAGE.passwordCash)) {
    localStorage.setItem(STORAGE.passwordCash, 'WifiCash2025');
  }
  if (!localStorage.getItem(STORAGE.stokPassword)) {
    localStorage.setItem(STORAGE.stokPassword, JSON.stringify([]));
  }
}

function tambahRiwayat(type, nama, jumlah) {
  const riwayat = JSON.parse(localStorage.getItem(STORAGE.riwayat));
  riwayat.unshift({
    id: Date.now(), type: type, nama: nama, jumlah: jumlah,
    waktu: new Date().toLocaleString('id-ID')
  });
  if (riwayat.length > 200) riwayat.pop();
  localStorage.setItem(STORAGE.riwayat, JSON.stringify(riwayat));
}

function hitungTotalUang() {
  const pelangganList = JSON.parse(localStorage.getItem(STORAGE.pelanggan));
  let totalAmbil = 0;
  pelangganList.forEach(p => { totalAmbil += (p.jumlahAmbil || 0); });
  const keuntunganLangganan = totalAmbil * 1000;
  const modalBalik = totalAmbil * 3000;
  const cashKeuntungan = parseInt(localStorage.getItem(STORAGE.totalUang)) || 0;
  return { total: keuntunganLangganan + modalBalik + cashKeuntungan };
}

function updateStats() {
  const totalSpan = document.getElementById('totalUang');
  const totalUtangSpan = document.getElementById('totalUtang');
  const stokSpan = document.getElementById('stokTersisa');
  
  if (totalSpan) {
    const { total } = hitungTotalUang();
    totalSpan.innerText = `Rp ${total.toLocaleString()}`;
  }
  
  const pelangganList = JSON.parse(localStorage.getItem(STORAGE.pelanggan));
  let utangTotal = 0;
  pelangganList.forEach(p => { if (!p.isLunas && p.utang) utangTotal += p.utang; });
  if (totalUtangSpan) totalUtangSpan.innerText = `Rp ${utangTotal.toLocaleString()}`;
  
  const stok = JSON.parse(localStorage.getItem(STORAGE.stokPassword));
  if (stokSpan) stokSpan.innerText = stok.length;
}

// ====================== RENDER PELANGGAN ====================
function renderPelanggan() {
  const container = document.getElementById('listPelanggan');
  if (!container) return;
  const list = JSON.parse(localStorage.getItem(STORAGE.pelanggan));
  if (!list.length) {
    container.innerHTML = '<p><em>Belum ada pelanggan</em></p>';
    return;
  }
  container.innerHTML = '';
  list.forEach((p, idx) => {
    const div = document.createElement('div');
    div.className = 'pelanggan-item';
    div.innerHTML = `
      <strong>${p.nama}</strong> | PIN: ${p.pin}<br>
      🔑 Pass: ${p.password || '-'}<br>
      💰 Utang: Rp ${(p.utang || 0).toLocaleString()} ${p.isLunas ? '✅' : '❌'}<br>
      ⏱️ Last: ${p.lastAmbil ? new Date(p.lastAmbil).toLocaleString() : '-'}<br>
      <button class="btn-lunas" data-idx="${idx}">✅ Lunas</button>
      <button class="btn-stok" data-idx="${idx}">➕ +Stok</button>
      <button class="btn-hapus" data-idx="${idx}">🗑️ Hapus</button>
    `;
    container.appendChild(div);
  });
  
  document.querySelectorAll('.btn-lunas').forEach(btn => {
    btn.addEventListener('click', (e) => lunaskanUtang(btn.dataset.idx));
  });
  document.querySelectorAll('.btn-stok').forEach(btn => {
    btn.addEventListener('click', (e) => stokKePelanggan(btn.dataset.idx));
  });
  document.querySelectorAll('.btn-hapus').forEach(btn => {
    btn.addEventListener('click', (e) => hapusPelanggan(btn.dataset.idx));
  });
}

function lunaskanUtang(idx) {
  let list = JSON.parse(localStorage.getItem(STORAGE.pelanggan));
  if (!list[idx]) return;
  const nama = list[idx].nama;
  list[idx].isLunas = true;
  list[idx].utang = 0;
  localStorage.setItem(STORAGE.pelanggan, JSON.stringify(list));
  tambahRiwayat('lunas', nama, 0);
  kirimPesanTelegram(`✅ *PELUNASAN UTANG*\n👤 ${nama}`);
  renderPelanggan();
  updateStats();
  renderRiwayat();
}

function hapusPelanggan(idx) {
  if (!confirm('Hapus pelanggan ini?')) return;
  let list = JSON.parse(localStorage.getItem(STORAGE.pelanggan));
  const nama = list[idx].nama;
  list.splice(idx, 1);
  localStorage.setItem(STORAGE.pelanggan, JSON.stringify(list));
  kirimPesanTelegram(`🗑️ *PELANGGAN DIHAPUS*\n👤 ${nama}`);
  renderPelanggan();
  updateStats();
  renderRiwayat();
}

function stokKePelanggan(idx) {
  let stok = JSON.parse(localStorage.getItem(STORAGE.stokPassword));
  if (stok.length === 0) {
    alert('❌ Stok password habis! Tambah dulu di Gudang Stok.');
    return;
  }
  
  // Pilih password dari stok
  const passwordBaru = prompt(`Pilih password untuk pelanggan:\nStok tersedia: ${stok.join(', ')}\n\nKetik password yang ingin diberikan:`, stok[0]);
  if (!passwordBaru) return;
  
  if (!stok.includes(passwordBaru)) {
    alert('❌ Password tidak ada di stok!');
    return;
  }
  
  let list = JSON.parse(localStorage.getItem(STORAGE.pelanggan));
  const nama = list[idx].nama;
  list[idx].password = passwordBaru;
  list[idx].lastAmbil = null;
  list[idx].utang = list[idx].utang || 0;
  list[idx].isLunas = list[idx].isLunas || false;
  list[idx].jumlahAmbil = list[idx].jumlahAmbil || 0;
  localStorage.setItem(STORAGE.pelanggan, JSON.stringify(list));
  
  // Hapus dari stok
  const newStok = stok.filter(p => p !== passwordBaru);
  localStorage.setItem(STORAGE.stokPassword, JSON.stringify(newStok));
  
  tambahRiwayat('kasih_stok', nama, 0);
  kirimPesanTelegram(`➕ *STOK DIBERIKAN*\n👤 ${nama}\n🔑 Password: ${passwordBaru}`);
  
  renderPelanggan();
  renderGudangStok();
  updateStats();
  renderRiwayat();
  alert(`✅ Password "${passwordBaru}" diberikan ke ${nama}`);
}

// ====================== GUDANG STOK ====================
function renderGudangStok() {
  const container = document.getElementById('gudangStok');
  if (!container) return;
  const stok = JSON.parse(localStorage.getItem(STORAGE.stokPassword));
  if (!stok.length) {
    container.innerHTML = '<p><em>Stok kosong, tambah password baru</em></p>';
    return;
  }
  container.innerHTML = '';
  stok.forEach((pass, idx) => {
    const gelembung = document.createElement('div');
    gelembung.className = 'gelembung';
    gelembung.innerText = pass;
    gelembung.onclick = () => {
      // Klik gelembung → pilih pelanggan
      const list = JSON.parse(localStorage.getItem(STORAGE.pelanggan));
      const namaPelanggan = prompt(`Kasih password "${pass}" ke pelanggan siapa?\n\nDaftar pelanggan:\n${list.map(p => p.nama).join(', ')}`, list[0]?.nama);
      if (namaPelanggan) {
        const pelanggan = list.find(p => p.nama === namaPelanggan);
        if (pelanggan) {
          const pIdx = list.findIndex(p => p.nama === namaPelanggan);
          stokKePelanggan(pIdx.toString());
        } else {
          alert('❌ Nama tidak ditemukan');
        }
      }
    };
    container.appendChild(gelembung);
  });
}

function tambahStok() {
  const input = document.getElementById('newPasswordStok');
  const password = input.value.trim();
  if (!password) {
    alert('❌ Isi password dulu!');
    return;
  }
  let stok = JSON.parse(localStorage.getItem(STORAGE.stokPassword));
  stok.push(password);
  localStorage.setItem(STORAGE.stokPassword, JSON.stringify(stok));
  input.value = '';
  renderGudangStok();
  updateStats();
  alert(`✅ Password "${password}" ditambahkan ke stok`);
}

// ====================== TAMBAH PELANGGAN ====================
function tambahPelanggan() {
  const nama = document.getElementById('newNama')?.value.trim();
  const pin = document.getElementById('newPin')?.value.trim();
  if (!nama || !pin) {
    alert('❌ Isi nama dan PIN!');
    return;
  }
  let list = JSON.parse(localStorage.getItem(STORAGE.pelanggan));
  if (list.find(p => p.nama === nama)) {
    alert('❌ Nama sudah ada!');
    return;
  }
  list.push({
    nama, pin, password: null, lastAmbil: null,
    utang: 0, isLunas: true, jumlahAmbil: 0
  });
  localStorage.setItem(STORAGE.pelanggan, JSON.stringify(list));
  tambahRiwayat('tambah_pelanggan', nama, 0);
  kirimPesanTelegram(`➕ *PELANGGAN BARU*\n👤 ${nama}\n🔐 PIN: ${pin}`);
  renderPelanggan();
  updateStats();
  renderRiwayat();
  document.getElementById('newNama').value = '';
  document.getElementById('newPin').value = '';
  alert('✅ Pelanggan ditambahkan!');
}

// ====================== RIWAYAT ====================
function renderRiwayat() {
  const container = document.getElementById('riwayatList');
  if (!container) return;
  const riwayat = JSON.parse(localStorage.getItem(STORAGE.riwayat));
  if (!riwayat.length) {
    container.innerHTML = '<p>Kosong</p>';
    return;
  }
  container.innerHTML = riwayat.map(r => `<div style="border-bottom:1px solid #aaa; padding:6px;">[${r.waktu}] ${r.type} - ${r.nama} ${r.jumlah ? 'Rp'+r.jumlah : ''}</div>`).join('');
}

function exportCSV() {
  const riwayat = JSON.parse(localStorage.getItem(STORAGE.riwayat));
  let csv = "Waktu,Type,Nama,Jumlah\n";
  riwayat.forEach(r => { csv += `"${r.waktu}","${r.type}","${r.nama}","${r.jumlah}"\n`; });
  const blob = new Blob([csv], {type: 'text/csv'});
  const link = document.createElement('a');
  link.href = URL.createObjectURL(blob);
  link.download = `riwayat_wifi_${new Date().toISOString().slice(0,19)}.csv`;
  link.click();
}

function resetSemua() {
  if (!confirm('⚠️ Hapus SEMUA data? Tidak bisa dibatalkan!')) return;
  localStorage.setItem(STORAGE.pelanggan, JSON.stringify([]));
  localStorage.setItem(STORAGE.riwayat, JSON.stringify([]));
  localStorage.setItem(STORAGE.totalUang, '0');
  localStorage.setItem(STORAGE.passwordCash, 'WifiCash2025');
  localStorage.setItem(STORAGE.stokPassword, JSON.stringify([]));
  initData();
  renderPelanggan();
  renderGudangStok();
  updateStats();
  renderRiwayat();
  kirimPesanTelegram(`🗑️ *RESET TOTAL*\nSemua data direset`);
  alert('✅ Semua data direset!');
}

// ====================== AMBIL VOUCHER (INDEX) ====================
function ambilVoucher(nama, pin) {
  let list = JSON.parse(localStorage.getItem(STORAGE.pelanggan));
  const pelanggan = list.find(p => p.nama === nama && p.pin === pin);
  if (!pelanggan) return { success: false, msg: '❌ Nama/PIN salah!' };
  if (!pelanggan.password) return { success: false, msg: '❌ Belum dapat password dari owner!' };
  
  const now = Date.now();
  const last = pelanggan.lastAmbil ? new Date(pelanggan.lastAmbil).getTime() : 0;
  if (last && (now - last) < 24 * 3600000) {
    const hoursLeft = Math.ceil(24 - (now - last) / 3600000);
    return { success: false, msg: `⏳ Tunggu ${hoursLeft} jam lagi!` };
  }
  
  pelanggan.utang = (pelanggan.utang || 0) + 4000;
  pelanggan.isLunas = false;
  pelanggan.lastAmbil = new Date().toISOString();
  pelanggan.jumlahAmbil = (pelanggan.jumlahAmbil || 0) + 1;
  localStorage.setItem(STORAGE.pelanggan, JSON.stringify(list));
  tambahRiwayat('langganan', nama, 4000);
  
  const websiteUrl = window.location.origin;
  const isFirstTime = !pelanggan.lastAmbil || pelanggan.jumlahAmbil === 1;
  if (isFirstTime) {
    kirimPesanTelegram(`🎫 *VOUCHER PERTAMA KALI*\n🔗 Link: ${websiteUrl}\n👤 ${nama}\n🔐 PIN: ${pin}\n💰 Utang Rp4.000\n🕐 ${new Date().toLocaleString()}`);
  } else {
    kirimPesanTelegram(`🎫 *VOUCHER DIAMBIL*\n👤 ${nama}\n💰 Utang Rp4.000 (Total: Rp${pelanggan.utang.toLocaleString()})\n🕐 ${new Date().toLocaleString()}`);
  }
  
  updateStats();
  return { success: true, msg: `✅ Voucher diambil! Password: ${pelanggan.password}`, password: pelanggan.password };
}

function loginLihatPassword(nama, pin) {
  const list = JSON.parse(localStorage.getItem(STORAGE.pelanggan));
  const p = list.find(p => p.nama === nama && p.pin === pin);
  if (!p || !p.password) return null;
  const struk = `╔══════════════════════════════╗
║     🧾 STRUK VOUCHER WiFi     ║
╠══════════════════════════════╣
║ Nama     : ${p.nama}
║ PIN      : ${p.pin}
║ Password : ${p.password}
║ Status   : ${p.isLunas ? 'LUNAS' : 'BELUM LUNAS'}
║ Utang    : Rp ${(p.utang || 0).toLocaleString()}
║ Tanggal  : ${new Date().toLocaleString()}
╚══════════════════════════════╝`;
  kirimPesanTelegram(`🧾 *LOGIN PELANGGAN*\n👤 ${p.nama}\n🔑 Password: ${p.password}`);
  return { password: p.password, struk };
}

// ====================== ADMIN LOGIN ====================
function checkAdminLogin() {
  const loginDiv = document.getElementById('adminLogin');
  const contentDiv = document.getElementById('adminContent');
  if (loginDiv && contentDiv) {
    const isLoggedIn = sessionStorage.getItem('adminLoggedIn');
    if (isLoggedIn === 'true') {
      loginDiv.style.display = 'none';
      contentDiv.style.display = 'block';
    } else {
      loginDiv.style.display = 'flex';
      contentDiv.style.display = 'none';
    }
  }
}

// ====================== EVENT LISTENERS ====================
document.addEventListener('DOMContentLoaded', () => {
  initData();
  loadTema();
  updateStats();
  
  // Toggle tema
  document.getElementById('toggleTheme')?.addEventListener('click', () => {
    if (document.body.classList.contains('dark-mode')) setTema('light');
    else setTema('dark');
  });
  
  // INDEX PAGE
  if (window.location.pathname.includes('index.html') || window.location.pathname === '/' || window.location.pathname.endsWith('/')) {
    document.getElementById('btnAmbilVoucher')?.addEventListener('click', () => {
      const nama = document.getElementById('namaPelanggan').value.trim();
      const pin = document.getElementById('pinPelanggan').value;
      const res = ambilVoucher(nama, pin);
      const msgDiv = document.getElementById('message');
      msgDiv.innerHTML = `<div class="info">${res.msg}</div>`;
      if (res.success && res.password) {
        document.getElementById('wifiInfo').innerHTML = `<strong>🔐 Password WiFi Anda:</strong> ${res.password}`;
        document.getElementById('copyContainer').style.display = 'block';
      }
      setTimeout(() => msgDiv.innerHTML = '', 5000);
    });
    
    document.getElementById('btnLogin')?.addEventListener('click', () => {
      const nama = document.getElementById('loginNama').value.trim();
      const pin = document.getElementById('loginPin').value;
      const result = loginLihatPassword(nama, pin);
      const wifiDiv = document.getElementById('wifiInfo');
      const strukSection = document.getElementById('strukSection');
      const strukContent = document.getElementById('strukContent');
      if (result) {
        wifiDiv.innerHTML = `<strong>✅ Password WiFi:</strong> ${result.password}`;
        strukContent.innerHTML = `<pre class="struk-content">${result.struk}</pre>`;
        strukSection.style.display = 'block';
        document.getElementById('copyContainer').style.display = 'block';
        document.getElementById('btnCopyPassword').onclick = () => {
          navigator.clipboard.writeText(result.password);
          alert('✅ Password disalin!');
        };
      } else {
        wifiDiv.innerHTML = `<strong>❌ Login gagal!</strong>`;
        strukSection.style.display = 'none';
        document.getElementById('copyContainer').style.display = 'none';
      }
    });
    
    document.getElementById('btnCopyStruk')?.addEventListener('click', () => {
      const strukText = document.querySelector('.struk-content')?.innerText;
      if (strukText) { navigator.clipboard.writeText(strukText); alert('✅ Struk disalin!'); }
    });
  }
  
  // ADMIN PAGE
  if (window.location.pathname.includes('admin.html')) {
    checkAdminLogin();
    
    document.getElementById('btnAdminLogin')?.addEventListener('click', () => {
      const pass = document.getElementById('adminPassword').value;
      if (pass === ADMIN_PASSWORD) {
        sessionStorage.setItem('adminLoggedIn', 'true');
        checkAdminLogin();
        renderPelanggan();
        renderGudangStok();
        renderRiwayat();
        updateStats();
      } else {
        document.getElementById('loginError').innerText = '❌ Password salah!';
      }
    });
    
    document.getElementById('btnTambahPelanggan')?.addEventListener('click', tambahPelanggan);
    document.getElementById('btnTambahStok')?.addEventListener('click', tambahStok);
    document.getElementById('btnExportCSV')?.addEventListener('click', exportCSV);
    document.getElementById('btnResetSemua')?.addEventListener('click', resetSemua);
    document.getElementById('btnSetChatId')?.addEventListener('click', setupChatId);
    
    renderPelanggan();
    renderGudangStok();
    renderRiwayat();
  }
});