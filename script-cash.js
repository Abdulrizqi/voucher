(function() {
  const STORAGE = {
    totalUang: 'wifi_total_uang',
    stokFisik: 'wifi_stok_fisik',
    riwayatCash: 'wifi_riwayat_cash',
    telegramChatId: 'wifi_telegram_chat_id'
  };
  
  const TELEGRAM_BOT_TOKEN = '8889807183:AAGpcbwHkAfA0CWV1DJuDD63C3wZZOTKAlo';
  const MODAL_PER_VOUCHER = 3000;
  const HARGA_JUAL = 4000;
  
  function getTelegramChatId() {
    return localStorage.getItem(STORAGE.telegramChatId);
  }
  
  async function kirimPesanTelegram(pesan) {
    const chatId = getTelegramChatId();
    if (!chatId) return false;
    try {
      await fetch(`https://api.telegram.org/bot${TELEGRAM_BOT_TOKEN}/sendMessage`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ chat_id: chatId, text: pesan, parse_mode: 'Markdown' })
      });
      return true;
    } catch(e) { return false; }
  }
  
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
    if (savedTheme === 'light') setTema('light');
    else setTema('dark');
  }
  
  // Init stok fisik
  function initStokFisik() {
    if (localStorage.getItem(STORAGE.stokFisik) === null) {
      localStorage.setItem(STORAGE.stokFisik, '0');
    }
    if (localStorage.getItem(STORAGE.totalUang) === null) {
      localStorage.setItem(STORAGE.totalUang, '0');
    }
    if (localStorage.getItem(STORAGE.riwayatCash) === null) {
      localStorage.setItem(STORAGE.riwayatCash, JSON.stringify([]));
    }
  }
  
  function getStokFisik() {
    return parseInt(localStorage.getItem(STORAGE.stokFisik)) || 0;
  }
  
  function setStokFisik(jumlah) {
    localStorage.setItem(STORAGE.stokFisik, jumlah);
    updateTampilanStok();
  }
  
  function updateTampilanStok() {
    const stokSpan = document.getElementById('stokFisik');
    if (stokSpan) stokSpan.innerText = getStokFisik();
  }
  
  function tambahStokFisik(jumlah) {
    const stokSekarang = getStokFisik();
    const stokBaru = stokSekarang + jumlah;
    setStokFisik(stokBaru);
    
    // Catat riwayat tambah stok
    const riwayat = JSON.parse(localStorage.getItem(STORAGE.riwayatCash));
    riwayat.unshift({
      id: Date.now(),
      type: 'tambah_stok',
      nama: 'OWNER',
      jumlah: jumlah,
      waktu: new Date().toLocaleString('id-ID')
    });
    localStorage.setItem(STORAGE.riwayatCash, JSON.stringify(riwayat));
    
    kirimPesanTelegram(`📦 *TAMBAH STOK FISIK*\n➕ +${jumlah} lembar\n📊 Total stok: ${stokBaru} lembar`);
    renderRiwayatCash();
    alert(`✅ Stok bertambah ${jumlah} lembar. Total stok: ${stokBaru}`);
  }
  
  function jualVoucher(nama, jumlah) {
    const stokSekarang = getStokFisik();
    if (stokSekarang < jumlah) {
      alert(`❌ Stok ga cukup! Sisa stok: ${stokSekarang} lembar`);
      return false;
    }
    
    // Kurangi stok
    const stokBaru = stokSekarang - jumlah;
    setStokFisik(stokBaru);
    
    // Tambah total uang (keuntungan = harga jual - modal)
    const totalUangSekarang = parseInt(localStorage.getItem(STORAGE.totalUang)) || 0;
    const keuntungan = jumlah * HARGA_JUAL;
    localStorage.setItem(STORAGE.totalUang, totalUangSekarang + keuntungan);
    
    // Catat riwayat penjualan
    const riwayat = JSON.parse(localStorage.getItem(STORAGE.riwayatCash));
    riwayat.unshift({
      id: Date.now(),
      type: 'penjualan',
      nama: nama,
      jumlah: jumlah,
      total: jumlah * HARGA_JUAL,
      waktu: new Date().toLocaleString('id-ID')
    });
    localStorage.setItem(STORAGE.riwayatCash, JSON.stringify(riwayat));
    
    // Notif Telegram
    kirimPesanTelegram(`💵 *PENJUALAN CASH*\n👤 ${nama}\n🎫 ${jumlah} voucher\n💰 Total: Rp${(jumlah * HARGA_JUAL).toLocaleString()}\n📦 Sisa stok: ${stokBaru} lembar`);
    
    renderRiwayatCash();
    updateTampilanStok();
    return true;
  }
  
  function renderRiwayatCash() {
    const container = document.getElementById('riwayatCashList');
    if (!container) return;
    const riwayat = JSON.parse(localStorage.getItem(STORAGE.riwayatCash));
    if (!riwayat.length) {
      container.innerHTML = '<p><em>Belum ada transaksi cash</em></p>';
      return;
    }
    container.innerHTML = riwayat.map(r => {
      if (r.type === 'penjualan') {
        return `<div style="border-bottom: 1px solid #aaa; padding: 8px;">
          🟢 [${r.waktu}] ${r.nama} beli ${r.jumlah} voucher = Rp${r.total.toLocaleString()}
        </div>`;
      } else {
        return `<div style="border-bottom: 1px solid #aaa; padding: 8px;">
          📦 [${r.waktu}] TAMBAH STOK +${r.jumlah} lembar
        </div>`;
      }
    }).join('');
  }
  
  document.addEventListener('DOMContentLoaded', () => {
    initStokFisik();
    loadTema();
    updateTampilanStok();
    renderRiwayatCash();
    
    // Toggle tema
    document.getElementById('toggleTheme')?.addEventListener('click', () => {
      if (document.body.classList.contains('dark-mode')) setTema('light');
      else setTema('dark');
    });
    
    // Tombol jual
    document.getElementById('btnJualCash')?.addEventListener('click', () => {
      const nama = document.getElementById('namaPembeli').value.trim();
      const jumlah = parseInt(document.getElementById('jumlahVoucher').value);
      
      if (!nama) {
        alert('❌ Isi nama pembeli dulu!');
        return;
      }
      if (isNaN(jumlah) || jumlah < 1) {
        alert('❌ Jumlah voucher minimal 1!');
        return;
      }
      
      if (jualVoucher(nama, jumlah)) {
        const msgDiv = document.getElementById('cashMessage');
        msgDiv.innerHTML = `<div class="info">✅ ${jumlah} voucher terjual ke ${nama}! +Rp${(jumlah * HARGA_JUAL).toLocaleString()}</div>`;
        setTimeout(() => msgDiv.innerHTML = '', 3000);
        document.getElementById('namaPembeli').value = '';
        document.getElementById('jumlahVoucher').value = '1';
      }
    });
    
    // Tombol tambah stok fisik
    document.getElementById('btnTambahStokFisik')?.addEventListener('click', () => {
      const jumlah = parseInt(document.getElementById('tambahStok').value);
      if (isNaN(jumlah) || jumlah < 1) {
        alert('❌ Masukkan jumlah stok yang valid!');
        return;
      }
      tambahStokFisik(jumlah);
      document.getElementById('tambahStok').value = '';
    });
  });
})();