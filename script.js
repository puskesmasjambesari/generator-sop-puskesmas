// ==========================================================================
// SOP AP GENERATOR v3.0 - UPTD PUSKESMAS JAMBESARI
// Standar PermenPANRB No. 35/2012:
// - Arial 10/11/12 pt (default 11 pt)
// - Tanpa Footer & Tanpa Banner Lanjutan
// - Kolom Keterangan 100% Input Manual
// - Tinggi Tabel Halaman Penuh Menutup Rapat Hingga Margin Bawah
// - Panah SVG Presisi Anti-Geser Saat Print/PDF
// ==========================================================================

var PAPER_MODES = {
    'a4-portrait':  { w: '210mm', h: '297mm', landscape: false, label: 'A4 Portrait' },
    'a4-landscape': { w: '297mm', h: '210mm', landscape: true,  label: 'A4 Landscape' },
    'f4-portrait':  { w: '215mm', h: '330mm', landscape: false, label: 'F4 Portrait' },
    'f4-landscape': { w: '330mm', h: '215mm', landscape: true,  label: 'F4 Landscape' }
};

var FONT_PRESETS = {
    10: { body: '10pt', th: '9.5pt', meta: '9.5pt', title: '10.5pt', instansi: '10pt' },
    11: { body: '11pt', th: '10pt',  meta: '10pt',  title: '11pt',   instansi: '10.5pt' },
    12: { body: '12pt', th: '11pt',  meta: '11pt',  title: '12pt',   instansi: '11.5pt' }
};

var currentPaperMode = 'a4-portrait';
var currentFontSize = 11;
var customLogoDataUrl = '';
var totalPages = 1;

var dasarHukumList = [
    "Undang-Undang Nomor 17 Tahun 2023 tentang Kesehatan",
    "Peraturan Menteri Kesehatan Nomor 19 Tahun 2024 tentang Penyelenggaraan Pusat Kesehatan Masyarakat"
];

var keterkaitanList = [
    "SOP Pendaftaran Pasien Rawat Jalan",
    "SOP Rekam Medis Pasien"
];

var pelaksanaList = [
    "Petugas Pendaftaran",
    "Perawat Rawat Inap",
    "Dokter Jaga"
];

var stepsList = [
    {
        kegiatan: "Menerima berkas persyaratan dan meneliti kelengkapan identitas dari pemohon",
        pelaksana: "Petugas Pendaftaran",
        jenis: "start",
        waktu: "3 Menit",
        kelengkapan: "KTP / Rujukan",
        output: "Berkas diteliti",
        keterangan: "",
        q1: "", target1: "", q2: "", target2: ""
    },
    {
        kegiatan: "Apakah kelengkapan persyaratan dan data rekam medis lengkap?",
        pelaksana: "Petugas Pendaftaran",
        jenis: "decision",
        waktu: "1 Menit",
        kelengkapan: "Berkas",
        output: "Keputusan",
        keterangan: "",
        q1: "Ya", target1: "", q2: "Tidak", target2: ""
    },
    {
        kegiatan: "Menginput data rekam medis ke dalam sistem SIMPUS dan membuat kartu rawat inap",
        pelaksana: "Petugas Pendaftaran",
        jenis: "process",
        waktu: "5 Menit",
        kelengkapan: "SIMPUS",
        output: "Kartu Rawat Inap",
        keterangan: "",
        q1: "", target1: "", q2: "", target2: ""
    },
    {
        kegiatan: "Melakukan serah terima pasien dan berkas rekam medis ke ruang perawatan",
        pelaksana: "Perawat Rawat Inap",
        jenis: "start",
        waktu: "5 Menit",
        kelengkapan: "Berkas RM",
        output: "Pasien diterima",
        keterangan: "",
        q1: "", target1: "", q2: "", target2: ""
    }
];

window.addEventListener('DOMContentLoaded', function () {
    applyPaperModeStyles(currentPaperMode);
    applyFontPreset(currentFontSize);
    renderTags();
    renderStepsBuilder();
    updatePreview();

    if (document.fonts && document.fonts.ready) {
        document.fonts.ready.then(function () {
            updatePreview();
        });
    }
});

window.addEventListener('resize', function () {
    drawConnectors();
});

window.addEventListener('beforeprint', function () {
    drawConnectors();
});

window.addEventListener('afterprint', function () {
    drawConnectors();
});

// ==========================================================================
// PENGATURAN KERTAS, ORIENTASI, UKURAN FONT, & LOGO
// ==========================================================================

function setPaperMode(modeKey) {
    if (!PAPER_MODES[modeKey]) return;
    currentPaperMode = modeKey;
    applyPaperModeStyles(modeKey);

    var buttons = document.querySelectorAll('.paper-btn');
    for (var i = 0; i < buttons.length; i++) {
        buttons[i].classList.toggle('active', buttons[i].getAttribute('data-mode') === modeKey);
    }

    updatePreview();
}

function applyPaperModeStyles(modeKey) {
    var cfg = PAPER_MODES[modeKey];
    document.documentElement.style.setProperty('--page-w', cfg.w);
    document.documentElement.style.setProperty('--page-h', cfg.h);
    document.body.classList.toggle('is-landscape', cfg.landscape);

    var printStyleEl = document.getElementById('dynamicPagePrintStyle');
    if (printStyleEl) {
        printStyleEl.textContent = '@page { size: ' + cfg.w + ' ' + cfg.h + '; margin: 0; }';
    }
}

function setFontSize(ptVal) {
    if (!FONT_PRESETS[ptVal]) return;
    currentFontSize = ptVal;
    applyFontPreset(ptVal);

    var buttons = document.querySelectorAll('.font-btn');
    for (var i = 0; i < buttons.length; i++) {
        buttons[i].classList.toggle('active', parseInt(buttons[i].getAttribute('data-font'), 10) === ptVal);
    }

    updatePreview();
}

function applyFontPreset(ptVal) {
    var p = FONT_PRESETS[ptVal] || FONT_PRESETS[11];
    var root = document.documentElement;
    root.style.setProperty('--sop-font-size', p.body);
    root.style.setProperty('--sop-th-size', p.th);
    root.style.setProperty('--sop-meta-size', p.meta);
    root.style.setProperty('--sop-title-size', p.title);
    root.style.setProperty('--sop-instansi-size', p.instansi);
}

function handleLogoUpload(event) {
    var file = event.target.files && event.target.files[0];
    if (!file) return;
    var reader = new FileReader();
    reader.onload = function (e) {
        customLogoDataUrl = e.target.result;
        updatePreview();
    };
    reader.readAsDataURL(file);
}

function printSOP() {
    updatePreview();
    drawConnectors();
    requestAnimationFrame(function () {
        drawConnectors();
        window.print();
    });
}

// ==========================================================================
// UTILITAS TEKS & TANGGAL
// ==========================================================================

function escapeHtml(str) {
    return String(str === undefined || str === null ? '' : str)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;');
}

function formatTanggalIndo(dateStr) {
    if (!dateStr) return '-';
    var parts = dateStr.split('-');
    if (parts.length !== 3) return escapeHtml(dateStr);
    var bulan = [
        'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
        'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'
    ];
    var mIdx = parseInt(parts[1], 10) - 1;
    var dNum = parseInt(parts[2], 10);
    if (isNaN(mIdx) || mIdx < 0 || mIdx > 11 || isNaN(dNum)) return escapeHtml(dateStr);
    return (dNum < 10 ? '0' + dNum : dNum) + ' ' + bulan[mIdx] + ' ' + parts[0];
}

// ==========================================================================
// MANAJEMEN TAG (DASAR HUKUM, KETERKAITAN, PELAKSANA)
// ==========================================================================

function renderTags() {
    var elDasar = document.getElementById('listDasarHukum');
    var elKet = document.getElementById('listKeterkaitan');
    var elPel = document.getElementById('listPelaksana');

    elDasar.innerHTML = dasarHukumList.map(function (item, idx) {
        return '<span class="tag-badge">' + escapeHtml(item) +
            ' <i class="fa-solid fa-xmark" title="Hapus" onclick="removeDasar(' + idx + ')"></i></span>';
    }).join('');

    elKet.innerHTML = keterkaitanList.map(function (item, idx) {
        return '<span class="tag-badge">' + escapeHtml(item) +
            ' <i class="fa-solid fa-xmark" title="Hapus" onclick="removeKeterkaitan(' + idx + ')"></i></span>';
    }).join('');

    elPel.innerHTML = pelaksanaList.map(function (item, idx) {
        return '<span class="tag-badge">' + escapeHtml(item) +
            ' <i class="fa-solid fa-xmark" title="Hapus" onclick="removePelaksana(' + idx + ')"></i></span>';
    }).join('');
}

function addDasarHukum() {
    var inputEl = document.getElementById('inpDasarHukum');
    var val = inputEl.value.trim();
    if (val !== '') {
        dasarHukumList.push(val);
        inputEl.value = '';
        renderTags();
        updatePreview();
    }
}

function removeDasar(i) {
    dasarHukumList.splice(i, 1);
    renderTags();
    updatePreview();
}

function addKeterkaitan() {
    var inputEl = document.getElementById('inpKeterkaitan');
    var val = inputEl.value.trim();
    if (val !== '') {
        keterkaitanList.push(val);
        inputEl.value = '';
        renderTags();
        updatePreview();
    }
}

function removeKeterkaitan(i) {
    keterkaitanList.splice(i, 1);
    renderTags();
    updatePreview();
}

function addPelaksana() {
    var inputEl = document.getElementById('inpNamaPelaksana');
    var val = inputEl.value.trim();
    if (val !== '' && pelaksanaList.indexOf(val) === -1) {
        pelaksanaList.push(val);
        inputEl.value = '';
        renderTags();
        renderStepsBuilder();
        updatePreview();
    }
}

function removePelaksana(i) {
    if (pelaksanaList.length <= 1) {
        alert('Minimal harus ada 1 pelaksana pada tabel SOP.');
        return;
    }
    var removedName = pelaksanaList[i];
    pelaksanaList.splice(i, 1);
    for (var s = 0; s < stepsList.length; s++) {
        if (stepsList[s].pelaksana === removedName) {
            stepsList[s].pelaksana = pelaksanaList[0];
        }
    }
    renderTags();
    renderStepsBuilder();
    updatePreview();
}

// ==========================================================================
// MANAJEMEN LANGKAH-LANGKAH SOP (DENGAN INPUT KETERANGAN MANUAL)
// ==========================================================================

function enforceTerminatorShapes() {
    if (stepsList.length > 0) {
        stepsList[0].jenis = 'start';
        stepsList[stepsList.length - 1].jenis = 'start';
        for (var i = 1; i < stepsList.length - 1; i++) {
            if (stepsList[i].jenis === 'start') {
                stepsList[i].jenis = 'process';
            }
        }
    }
}

function addStepRow() {
    stepsList.push({
        kegiatan: "Uraian kegiatan baru...",
        pelaksana: pelaksanaList[0] || "Petugas",
        jenis: "process",
        waktu: "5 Menit",
        kelengkapan: "Dokumen",
        output: "Hasil",
        keterangan: "",
        q1: "",
        target1: "",
        q2: "",
        target2: ""
    });
    enforceTerminatorShapes();
    renderStepsBuilder();
    updatePreview();
}

function removeStep(i) {
    stepsList.splice(i, 1);
    enforceTerminatorShapes();
    renderStepsBuilder();
    updatePreview();
}

function moveStep(i, delta) {
    var target = i + delta;
    if (target < 0 || target >= stepsList.length) return;
    var temp = stepsList[i];
    stepsList[i] = stepsList[target];
    stepsList[target] = temp;
    enforceTerminatorShapes();
    renderStepsBuilder();
    updatePreview();
}

function clearSteps() {
    if (confirm("Apakah Anda yakin ingin menghapus semua langkah SOP?")) {
        stepsList = [];
        renderStepsBuilder();
        updatePreview();
    }
}

function renderStepsBuilder() {
    enforceTerminatorShapes();
    var html = '';
    for (var i = 0; i < stepsList.length; i++) {
        var s = stepsList[i];
        var options = '';
        for (var p = 0; p < pelaksanaList.length; p++) {
            var selected = (s.pelaksana === pelaksanaList[p]) ? 'selected' : '';
            options += '<option value="' + escapeHtml(pelaksanaList[p]) + '" ' + selected + '>' + escapeHtml(pelaksanaList[p]) + '</option>';
        }

        html += '<div class="step-builder-item">';
        html += '<div class="step-builder-header">';
        html += '<span>Langkah #' + (i + 1) + '</span>';
        html += '<div class="step-actions">';
        if (i > 0) {
            html += '<button type="button" class="btn btn-sm btn-ghost" title="Pindah ke atas" onclick="moveStep(' + i + ', -1)"><i class="fa-solid fa-arrow-up"></i></button>';
        }
        if (i < stepsList.length - 1) {
            html += '<button type="button" class="btn btn-sm btn-ghost" title="Pindah ke bawah" onclick="moveStep(' + i + ', 1)"><i class="fa-solid fa-arrow-down"></i></button>';
        }
        html += '<button type="button" class="btn btn-sm btn-danger" title="Hapus langkah" onclick="removeStep(' + i + ')"><i class="fa-solid fa-trash"></i></button>';
        html += '</div></div>';

        html += '<div class="form-group" style="margin-bottom:6px;"><label>Uraian Kegiatan</label>' +
            '<textarea rows="2" oninput="stepsList[' + i + '].kegiatan=this.value; updatePreview()">' + escapeHtml(s.kegiatan) + '</textarea></div>';

        html += '<div class="form-row" style="margin-bottom:6px;">';
        html += '<div><label>Pelaksana</label><select onchange="stepsList[' + i + '].pelaksana=this.value; updatePreview()">' + options + '</select></div>';

        if (i === 0 || i === stepsList.length - 1) {
            html += '<div><label>Simbol</label><input type="text" value="Terminator (Otomatis)" disabled style="background:#f1f5f9; color:#64748b; font-size:11.5px;"></div>';
        } else {
            html += '<div><label>Simbol</label><select onchange="stepsList[' + i + '].jenis=this.value; renderStepsBuilder(); updatePreview()">';
            html += '<option value="process" ' + (s.jenis === 'process' ? 'selected' : '') + '>Proses (Kotak)</option>';
            html += '<option value="decision" ' + (s.jenis === 'decision' ? 'selected' : '') + '>Keputusan (Belah Ketupat)</option>';
            html += '</select></div>';
        }
        html += '</div>';

        html += '<div class="form-row-3" style="margin-bottom:6px;">';
        html += '<div><label>Kelengkapan</label><input type="text" value="' + escapeHtml(s.kelengkapan || '') + '" oninput="stepsList[' + i + '].kelengkapan=this.value; updatePreview()"></div>';
        html += '<div><label>Waktu</label><input type="text" value="' + escapeHtml(s.waktu || '') + '" oninput="stepsList[' + i + '].waktu=this.value; updatePreview()"></div>';
        html += '<div><label>Output</label><input type="text" value="' + escapeHtml(s.output || '') + '" oninput="stepsList[' + i + '].output=this.value; updatePreview()"></div>';
        html += '</div>';

        // Input manual untuk kolom Keterangan
        html += '<div class="form-group" style="margin-bottom:4px;"><label>Keterangan (Isian Manual)</label>' +
            '<textarea rows="2" placeholder="Isi keterangan secara manual (opsional)..." oninput="stepsList[' + i + '].keterangan=this.value; updatePreview()">' + escapeHtml(s.keterangan || '') + '</textarea></div>';

        if (s.jenis === 'decision') {
            html += '<div class="decision-box">';
            html += '<div style="font-size:0.72rem; font-weight:700; color:#1d4ed8; margin-bottom:5px;">Pengaturan Arah Panah Keputusan</div>';
            html += '<div class="form-row" style="margin-bottom:6px;">';
            html += '<div><label>Label Panah 1</label><input type="text" value="' + escapeHtml(s.q1 || '') + '" oninput="stepsList[' + i + '].q1=this.value; updatePreview()" placeholder="Default: Ya"></div>';
            html += '<div><label>Target No. Langkah 1</label><input type="number" min="1" max="' + stepsList.length + '" value="' + escapeHtml(s.target1 || '') + '" oninput="stepsList[' + i + '].target1=this.value; updatePreview()" placeholder="Default: ' + (i + 2) + '"></div>';
            html += '</div>';
            html += '<div class="form-row">';
            html += '<div><label>Label Panah 2</label><input type="text" value="' + escapeHtml(s.q2 || '') + '" oninput="stepsList[' + i + '].q2=this.value; updatePreview()" placeholder="Default: Tidak"></div>';
            html += '<div><label>Target No. Langkah 2</label><input type="number" min="1" max="' + stepsList.length + '" value="' + escapeHtml(s.target2 || '') + '" oninput="stepsList[' + i + '].target2=this.value; updatePreview()" placeholder="Default: ' + Math.max(1, i) + '"></div>';
            html += '</div>';
            html += '</div>';
        }

        html += '</div>';
    }
    document.getElementById('stepsBuilderContainer').innerHTML = html;
}

// ==========================================================================
// PEMBENTUK HTML SIMBOL SVG, IDENTITAS SOP, COLGROUP, & BARIS TABEL
// ==========================================================================

function getFormData() {
    var noSOP = document.getElementById('inpNoSOP').value.trim();
    var tahun = document.getElementById('inpTahun').value.trim();
    return {
        pemda: document.getElementById('cfgPemda').value,
        dinas: document.getElementById('cfgDinas').value,
        puskesmas: document.getElementById('cfgPuskesmas').value,
        kaPuskesmas: document.getElementById('cfgKaPuskesmas').value,
        nipKa: document.getElementById('cfgNipKa').value,
        judul: document.getElementById('inpJudul').value,
        formatNoSOP: '400.7/' + noSOP + '/SOP/430.9.3.15/' + tahun,
        tglBuat: formatTanggalIndo(document.getElementById('inpTglBuat').value),
        tglRevisi: formatTanggalIndo(document.getElementById('inpTglRevisi').value),
        tglEfektif: formatTanggalIndo(document.getElementById('inpTglEfektif').value),
        peringatan: document.getElementById('inpPeringatan').value,
        kualifikasi: document.getElementById('inpKualifikasi').value,
        peralatan: document.getElementById('inpPeralatan').value,
        pencatatan: document.getElementById('InpPencatatan').value
    };
}

function buildColgroupHtml() {
    var isLandscape = PAPER_MODES[currentPaperMode].landscape;
    var n = Math.max(1, pelaksanaList.length);

    var wNo, wUraian, wPelTotal, wKel, wWaktu, wOut, wKet;
    if (isLandscape) {
        wNo = 4;
        wPelTotal = n >= 5 ? 40 : 34;
        wUraian = n >= 5 ? 24 : 27;
        wKel = 9.5;
        wWaktu = 6.5;
        wOut = 9.5;
        wKet = 100 - (wNo + wUraian + wPelTotal + wKel + wWaktu + wOut);
    } else {
        wNo = 4.5;
        wPelTotal = n >= 5 ? 36 : 30;
        wUraian = n >= 5 ? 23.5 : 27;
        wKel = 9.5;
        wWaktu = 7;
        wOut = 10;
        wKet = 100 - (wNo + wUraian + wPelTotal + wKel + wWaktu + wOut);
    }

    var eachPel = (wPelTotal / n).toFixed(3);
    var cols = '<colgroup>' +
        '<col style="width:' + wNo + '%">' +
        '<col style="width:' + wUraian + '%">';
    for (var i = 0; i < n; i++) {
        cols += '<col style="width:' + eachPel + '%">';
    }
    cols += '<col style="width:' + wKel + '%">' +
        '<col style="width:' + wWaktu + '%">' +
        '<col style="width:' + wOut + '%">' +
        '<col style="width:' + wKet.toFixed(2) + '%">' +
        '</colgroup>';
    return cols;
}

function buildShapeSvg(jenis, shapeId) {
    if (jenis === 'start') {
        return '<svg class="flow-svg" id="' + shapeId + '" data-shape="start" width="34" height="17" viewBox="0 0 34 17">' +
            '<rect x="1" y="1" width="32" height="15" rx="7.5" ry="7.5" fill="#ffffff" stroke="#000000" stroke-width="1.4"/>' +
            '</svg>';
    }
    if (jenis === 'decision') {
        return '<svg class="flow-svg" id="' + shapeId + '" data-shape="decision" width="26" height="24" viewBox="0 0 26 24">' +
            '<polygon points="13,1 25,12 13,23 1,12" fill="#ffffff" stroke="#000000" stroke-width="1.4"/>' +
            '</svg>';
    }
    return '<svg class="flow-svg" id="' + shapeId + '" data-shape="process" width="30" height="17" viewBox="0 0 30 17">' +
        '<rect x="1" y="1" width="28" height="15" fill="#ffffff" stroke="#000000" stroke-width="1.4"/>' +
        '</svg>';
}

function buildOffPageSvg(letter, shapeId) {
    return '<svg class="flow-svg" id="' + shapeId + '" data-shape="offpage" width="22" height="21" viewBox="0 0 22 21">' +
        '<polygon points="1,1 21,1 21,12 11,20 1,12" fill="#ffffff" stroke="#000000" stroke-width="1.4"/>' +
        '<text x="11" y="11.5" text-anchor="middle" font-size="9" font-weight="bold" font-family="Arial" fill="#000000">' + escapeHtml(letter) + '</text>' +
        '</svg>';
}

// Matriks Identitas SOP sesuai Lampiran PermenPANRB No. 35 Tahun 2012
function buildHeaderPageOne(data) {
    var logoSrc = customLogoDataUrl || 'Lambang_Bondowoso.jpg';
    var htmlDasar = dasarHukumList.map(function (d) { return '<li>' + escapeHtml(d) + '</li>'; }).join('');
    var htmlKet = keterkaitanList.map(function (k) { return '<li>' + escapeHtml(k) + '</li>'; }).join('');

    return '<table class="sop-header-table">' +
        '<tr>' +
            '<td rowspan="6" class="logo-cell">' +
                '<img src="' + logoSrc + '" alt="Logo Daerah" class="sop-logo-img" onload="drawConnectors()" onerror="if(!this.dataset.tried){this.dataset.tried=1;this.src=\'Lambang_Bondowoso (1).jpg\';}else{this.style.visibility=\'hidden\';}" />' +
                '<div class="instansi-text">' + escapeHtml(data.pemda) + '<br>' + escapeHtml(data.dinas) + '<br>' + escapeHtml(data.puskesmas) + '</div>' +
            '</td>' +
            '<td class="meta-lbl">NOMOR SOP</td>' +
            '<td class="meta-val">' + escapeHtml(data.formatNoSOP) + '</td>' +
        '</tr>' +
        '<tr><td class="meta-lbl">TGL. PEMBUATAN</td><td class="meta-val">' + data.tglBuat + '</td></tr>' +
        '<tr><td class="meta-lbl">TGL. REVISI</td><td class="meta-val">' + data.tglRevisi + '</td></tr>' +
        '<tr><td class="meta-lbl">TGL. EFEKTIF</td><td class="meta-val">' + data.tglEfektif + '</td></tr>' +
        '<tr>' +
            '<td class="meta-lbl">DISAHKAN OLEH</td>' +
            '<td class="sig-cell">' +
                '<div>KEPALA ' + escapeHtml(data.puskesmas).toUpperCase() + '</div>' +
                '<div style="height: 28px;"></div>' +
                '<div style="font-weight: bold; text-decoration: underline;">' + escapeHtml(data.kaPuskesmas) + '</div>' +
                '<div>NIP. ' + escapeHtml(data.nipKa) + '</div>' +
            '</td>' +
        '</tr>' +
        '<tr>' +
            '<td class="meta-lbl">NAMA SOP</td>' +
            '<td class="meta-val nama-sop-val">' + escapeHtml(data.judul) + '</td>' +
        '</tr>' +
    '</table>' +
    '<table class="sop-meta-grid">' +
        '<tr>' +
            '<td><div class="section-box-title">DASAR HUKUM</div><ol class="meta-list-ol">' + htmlDasar + '</ol></td>' +
            '<td><div class="section-box-title">KUALIFIKASI PELAKSANA</div><div class="meta-text-body">' + escapeHtml(data.kualifikasi) + '</div></td>' +
        '</tr>' +
        '<tr>' +
            '<td><div class="section-box-title">KETERKAITAN</div><ul class="meta-list-ul">' + htmlKet + '</ul></td>' +
            '<td><div class="section-box-title">PERALATAN / PERLENGKAPAN</div><div class="meta-text-body">' + escapeHtml(data.peralatan) + '</div></td>' +
        '</tr>' +
        '<tr>' +
            '<td><div class="section-box-title">PERINGATAN</div><div class="meta-text-body">' + escapeHtml(data.peringatan) + '</div></td>' +
            '<td><div class="section-box-title">PENCATATAN DAN PENDATAAN</div><div class="meta-text-body">' + escapeHtml(data.pencatatan) + '</div></td>' +
        '</tr>' +
    '</table>';
}

function buildTableHeadHtml() {
    var activeActors = pelaksanaList.length ? pelaksanaList : ['Pelaksana'];
    var pelaksanaTh = activeActors.map(function (name) {
        return '<th>' + escapeHtml(name) + '</th>';
    }).join('');

    return buildColgroupHtml() +
        '<thead>' +
            '<tr>' +
                '<th rowspan="2">No</th>' +
                '<th rowspan="2">Uraian Kegiatan</th>' +
                '<th colspan="' + activeActors.length + '">Pelaksana</th>' +
                '<th colspan="3">Mutu Baku</th>' +
                '<th rowspan="2">Keterangan</th>' +
            '</tr>' +
            '<tr>' +
                pelaksanaTh +
                '<th>Kelengkapan</th>' +
                '<th>Waktu</th>' +
                '<th>Output</th>' +
            '</tr>' +
        '</thead>';
}

function buildStepRowHtml(globalIdx, sItem, assignIds) {
    var activeActors = pelaksanaList.length ? pelaksanaList : ['Pelaksana'];
    var pelaksanaCells = '';
    var matched = false;

    for (var pc = 0; pc < activeActors.length; pc++) {
        var isMatch = (sItem.pelaksana === activeActors[pc]) ||
            (!matched && pc === activeActors.length - 1 && activeActors.indexOf(sItem.pelaksana) === -1);
        if (isMatch) {
            matched = true;
            var shapeId = assignIds ? ('shape-' + globalIdx) : ('tmp-shape-' + globalIdx);
            pelaksanaCells += '<td class="flow-cell" data-step-idx="' + globalIdx + '" data-pelaksana-idx="' + pc + '">' +
                buildShapeSvg(sItem.jenis, shapeId) +
                '</td>';
        } else {
            pelaksanaCells += '<td class="flow-cell"></td>';
        }
    }

    // Kolom Keterangan 100% manual (tidak ada isian otomatis dari belah ketupat)
    var ketText = (sItem.keterangan && sItem.keterangan.trim() !== '') ? escapeHtml(sItem.keterangan.trim()) : '';

    return '<tr class="step-row">' +
        '<td class="col-no">' + (globalIdx + 1) + '</td>' +
        '<td class="col-uraian">' + escapeHtml(sItem.kegiatan) + '</td>' +
        pelaksanaCells +
        '<td class="col-mutu">' + escapeHtml(sItem.kelengkapan || '') + '</td>' +
        '<td class="col-waktu">' + escapeHtml(sItem.waktu || '') + '</td>' +
        '<td class="col-mutu">' + escapeHtml(sItem.output || '') + '</td>' +
        '<td class="col-ket">' + ketText + '</td>' +
    '</tr>';
}

function buildConnectorRowHtml(pelaksanaName, letter, shapeId) {
    var activeActors = pelaksanaList.length ? pelaksanaList : ['Pelaksana'];
    var targetIdx = activeActors.indexOf(pelaksanaName);
    if (targetIdx === -1) targetIdx = 0;

    var cells = '';
    for (var pc = 0; pc < activeActors.length; pc++) {
        if (pc === targetIdx) {
            cells += '<td class="flow-cell">' + buildOffPageSvg(letter, shapeId) + '</td>';
        } else {
            cells += '<td class="flow-cell"></td>';
        }
    }

    return '<tr class="connector-row">' +
        '<td></td><td></td>' +
        cells +
        '<td></td><td></td><td></td><td></td>' +
    '</tr>';
}

// ==========================================================================
// PAGINASI DINAMIS & PENUTUPAN TINGGI TABEL HALAMAN PENUH (PRESISI 2-PASS)
// ==========================================================================

function getPageMaxContentHeight(pageEl) {
    var computed = window.getComputedStyle(pageEl);
    var padTop = parseFloat(computed.paddingTop) || 0;
    var padBottom = parseFloat(computed.paddingBottom) || 0;
    return Math.floor(pageEl.clientHeight - padTop - padBottom);
}

function computeDynamicPageRanges(container, data) {
    if (stepsList.length === 0) {
        return [{ start: 0, count: 0 }];
    }

    var ranges = [];
    var cursor = 0;
    var pageIdx = 0;

    while (cursor < stepsList.length) {
        var tempPage = document.createElement('div');
        tempPage.className = 'a4-page';
        tempPage.setAttribute('data-page-idx', pageIdx);
        tempPage.style.visibility = 'hidden';

        var headerHtml = (pageIdx === 0) ? buildHeaderPageOne(data) : '';
        tempPage.innerHTML =
            '<div class="page-body">' +
                headerHtml +
                '<table class="sop-table">' + buildTableHeadHtml() + '<tbody></tbody></table>' +
            '</div>';

        container.appendChild(tempPage);

        var maxBodyHeight = getPageMaxContentHeight(tempPage);
        var pageBody = tempPage.querySelector('.page-body');
        var tbody = tempPage.querySelector('tbody');

        if (pageIdx > 0) {
            var prevPelaksana = stepsList[cursor - 1] ? stepsList[cursor - 1].pelaksana : pelaksanaList[0];
            tbody.insertAdjacentHTML('beforeend', buildConnectorRowHtml(prevPelaksana, 'A', 'tmp-in-' + pageIdx));
        }

        var testOutRow = document.createElement('tbody');
        testOutRow.innerHTML = buildConnectorRowHtml(pelaksanaList[0] || 'Pelaksana', 'A', 'tmp-measure-out');
        var probeTr = testOutRow.firstElementChild;
        tbody.appendChild(probeTr);
        var offPageRowHeight = probeTr.offsetHeight || 29;
        tbody.removeChild(probeTr);

        var count = 0;
        while (cursor + count < stepsList.length) {
            var stepIdx = cursor + count;
            tbody.insertAdjacentHTML('beforeend', buildStepRowHtml(stepIdx, stepsList[stepIdx], false));

            var isLastGlobalStep = (stepIdx === stepsList.length - 1);
            var reserve = isLastGlobalStep ? 0 : offPageRowHeight;

            if (pageBody.offsetHeight + reserve > maxBodyHeight) {
                if (count === 0) {
                    count = 1;
                    break;
                } else {
                    tbody.removeChild(tbody.lastElementChild);
                    break;
                }
            }
            count++;
        }

        container.removeChild(tempPage);
        ranges.push({ start: cursor, count: count });
        cursor += count;
        pageIdx++;

        if (pageIdx > 30) break;
    }

    if (ranges.length > 1) {
        var lastRange = ranges[ranges.length - 1];
        var prevRange = ranges[ranges.length - 2];
        if (lastRange.count === 1 && prevRange.count > 2) {
            prevRange.count -= 1;
            lastRange.start -= 1;
            lastRange.count += 1;
        }
    }

    return ranges;
}

function getConnectorLetter(breakIndex) {
    var letters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
    return letters[breakIndex % letters.length];
}

// Menutup penuh tinggi tabel hingga batas margin bawah pada setiap halaman penuh (bukan halaman akhir)
function balanceFullPageTableHeight(pageDiv) {
    var maxBodyHeight = getPageMaxContentHeight(pageDiv);
    var pageBody = pageDiv.querySelector('.page-body');
    if (!pageBody) return;

    var stepRows = pageDiv.querySelectorAll('tbody tr.step-row');
    if (stepRows.length === 0) return;

    var slack = Math.floor(maxBodyHeight - pageBody.offsetHeight);
    if (slack > 1) {
        var baseHeights = [];
        for (var i = 0; i < stepRows.length; i++) {
            baseHeights.push(stepRows[i].getBoundingClientRect().height);
        }

        var addPerRow = Math.floor(slack / stepRows.length);
        var remainder = slack % stepRows.length;

        for (var j = 0; j < stepRows.length; j++) {
            var targetH = Math.floor(baseHeights[j] + addPerRow + (j < remainder ? 1 : 0));
            stepRows[j].style.height = targetH + 'px';
            var cells = stepRows[j].children;
            for (var c = 0; c < cells.length; c++) {
                cells[c].style.height = targetH + 'px';
            }
        }

        // Pass ke-2 koreksi presisi 1 px akibat border-collapse
        var residual = Math.floor(maxBodyHeight - pageBody.offsetHeight);
        if (residual !== 0) {
            var lastRow = stepRows[stepRows.length - 1];
            var curLastH = Math.floor(lastRow.getBoundingClientRect().height);
            var adjustedH = Math.max(30, curLastH + residual);
            lastRow.style.height = adjustedH + 'px';
            for (var k = 0; k < lastRow.children.length; k++) {
                lastRow.children[k].style.height = adjustedH + 'px';
            }
        }
    }
}

// ==========================================================================
// RENDER PREVIEW MULTI-HALAMAN (TANPA FOOTER & TANPA BANNER LANJUTAN)
// ==========================================================================

function updatePreview() {
    enforceTerminatorShapes();
    var data = getFormData();
    var container = document.getElementById('previewAreaContainer');
    container.innerHTML = '';

    var pageRanges = computeDynamicPageRanges(container, data);
    totalPages = pageRanges.length;

    var badgeEl = document.getElementById('pageSummaryBadge');
    if (badgeEl) {
        badgeEl.innerHTML = '<i class="fa-solid fa-layer-group"></i> ' + totalPages +
            ' Hal. (' + PAPER_MODES[currentPaperMode].label + ' • Arial ' + currentFontSize + ' pt)';
    }

    for (var pageIdx = 0; pageIdx < pageRanges.length; pageIdx++) {
        var range = pageRanges[pageIdx];
        var startIdx = range.start;
        var endIdx = startIdx + range.count;
        var isFullPage = (pageIdx < totalPages - 1);

        var pageDiv = document.createElement('div');
        pageDiv.className = 'a4-page' + (isFullPage ? ' page-full' : ' page-last');
        pageDiv.setAttribute('data-page-idx', pageIdx);
        pageDiv.setAttribute('data-start-idx', startIdx);
        pageDiv.setAttribute('data-end-idx', endIdx);

        var headerHtml = (pageIdx === 0) ? buildHeaderPageOne(data) : '';
        var rowsHtml = '';

        // Off-page connector MASUK di bagian atas halaman lanjutan (Halaman 2+)
        if (pageIdx > 0 && startIdx > 0) {
            var incomingLetter = getConnectorLetter(pageIdx - 1);
            var prevStepPelaksana = stepsList[startIdx - 1].pelaksana;
            rowsHtml += buildConnectorRowHtml(prevStepPelaksana, incomingLetter, 'offpage-in-' + pageIdx);
        }

        // Baris langkah-langkah utama
        for (var idx = startIdx; idx < endIdx; idx++) {
            rowsHtml += buildStepRowHtml(idx, stepsList[idx], true);
        }

        // Off-page connector KELUAR di bagian bawah halaman penuh
        if (isFullPage && endIdx > startIdx) {
            var outgoingLetter = getConnectorLetter(pageIdx);
            var lastStepPelaksana = stepsList[endIdx - 1].pelaksana;
            rowsHtml += buildConnectorRowHtml(lastStepPelaksana, outgoingLetter, 'offpage-out-' + pageIdx);
        }

        pageDiv.innerHTML =
            '<div class="page-body">' +
                headerHtml +
                '<table class="sop-table" id="table-page-' + pageIdx + '">' +
                    buildTableHeadHtml() +
                    '<tbody>' + rowsHtml + '</tbody>' +
                '</table>' +
            '</div>';

        container.appendChild(pageDiv);

        if (isFullPage) {
            balanceFullPageTableHeight(pageDiv);
        }
    }

    requestAnimationFrame(drawConnectors);
}

// ==========================================================================
// MESIN PANAH SVG ORTHOGONAL PRESISI (VIEWBOX DINAMIS ANTI-GESER)
// ==========================================================================

function drawConnectors() {
    var oldSvgs = document.querySelectorAll('.connectorSvgOverlay');
    for (var o = 0; o < oldSvgs.length; o++) {
        oldSvgs[o].remove();
    }

    var pages = document.querySelectorAll('.a4-page');
    var svgNS = 'http://www.w3.org/2000/svg';

    for (var p = 0; p < pages.length; p++) {
        var pageDiv = pages[p];
        var pageRect = pageDiv.getBoundingClientRect();
        if (pageRect.width === 0 || pageRect.height === 0) continue;

        var startIdx = parseInt(pageDiv.getAttribute('data-start-idx'), 10);
        var endIdx = parseInt(pageDiv.getAttribute('data-end-idx'), 10);

        var svg = document.createElementNS(svgNS, 'svg');
        svg.setAttribute('class', 'connectorSvgOverlay');
        svg.setAttribute('viewBox', '0 0 ' + pageRect.width.toFixed(2) + ' ' + pageRect.height.toFixed(2));
        svg.setAttribute('preserveAspectRatio', 'none');

        var defs = document.createElementNS(svgNS, 'defs');
        var marker = document.createElementNS(svgNS, 'marker');
        marker.setAttribute('id', 'arrowhead-' + p);
        marker.setAttribute('markerWidth', '7');
        marker.setAttribute('markerHeight', '7');
        marker.setAttribute('refX', '6');
        marker.setAttribute('refY', '3.5');
        marker.setAttribute('orient', 'auto');
        marker.setAttribute('markerUnits', 'userSpaceOnUse');

        var markerPath = document.createElementNS(svgNS, 'path');
        markerPath.setAttribute('d', 'M0,0.5 L6.5,3.5 L0,6.5 Z');
        markerPath.setAttribute('fill', '#000000');
        marker.appendChild(markerPath);
        defs.appendChild(marker);
        svg.appendChild(defs);

        var loopCount = 0;
        var skipCount = 0;

        function getBox(el) {
            var r = el.getBoundingClientRect();
            var td = el.closest('td');
            var tdRect = td ? td.getBoundingClientRect() : r;
            return {
                left: r.left - pageRect.left,
                right: r.right - pageRect.left,
                top: r.top - pageRect.top,
                bottom: r.bottom - pageRect.top,
                cx: r.left + r.width / 2 - pageRect.left,
                cy: r.top + r.height / 2 - pageRect.top,
                tdLeft: tdRect.left - pageRect.left,
                tdRight: tdRect.right - pageRect.left
            };
        }

        function addLabel(textStr, x, y, anchor) {
            if (!textStr) return;
            var txt = document.createElementNS(svgNS, 'text');
            txt.textContent = textStr;
            txt.setAttribute('x', x.toFixed(1));
            txt.setAttribute('y', y.toFixed(1));
            txt.setAttribute('text-anchor', anchor || 'start');
            txt.setAttribute('font-size', '8pt');
            txt.setAttribute('font-family', 'Arial, Helvetica, sans-serif');
            txt.setAttribute('font-weight', 'bold');
            txt.setAttribute('fill', '#000000');
            txt.setAttribute('stroke', '#ffffff');
            txt.setAttribute('stroke-width', '3');
            txt.setAttribute('paint-order', 'stroke');
            svg.appendChild(txt);
        }

        function connectElements(el1, el2, opts) {
            if (!el1 || !el2) return;
            opts = opts || {};

            var b1 = getBox(el1);
            var b2 = getBox(el2);
            var sameCol = Math.abs(b1.cx - b2.cx) < 2.5;
            var isBackward = b2.cy <= b1.cy;
            var isAdjacent = !!opts.isAdjacent;
            var labelText = opts.label || '';

            var dAttr = '';
            var lblX = b1.cx + 5;
            var lblY = b1.bottom + 11;
            var lblAnchor = 'start';

            if (!isBackward) {
                if (sameCol && isAdjacent) {
                    dAttr = 'M ' + b1.cx + ' ' + b1.bottom + ' L ' + b2.cx + ' ' + (b2.top - 1);
                    lblX = b1.cx + 5;
                    lblY = b1.bottom + Math.min(13, Math.max(9, (b2.top - b1.bottom) / 2 + 3));
                    lblAnchor = 'start';
                } else if (!sameCol && isAdjacent) {
                    if (b2.cx > b1.cx) {
                        dAttr = 'M ' + b1.right + ' ' + b1.cy + ' L ' + b2.cx + ' ' + b1.cy + ' L ' + b2.cx + ' ' + (b2.top - 1);
                        lblX = b1.right + 4;
                        lblY = b1.cy - 4;
                        lblAnchor = 'start';
                    } else {
                        dAttr = 'M ' + b1.left + ' ' + b1.cy + ' L ' + b2.cx + ' ' + b1.cy + ' L ' + b2.cx + ' ' + (b2.top - 1);
                        lblX = b1.left - 4;
                        lblY = b1.cy - 4;
                        lblAnchor = 'end';
                    }
                } else if (sameCol && !isAdjacent) {
                    var skipOffset = 10 + (skipCount * 4);
                    skipCount++;
                    var leftCorridor = Math.max(b1.tdLeft + 3, b1.left - skipOffset);
                    dAttr = 'M ' + b1.left + ' ' + b1.cy +
                        ' L ' + leftCorridor + ' ' + b1.cy +
                        ' L ' + leftCorridor + ' ' + b2.cy +
                        ' L ' + (b2.left - 1) + ' ' + b2.cy;
                    lblX = b1.left - 4;
                    lblY = b1.cy - 4;
                    lblAnchor = 'end';
                } else {
                    if (b2.cx > b1.cx) {
                        var corridorR = Math.min(b2.left - 7, b2.tdLeft + 5);
                        dAttr = 'M ' + b1.right + ' ' + b1.cy +
                            ' L ' + corridorR + ' ' + b1.cy +
                            ' L ' + corridorR + ' ' + b2.cy +
                            ' L ' + (b2.left - 1) + ' ' + b2.cy;
                        lblX = b1.right + 4;
                        lblY = b1.cy - 4;
                        lblAnchor = 'start';
                    } else {
                        var corridorL = Math.max(b2.right + 7, b2.tdRight - 5);
                        dAttr = 'M ' + b1.left + ' ' + b1.cy +
                            ' L ' + corridorL + ' ' + b1.cy +
                            ' L ' + corridorL + ' ' + b2.cy +
                            ' L ' + (b2.right + 1) + ' ' + b2.cy;
                        lblX = b1.left - 4;
                        lblY = b1.cy - 4;
                        lblAnchor = 'end';
                    }
                }
            } else {
                var stagger = loopCount * 4;
                loopCount++;

                if (sameCol || b2.cx < b1.cx) {
                    var maxRight = Math.max(b1.right, b2.right);
                    var maxTdRight = Math.max(b1.tdRight, b2.tdRight);
                    var backX = Math.min(maxTdRight - 3, maxRight + 10 + stagger);
                    if (backX <= maxRight + 4) backX = maxRight + 8 + stagger;

                    dAttr = 'M ' + b1.right + ' ' + b1.cy +
                        ' L ' + backX + ' ' + b1.cy +
                        ' L ' + backX + ' ' + b2.cy +
                        ' L ' + (b2.right + 1) + ' ' + b2.cy;
                    lblX = b1.right + 3;
                    lblY = b1.cy - 4;
                    lblAnchor = 'start';
                } else {
                    var upCorridor = Math.min(b2.left - 7, b2.tdLeft + 5 + stagger);
                    dAttr = 'M ' + b1.right + ' ' + b1.cy +
                        ' L ' + upCorridor + ' ' + b1.cy +
                        ' L ' + upCorridor + ' ' + b2.cy +
                        ' L ' + (b2.left - 1) + ' ' + b2.cy;
                    lblX = b1.right + 3;
                    lblY = b1.cy - 4;
                    lblAnchor = 'start';
                }
            }

            var path = document.createElementNS(svgNS, 'path');
            path.setAttribute('d', dAttr);
            path.setAttribute('stroke', '#000000');
            path.setAttribute('stroke-width', '1.15');
            path.setAttribute('stroke-linejoin', 'miter');
            path.setAttribute('fill', 'none');
            path.setAttribute('marker-end', 'url(#arrowhead-' + p + ')');
            svg.appendChild(path);

            if (labelText) {
                addLabel(labelText, lblX, lblY, lblAnchor);
            }
        }

        // 1. Panah dari Off-Page Connector MASUK -> langkah pertama halaman ini
        if (p > 0 && endIdx > startIdx) {
            var inEl = document.getElementById('offpage-in-' + p);
            var firstStepEl = document.getElementById('shape-' + startIdx);
            connectElements(inEl, firstStepEl, { isAdjacent: true });
        }

        // 2. Panah antar langkah pada halaman ini
        for (var i = startIdx; i < endIdx; i++) {
            var s = stepsList[i];
            var curEl = document.getElementById('shape-' + i);

            if (s.jenis === 'decision') {
                var t1 = (s.target1 !== undefined && s.target1 !== '' && !isNaN(s.target1))
                    ? parseInt(s.target1, 10) - 1
                    : (i + 1);
                var lbl1 = (s.q1 && s.q1.trim()) ? s.q1.trim() : 'Ya';

                if (t1 >= startIdx && t1 < endIdx && t1 !== i) {
                    connectElements(curEl, document.getElementById('shape-' + t1), {
                        isAdjacent: (t1 === i + 1),
                        label: lbl1
                    });
                } else if (i === endIdx - 1 && t1 === endIdx && p < pages.length - 1) {
                    connectElements(curEl, document.getElementById('offpage-out-' + p), {
                        isAdjacent: true,
                        label: lbl1
                    });
                }

                var t2 = (s.target2 !== undefined && s.target2 !== '' && !isNaN(s.target2))
                    ? parseInt(s.target2, 10) - 1
                    : Math.max(0, i - 1);
                var lbl2 = (s.q2 && s.q2.trim()) ? s.q2.trim() : 'Tidak';

                if (t2 >= startIdx && t2 < endIdx && t2 !== i) {
                    connectElements(curEl, document.getElementById('shape-' + t2), {
                        isAdjacent: (t2 === i + 1),
                        label: lbl2
                    });
                } else if (i === endIdx - 1 && t2 === endIdx && p < pages.length - 1) {
                    connectElements(curEl, document.getElementById('offpage-out-' + p), {
                        isAdjacent: true,
                        label: lbl2
                    });
                }
            } else {
                if (i + 1 < endIdx) {
                    connectElements(curEl, document.getElementById('shape-' + (i + 1)), { isAdjacent: true });
                } else if (i === endIdx - 1 && p < pages.length - 1) {
                    connectElements(curEl, document.getElementById('offpage-out-' + p), { isAdjacent: true });
                }
            }
        }

        pageDiv.appendChild(svg);
    }
}
