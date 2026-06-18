// =========================================================
// 1. FUNGSI UPDATE UI (MENGUBAH ANGKA SLIDER)
// =========================================================
function updateVal(inputId, textId, suffix = '') {
  document.getElementById(textId).innerText = document.getElementById(inputId).value + suffix;
}

// =========================================================
// 2. FUNGSI PREDIKSI MANUAL (MENGIRIM KE BACKEND PYTHON)
// =========================================================
function predictAcademic() {
  // Ambil Data dari Form Input HTML
  const data = {
    ipk: parseFloat(document.getElementById('input-ipk').value),
    hadir: parseInt(document.getElementById('input-hadir').value),
    nilai: document.getElementById('input-nilai').value,
    status: document.getElementById('input-status').value,
    emosi: document.getElementById('input-emosi').value // Mengirim indikator emosional mahasiswa
  };

  // Hitung ke Backend API Flask Python
  fetch('http://127.0.0.1:5000/predict', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data)
  })
  .then(response => response.json())
  .then(res => {
    // Render Hasil Analisis Prediksi dari Python ke Layar
    const box = document.getElementById('resultBox');
    document.getElementById('resStatus').innerText = res.hasilPrediksi;
    document.getElementById('resStatus').style.color = res.warna;
    document.getElementById('resScore').innerText = res.confidence;
    document.getElementById('resInsight').innerText = "💡 Analisis Sistem: " + res.analisis;

    box.style.borderColor = res.warna;
    box.style.background  = `${res.warna}11`;
    box.classList.add('show');
  })
  .catch(err => {
    console.error("Gagal terhubung ke Backend Python:", err);
    alert("Pastikan server Python Flask (app.py) sudah dijalankan di port 5000!");
  });
}

// =========================================================
// 3. FITUR BATCH PROCESSING: PEMBACA DATASET CSV
// =========================================================
function processCSV() {
  const fileInput = document.getElementById('csvFileInput');
  const file = fileInput.files[0];
  
  if (!file) return;

  const reader = new FileReader();
  
  reader.onload = function(e) {
    const text = e.target.result;
    const rows = text.split('\n'); 
    let tableHTML = '';

    for (let i = 1; i < rows.length; i++) {
      const columns = rows[i].split(',');
      if (columns.length < 6) continue; // Abaikan baris kosong

      const nama = columns[1].trim();
      const ipk = parseFloat(columns[2]);
      const hadir = parseInt(columns[3]);
      const nilai = columns[4].trim().toLowerCase();
      const statusAkademik = columns[5].trim().toLowerCase();

      let hasilPrediksi = "";
      let warna = "";

      // Evaluasi Aturan Berdasarkan Pedoman Akademik UHAMKA
      if (hadir < 75) {
        hasilPrediksi = "Gagal Studi / DO"; warna = "#ff2d78";
      } else if (statusAkademik === "cuti") {
        hasilPrediksi = "Lulus Terlambat"; warna = "#ffe600";
      } else if (nilai === "buruk") {
        hasilPrediksi = "Wajib Mengulang"; warna = "#ff2d78";
      } else if (ipk >= 3.50 && nilai === "sempurna" && statusAkademik === "aktif") {
        hasilPrediksi = "Lulus Cumlaude"; warna = "#39ff82";
      } else if (ipk >= 2.50) {
        hasilPrediksi = "Lulus Reguler"; warna = "#00f5ff";
      } else {
        hasilPrediksi = "Risiko Terlambat"; warna = "#ffe600";
      }

      tableHTML += `
        <tr style="border-bottom: 1px solid rgba(255,255,255,0.05); transition: background 0.2s;" onmouseover="this.style.background='rgba(255,255,255,0.05)'" onmouseout="this.style.background='transparent'">
          <td style="padding: 12px 15px; color: #f8fafc;">${nama}</td>
          <td style="padding: 12px 15px; font-family: 'DM Mono', monospace;">${ipk.toFixed(2)}</td>
          <td style="padding: 12px 15px; font-family: 'DM Mono', monospace;">${hadir}%</td>
          <td style="padding: 12px 15px; font-weight: 700; color: ${warna}; font-family: 'Syne', sans-serif;">${hasilPrediksi}</td>
        </tr>
      `;
    }

    // Tampilkan ke UI dengan animasi
    document.getElementById('tableBody').innerHTML = tableHTML;
    const tableContainer = document.getElementById('tableContainer');
    tableContainer.style.display = 'block';
    
    // Reset animasi agar bisa diulang
    tableContainer.style.animation = 'none';
    setTimeout(() => { tableContainer.style.animation = 'slideUpFade 0.5s ease forwards'; }, 10);
    
    // Reset input file
    fileInput.value = '';
  };

  reader.readAsText(file);
}

// =========================================================
// 4. FITUR SEEDER: LOAD DATA SAMPLE OTOMATIS (35 DATA MAHASISWA)
// =========================================================
function loadSampleData() {
  const sampleData = [
    // Skenario 1: Elite Akademik / Kandidat Terbaik Kelulusan (Cumlaude)
    { nama: "Muhammad Rizqy Zufarrel", ipk: 3.92, hadir: 100, nilai: "sempurna", status: "aktif" },
    { nama: "Ananda Hafiz", ipk: 3.85, hadir: 98, nilai: "sempurna", status: "aktif" },
    { nama: "Zahra Nur Salsabila", ipk: 3.78, hadir: 96, nilai: "sempurna", status: "aktif" },
    { nama: "Farrel Bramasta", ipk: 3.65, hadir: 95, nilai: "sempurna", status: "aktif" },
    { nama: "Citra Kirana", ipk: 3.88, hadir: 97, nilai: "sempurna", status: "aktif" },
    { nama: "Bintang Ramadhan", ipk: 3.95, hadir: 100, nilai: "sempurna", status: "aktif" },
    { nama: "Zahra Larasati", ipk: 3.72, hadir: 94, nilai: "sempurna", status: "aktif" },

    // Skenario 2: Jalur Reguler / Stabil (Lulus Aman)
    { nama: "Rafi Alamsyah", ipk: 3.42, hadir: 88, nilai: "standar", status: "aktif" },
    { nama: "Aditya Pramana", ipk: 3.15, hadir: 85, nilai: "standar", status: "aktif" },
    { nama: "Siti Aminah", ipk: 2.95, hadir: 80, nilai: "standar", status: "aktif" },
    { nama: "Dika Anggara", ipk: 3.30, hadir: 86, nilai: "standar", status: "aktif" },
    { nama: "Intan Permata", ipk: 3.45, hadir: 92, nilai: "standar", status: "aktif" },
    { nama: "Lukman Hakim", ipk: 2.85, hadir: 84, nilai: "standar", status: "aktif" },
    { nama: "Maya Anggraini", ipk: 3.20, hadir: 89, nilai: "standar", status: "aktif" },
    { nama: "Naufal Zaki", ipk: 3.05, hadir: 81, nilai: "standar", status: "aktif" },

    // Skenario 3: Kendala Absensi / Korban Presensi (Hadir < 75%)
    { nama: "Dimas Anggara", ipk: 3.40, hadir: 68, nilai: "standar", status: "aktif" },
    { nama: "Fikri Haikal", ipk: 2.65, hadir: 60, nilai: "buruk", status: "aktif" },
    { nama: "Panji Saputra", ipk: 3.10, hadir: 70, nilai: "standar", status: "aktif" },
    { nama: "Ratu Annisa", ipk: 2.90, hadir: 55, nilai: "buruk", status: "aktif" },
    { nama: "Aryo Bayu", ipk: 3.52, hadir: 72, nilai: "sempurna", status: "aktif" },
    { nama: "Bella Safira", ipk: 2.75, hadir: 64, nilai: "standar", status: "aktif" },
    { nama: "Yuda Pratama", ipk: 1.95, hadir: 45, nilai: "buruk", status: "aktif" },

    // Skenario 4: Kendala Transkrip / Pasukan Mengulang (Nilai Inti Buruk)
    { nama: "Farhan Yudha", ipk: 2.70, hadir: 88, nilai: "buruk", status: "aktif" },
    { nama: "Rina Oktaviani", ipk: 2.45, hadir: 78, nilai: "buruk", status: "aktif" },
    { nama: "Eka Putri", ipk: 2.60, hadir: 85, nilai: "buruk", status: "aktif" },
    { nama: "Faisal Rahman", ipk: 2.25, hadir: 90, nilai: "buruk", status: "aktif" },
    { nama: "Surya Saputra", ipk: 2.55, hadir: 82, nilai: "buruk", status: "aktif" },
    { nama: "Cakra Wijaya", ipk: 2.98, hadir: 87, nilai: "buruk", status: "aktif" },
    { nama: "Putra Dinata", ipk: 2.10, hadir: 79, nilai: "buruk", status: "aktif" },

    // Skenario 5: Hambatan Administratif / Riwayat Cuti Semesters
    { nama: "Dedi Setiawan", ipk: 3.35, hadir: 90, nilai: "standar", status: "cuti" },
    { nama: "Lestari Putri", ipk: 2.80, hadir: 82, nilai: "buruk", status: "cuti" },
    { nama: "Umar Syarif", ipk: 3.68, hadir: 95, nilai: "sempurna", status: "cuti" },
    { nama: "Vina Amelia", ipk: 3.12, hadir: 86, nilai: "standar", status: "cuti" },
    { nama: "Wira Angkasa", ipk: 2.40, hadir: 76, nilai: "buruk", status: "cuti" },

    // Skenario 6: Kasus Evaluasi Mepet Batas Bawah
    { nama: "Gita Amalia", ipk: 2.35, hadir: 80, nilai: "standar", status: "aktif" },
    { nama: "Hadi Sujiwo", ipk: 2.20, hadir: 76, nilai: "standar", status: "aktif" }
  ];

  let tableHTML = '';

  sampleData.forEach(mhs => {
    let hasilPrediksi = "";
    let warna = "";

    if (mhs.hadir < 75) {
      hasilPrediksi = "Gagal Studi / DO"; warna = "#ff2d78";
    } else if (mhs.status === "cuti") {
      hasilPrediksi = "Lulus Terlambat"; warna = "#ffe600";
    } else if (mhs.nilai === "buruk") {
      hasilPrediksi = "Wajib Mengulang"; warna = "#ff2d78";
    } else if (mhs.ipk >= 3.50 && mhs.nilai === "sempurna" && mhs.status === "aktif") {
      hasilPrediksi = "Lulus Cumlaude"; warna = "#39ff82";
    } else if (mhs.ipk >= 2.50) {
      hasilPrediksi = "Lulus Reguler"; warna = "#00f5ff";
    } else {
      hasilPrediksi = "Risiko Terlambat"; warna = "#ffe600";
    }

    tableHTML += `
      <tr style="border-bottom: 1px solid rgba(255,255,255,0.05); transition: background 0.2s;" onmouseover="this.style.background='rgba(255,255,255,0.05)'" onmouseout="this.style.background='transparent'">
        <td style="padding: 12px 15px; color: #f8fafc;">${mhs.nama}</td>
        <td style="padding: 12px 15px; font-family: 'DM Mono', monospace;">${mhs.ipk.toFixed(2)}</td>
        <td style="padding: 12px 15px; font-family: 'DM Mono', monospace;">${mhs.hadir}%</td>
        <td style="padding: 12px 15px; font-weight: 700; color: ${warna}; font-family: 'Syne', sans-serif;">${hasilPrediksi}</td>
      </tr>
    `;
  });

  // Tampilkan hasilnya ke UI dengan animasi
  document.getElementById('tableBody').innerHTML = tableHTML;
  
  const tableContainer = document.getElementById('tableContainer');
  tableContainer.style.display = 'block';
  tableContainer.style.animation = 'none'; 
  setTimeout(() => { tableContainer.style.animation = 'slideUpFade 0.5s ease forwards'; }, 10);
}