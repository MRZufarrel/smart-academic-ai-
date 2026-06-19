from flask import Flask, request, jsonify, send_from_directory
from flask_cors import CORS
import os

app = Flask(__name__)
CORS(app)

# Ambil path direktori tempat app.py berada
BASE_DIR = os.path.dirname(os.path.abspath(__file__))

# 1. Rute Halaman Utama (Menghilangkan Error Not Found)
@app.route('/')
def index():
    return send_from_directory(BASE_DIR, 'index.html')

# 2. Menyediakan file asset (style.css dan script.js)
@app.route('/<path:path>')
def serve_static(path):
    return send_from_directory(BASE_DIR, path)

# 3. Rute API Prediksi Kelulusan
@app.route('/predict', methods=['POST'])
def predict_academic():
    data = request.json
    
    ipk = float(data.get('ipk', 0.0))
    hadir = int(data.get('hadir', 0))
    nilai = data.get('nilai', 'standar')
    status = data.get('status', 'aktif')
    emosi = data.get('emosi', 'bahagia')

    hasil_prediksi = ""
    warna = ""
    analisis = ""

    if hadir < 75:
        hasil_prediksi = "🚨 Terancam Drop Out / Gagal Studi"
        warna = "#ff2d78"
        analisis = "Tingkat kehadiran di bawah 75%. Berdasarkan pedoman akademik, mahasiswa tidak diizinkan mengikuti UAS yang berakibat langsung pada nilai E."
    elif status == "cuti":
        hasil_prediksi = "⏳ Lulus Terlambat (Ekstensi)"
        warna = "#ffe600"
        analisis = "Mahasiswa memiliki riwayat cuti akademik. Secara administratif, diperlukan restrukturisasi KRS untuk mengejar beban sks kelulusan."
    elif nilai == "buruk":
        hasil_prediksi = "⚠️ Tertunda (Wajib Mengulang)"
        warna = "#ff2d78"
        analisis = "Terdapat nilai D atau E pada mata kuliah inti. Mahasiswa diwajibkan mengambil ulang mata kuliah tersebut di semester berikutnya."
    elif ipk >= 3.50 and nilai == "sempurna" and status == "aktif":
        hasil_prediksi = "🎓 Lulus Tepat Waktu (CUMLAUDE)"
        warna = "#39ff82"
        analisis = "Kinerja luar biasa! Syarat Cumlaude terpenuhi. Pertahankan konsistensi riset skripsi Anda."
    elif ipk >= 2.50:
        hasil_prediksi = "🎯 Lulus Tepat Waktu (Reguler)"
        warna = "#00f5ff"
        analisis = "Progres akademik berjalan stabil sesuai kurikulum program studi."
    else:
        hasil_prediksi = "⚠️ Evaluasi Akademik (Risiko Terlambat)"
        warna = "#ffe600"
        analisis = "IPK berada di batas bawah standar kelulusan. Disarankan segera melakukan bimbingan intensif dengan DPA."

    base_score = (ipk / 4.0 * 40) + (hadir / 100 * 40)
    nilai_score = 20 if nilai == 'sempurna' else (10 if nilai == 'standar' else 0)
    penalti_status = -15 if status == 'cuti' else 0
    
    emosi_modifier = 0
    status_mental = ""
    if emosi == "bahagia":
        emosi_modifier = 5
        status_mental = "😊 Kondisi mental prima dan bahagia mendukung fokus penyelesaian tugas akhir."
    elif emosi == "stres":
        emosi_modifier = -10
        status_mental = "😰 Tingkat stres tinggi terdeteksi. Risiko burnout dapat menurunkan konsistensi akademik."
    else:
        emosi_modifier = 0
        status_mental = "😐 Kondisi emosional stabil (Netral)."

    total_probability = base_score + nilai_score + penalti_status + emosi_modifier
    final_confidence = round(min(99.4, max(50.0, total_probability)), 1)

    return jsonify({
        "hasilPrediksi": hasil_prediksi,
        "warna": warna,
        "confidence": f"{final_confidence}%",
        "analisis": f"{analisis} | Status Emosi: {status_mental}"
    })

if __name__ == '__main__':
    app.run(port=5000, debug=True)