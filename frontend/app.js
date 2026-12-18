(function () {
  'use strict';

  const DAFTAR_EDISI = Object.keys(DATA_FIFA).map(Number).sort((a, b) => a - b);
  const DAFTAR_N_BAKU = DATA_FIFA[DAFTAR_EDISI[0]].map((baris) => baris.ukuran_masukan_n);
  const DEFAULT_BENCHMARK_N = [1, 10, 20, 50, 100, 200, 500, 1000, 2000, 3000, 4000, 5000];

  const WARNA_EDISI = {
    17: '#4d5f2f',
    18: '#7a8f49',
    19: '#2d7a78',
    20: '#d02a74',
    21: '#e06d53',
    22: '#6b4c9a',
    23: '#264653'
  };

  const state = {
    mode: 'a', 
    algoritma: 'keduanya', 
    edisiAktif: 23, 
    nTerpilihA: new Set(DAFTAR_N_BAKU),
    skalaY: 'linear',
    algoGrafikBanding: 'iteratif', 
    barisTabelAktif: [],
    modeTabelSaatIni: 'tunggal', 
    sedangMengukur: false,
    batalkanPengukuran: false,
    chartInstance: null
  };

  const el = {
    statKlub: document.getElementById('stat-klub'),
    statEdisi: document.getElementById('stat-edisi'),
    statMaks: document.getElementById('stat-maks'),
    tabModeA: document.getElementById('tab-mode-a'),
    tabModeB: document.getElementById('tab-mode-b'),
    panelModeA: document.getElementById('panel-mode-a'),
    panelModeB: document.getElementById('panel-mode-b'),
    kontrolKiriA: document.getElementById('kontrol-kiri-a'),
    kontrolKiriB: document.getElementById('kontrol-kiri-b'),
    edisiPills: document.getElementById('edisi-pills'),
    infoKlubEdisi: document.getElementById('info-klub-edisi'),
    nCheckboxGrid: document.getElementById('n-checkbox-grid'),
    btnASemua: document.getElementById('btn-a-semua'),
    btnALiga: document.getElementById('btn-a-liga'),
    btnADataset: document.getElementById('btn-a-dataset'),
    btnAKlub: document.getElementById('btn-a-klub'),
    btnTampilkanA: document.getElementById('btn-tampilkan-a'),
    inputRepetisi: document.getElementById('input-repetisi'),
    inputDaftarN: document.getElementById('input-daftar-n'),
    btnBDefault: document.getElementById('btn-b-default'),
    btnBLiga20: document.getElementById('btn-b-liga20'),
    btnBUcl32: document.getElementById('btn-b-ucl32'),
    btnBFifa23: document.getElementById('btn-b-fifa23'),
    btnJalankanB: document.getElementById('btn-jalankan-b'),
    btnBatalB: document.getElementById('btn-batal-b'),
    progressWrapper: document.getElementById('progress-wrapper'),
    progressFill: document.getElementById('progress-fill'),
    progressText: document.getElementById('progress-text'),
    pesanStatus: document.getElementById('pesan-status'),
    detailFaktorialKecil: document.getElementById('detail-faktorial-kecil'),
    smallFactorialSubtitle: document.getElementById('small-factorial-subtitle'),
    smallFactorialList: document.getElementById('small-factorial-list'),
    resultsSubtitle: document.getElementById('results-subtitle'),
    slopeIteratif: document.getElementById('slope-iteratif'),
    slopeRekursif: document.getElementById('slope-rekursif'),
    eduSlopeValue: document.getElementById('edu-slope-value'),
    sumberAktif: document.getElementById('sumber-aktif'),
    tabelHead: document.getElementById('tabel-head'),
    tabelBody: document.getElementById('tabel-body'),
    btnUnduhCsv: document.getElementById('btn-unduh-csv'),
    btnSkalaLinear: document.getElementById('btn-skala-linear'),
    btnSkalaLog: document.getElementById('btn-skala-log'),
    btnUnduhPng: document.getElementById('btn-unduh-png'),
    compareChartToggle: document.getElementById('compare-chart-toggle'),
    canvasGrafik: document.getElementById('grafik-waktu')
  };

  function formatRibuan(angka) {
    return Number(angka).toLocaleString('id-ID');
  }

  function formatMs(nilai) {
    if (nilai === null || nilai === undefined || Number.isNaN(nilai)) {
      return '-';
    }
    return Number(nilai).toFixed(4);
  }

  function tampilkanPesan(teks, tampil = true) {
    if (!tampil || !teks) {
      el.pesanStatus.classList.add('hidden');
      el.pesanStatus.textContent = '';
      return;
    }
    el.pesanStatus.textContent = teks;
    el.pesanStatus.classList.remove('hidden');
  }

  function inisialisasiStatistik() {
    const edisiTerbaru = DAFTAR_EDISI[DAFTAR_EDISI.length - 1];
    const klubTerbaru = JUMLAH_KLUB_FIFA[edisiTerbaru];
    const maksN = Math.max(...DAFTAR_N_BAKU);

    el.statKlub.textContent = String(klubTerbaru);
    el.statEdisi.textContent = String(DAFTAR_EDISI.length);
    el.statMaks.textContent = String(maksN);
  }

  function renderEdisiPills() {
    el.edisiPills.innerHTML = '';

    DAFTAR_EDISI.forEach((edisi) => {
      const label = document.createElement('label');
      label.className = 'radio-pill';

      const input = document.createElement('input');
      input.type = 'radio';
      input.name = 'edisi-fifa';
      input.value = String(edisi);
      if (state.edisiAktif === edisi) {
        input.checked = true;
      }

      const span = document.createElement('span');
      span.textContent = `FIFA ${edisi}`;

      input.addEventListener('change', () => {
        state.edisiAktif = edisi;
        perbaruiInfoKlubEdisi();
        jalankanModeA();
      });

      label.appendChild(input);
      label.appendChild(span);
      el.edisiPills.appendChild(label);
    });

    const labelSemua = document.createElement('label');
    labelSemua.className = 'radio-pill';

    const inputSemua = document.createElement('input');
    inputSemua.type = 'radio';
    inputSemua.name = 'edisi-fifa';
    inputSemua.value = 'semua';
    if (state.edisiAktif === 'semua') {
      inputSemua.checked = true;
    }

    const spanSemua = document.createElement('span');
    spanSemua.textContent = 'Bandingkan semua edisi';

    inputSemua.addEventListener('change', () => {
      state.edisiAktif = 'semua';
      perbaruiInfoKlubEdisi();
      jalankanModeA();
    });

    labelSemua.appendChild(inputSemua);
    labelSemua.appendChild(spanSemua);
    el.edisiPills.appendChild(labelSemua);
  }

  function perbaruiInfoKlubEdisi() {
    if (state.edisiAktif === 'semua') {
      el.infoKlubEdisi.textContent =
        'Mode perbandingan: menampilkan ringkasan seluruh edisi FIFA 17 hingga FIFA 23.';
      el.btnAKlub.textContent = 'Ukur n = klub tiap edisi';
    } else {
      const jumlahKlub = JUMLAH_KLUB_FIFA[state.edisiAktif];
      el.infoKlubEdisi.textContent =
        `Edisi aktif: FIFA ${state.edisiAktif} (${jumlahKlub} klub unik pada dataset).`;
      el.btnAKlub.textContent = `n = jumlah klub FIFA ${state.edisiAktif} (${jumlahKlub})`;
    }
  }

  function renderCheckboxN() {
    el.nCheckboxGrid.innerHTML = '';
    DAFTAR_N_BAKU.forEach((n) => {
      const label = document.createElement('label');
      label.className = 'n-check-item';

      const cb = document.createElement('input');
      cb.type = 'checkbox';
      cb.value = String(n);
      cb.checked = state.nTerpilihA.has(n);

      cb.addEventListener('change', () => {
        if (cb.checked) {
          state.nTerpilihA.add(n);
        } else {
          state.nTerpilihA.delete(n);
        }
      });

      const span = document.createElement('span');
      span.textContent = String(n);

      label.appendChild(cb);
      label.appendChild(span);
      el.nCheckboxGrid.appendChild(label);
    });
  }

  function sinkronCheckboxDOM() {
    const checkboxes = el.nCheckboxGrid.querySelectorAll('input[type="checkbox"]');
    checkboxes.forEach((cb) => {
      cb.checked = state.nTerpilihA.has(Number(cb.value));
    });
  }

  function setMode(modeBaru) {
    if (state.sedangMengukur) return;
    state.mode = modeBaru;
    tampilkanPesan('', false);

    const isA = modeBaru === 'a';
    el.tabModeA.classList.toggle('active', isA);
    el.tabModeA.setAttribute('aria-selected', String(isA));
    el.tabModeB.classList.toggle('active', !isA);
    el.tabModeB.setAttribute('aria-selected', String(!isA));

    el.panelModeA.classList.toggle('hidden', !isA);
    el.kontrolKiriA.classList.toggle('hidden', !isA);
    el.panelModeB.classList.toggle('hidden', isA);
    el.kontrolKiriB.classList.toggle('hidden', isA);

    if (isA) {
      jalankanModeA();
    }
  }

  function jalankanModeA() {
    tampilkanPesan('', false);

    const daftarN = DAFTAR_N_BAKU.filter((n) => state.nTerpilihA.has(n));
    if (daftarN.length === 0) {
      tampilkanPesan('Pilih minimal satu ukuran masukan n untuk ditampilkan pada tabel dan grafik.');
      return;
    }

    if (state.edisiAktif === 'semua') {
      tampilkanPerbandinganSemuaEdisi(daftarN);
    } else {
      tampilkanSatuEdisi(state.edisiAktif, daftarN);
    }
  }

  function tampilkanSatuEdisi(edisi, daftarN) {
    state.modeTabelSaatIni = 'tunggal';
    el.compareChartToggle.classList.add('hidden');

    const barisEdisi = DATA_FIFA[edisi].filter((r) => daftarN.includes(r.ukuran_masukan_n));
    const hasilTerformat = barisEdisi.map((r) => {
      const waktuIterMs = r.waktu_iteratif_rata2_detik * 1000;
      const rekBerhasil = r.status_rekursif.toLowerCase() === 'berhasil';
      const waktuRekMs = rekBerhasil ? r.waktu_rekursif_rata2_detik * 1000 : null;
      return {
        n: r.ukuran_masukan_n,
        waktuIterMs,
        waktuRekMs,
        statusRekursif: rekBerhasil ? 'berhasil' : 'Stack Overflow',
        jumlahDigit: r.jumlah_digit_faktorial,
        jumlahPertandingan: r.jumlah_pertandingan_round_robin,
        faktorialLengkap: r.ukuran_masukan_n <= 30 ? faktorialIteratif(r.ukuran_masukan_n).toString() : null
      };
    });

    state.barisTabelAktif = hasilTerformat;
    const jumlahKlub = JUMLAH_KLUB_FIFA[edisi];
    el.resultsSubtitle.textContent =
      `Menampilkan data hasil pengukuran FIFA ${edisi} (${jumlahKlub} klub unik) untuk ${hasilTerformat.length} ukuran masukan.`;
    el.sumberAktif.textContent = `Dataset Pengukuran FIFA ${edisi}`;

    renderTabelTunggal(hasilTerformat);
    renderDetailFaktorialKecil(hasilTerformat);
    perbaruiKemiringanLogLog(hasilTerformat);
    renderGrafikTunggal(hasilTerformat, `FIFA ${edisi}`);
  }

  function tampilkanPerbandinganSemuaEdisi(daftarN) {
    state.modeTabelSaatIni = 'banding';
    el.compareChartToggle.classList.remove('hidden');

    if (state.algoritma === 'iteratif' || state.algoritma === 'rekursif') {
      state.algoGrafikBanding = state.algoritma;
      perbaruiTombolToggleBanding();
    }

    const barisGabungan = daftarN.map((n) => {
      const nilaiIter = [];
      const nilaiRek = [];
      let adaSO = false;
      let digit = 0;
      let pertandingan = 0;

      DAFTAR_EDISI.forEach((ed) => {
        const baris = DATA_FIFA[ed].find((r) => r.ukuran_masukan_n === n);
        if (baris) {
          nilaiIter.push(baris.waktu_iteratif_rata2_detik * 1000);
          if (baris.status_rekursif.toLowerCase() === 'berhasil') {
            nilaiRek.push(baris.waktu_rekursif_rata2_detik * 1000);
          } else {
            adaSO = true;
          }
          digit = baris.jumlah_digit_faktorial;
          pertandingan = baris.jumlah_pertandingan_round_robin;
        }
      });

      const rataIter = nilaiIter.reduce((a, b) => a + b, 0) / nilaiIter.length;
      const minIter = Math.min(...nilaiIter);
      const maxIter = Math.max(...nilaiIter);

      const rataRek = nilaiRek.length > 0 ? nilaiRek.reduce((a, b) => a + b, 0) / nilaiRek.length : null;
      const minRek = nilaiRek.length > 0 ? Math.min(...nilaiRek) : null;
      const maxRek = nilaiRek.length > 0 ? Math.max(...nilaiRek) : null;

      return {
        n,
        waktuIterMs: rataIter,
        minIterMs: minIter,
        maxIterMs: maxIter,
        waktuRekMs: rataRek,
        minRekMs: minRek,
        maxRekMs: maxRek,
        adaStackOverflow: adaSO,
        jumlahDigit: digit,
        jumlahPertandingan: pertandingan,
        faktorialLengkap: n <= 30 ? faktorialIteratif(n).toString() : null
      };
    });

    state.barisTabelAktif = barisGabungan;
    el.resultsSubtitle.textContent =
      `Membandingkan seluruh ${DAFTAR_EDISI.length} edisi FIFA (17–23): rata-rata dan rentang (min–maks) waktu eksekusi.`;
    el.sumberAktif.textContent = 'Rata-rata 7 Edisi FIFA (17–23)';

    renderTabelBanding(barisGabungan);
    renderDetailFaktorialKecil(barisGabungan);
    perbaruiKemiringanLogLog(barisGabungan);
    renderGrafikSemuaEdisi(daftarN);
  }

  function renderTabelTunggal(barisList) {
    el.tabelHead.innerHTML = `
      <tr>
        <th>n</th>
        <th>Iteratif (ms)</th>
        <th>Rekursif (ms)</th>
        <th>Selisih (ms)</th>
        <th>Rasio (Rek/Iter)</th>
        <th>Digit n!</th>
        <th>Pertandingan</th>
      </tr>
    `;

    el.tabelBody.innerHTML = '';

    const tampilIter = state.algoritma === 'iteratif' || state.algoritma === 'keduanya';
    const tampilRek = state.algoritma === 'rekursif' || state.algoritma === 'keduanya';

    barisList.forEach((row) => {
      const tr = document.createElement('tr');
      const isSO = row.statusRekursif === 'Stack Overflow';

      const teksIter = tampilIter ? formatMs(row.waktuIterMs) : '-';
      let teksRek = '-';
      if (tampilRek) {
        teksRek = isSO ? '<span class="badge-so">Stack Overflow</span>' : formatMs(row.waktuRekMs);
      }

      let teksSelisih = '-';
      let teksRasio = '-';
      if (tampilIter && tampilRek && !isSO && row.waktuIterMs > 0 && row.waktuRekMs !== null) {
        teksSelisih = formatMs(row.waktuRekMs - row.waktuIterMs);
        teksRasio = (row.waktuRekMs / row.waktuIterMs).toFixed(4) + 'x';
      }

      tr.innerHTML = `
        <td>${row.n}</td>
        <td>${teksIter}</td>
        <td>${teksRek}</td>
        <td>${teksSelisih}</td>
        <td>${teksRasio}</td>
        <td>${formatRibuan(row.jumlahDigit)}</td>
        <td>${formatRibuan(row.jumlahPertandingan)}</td>
      `;
      el.tabelBody.appendChild(tr);
    });
  }

  function renderTabelBanding(barisList) {
    el.tabelHead.innerHTML = `
      <tr>
        <th>n</th>
        <th>Rata2 Iteratif (ms)</th>
        <th>Rentang Iteratif (ms)</th>
        <th>Rata2 Rekursif (ms)</th>
        <th>Rentang Rekursif (ms)</th>
        <th>Selisih Rata2 (ms)</th>
        <th>Rasio</th>
        <th>Digit n!</th>
        <th>Pertandingan</th>
      </tr>
    `;

    el.tabelBody.innerHTML = '';

    const tampilIter = state.algoritma === 'iteratif' || state.algoritma === 'keduanya';
    const tampilRek = state.algoritma === 'rekursif' || state.algoritma === 'keduanya';

    barisList.forEach((row) => {
      const tr = document.createElement('tr');

      const teksRataIter = tampilIter ? formatMs(row.waktuIterMs) : '-';
      const teksRentangIter = tampilIter
        ? `${formatMs(row.minIterMs)} &ndash; ${formatMs(row.maxIterMs)}`
        : '-';

      let teksRataRek = '-';
      let teksRentangRek = '-';
      if (tampilRek) {
        if (row.waktuRekMs === null) {
          teksRataRek = '<span class="badge-so">Stack Overflow</span>';
          teksRentangRek = '-';
        } else {
          teksRataRek = formatMs(row.waktuRekMs);
          teksRentangRek = `${formatMs(row.minRekMs)} &ndash; ${formatMs(row.maxRekMs)}`;
        }
      }

      let teksSelisih = '-';
      let teksRasio = '-';
      if (tampilIter && tampilRek && row.waktuRekMs !== null && row.waktuIterMs > 0) {
        teksSelisih = formatMs(row.waktuRekMs - row.waktuIterMs);
        teksRasio = (row.waktuRekMs / row.waktuIterMs).toFixed(4) + 'x';
      }

      tr.innerHTML = `
        <td>${row.n}</td>
        <td>${teksRataIter}</td>
        <td>${teksRentangIter}</td>
        <td>${teksRataRek}</td>
        <td>${teksRentangRek}</td>
        <td>${teksSelisih}</td>
        <td>${teksRasio}</td>
        <td>${formatRibuan(row.jumlahDigit)}</td>
        <td>${formatRibuan(row.jumlahPertandingan)}</td>
      `;
      el.tabelBody.appendChild(tr);
    });
  }

  function renderDetailFaktorialKecil(barisList) {
    const barisKecil = barisList.filter((r) => r.n <= 30);
    if (barisKecil.length === 0) {
      el.detailFaktorialKecil.classList.add('hidden');
      return;
    }

    el.detailFaktorialKecil.classList.remove('hidden');
    el.smallFactorialSubtitle.textContent =
      `Menampilkan ${barisKecil.length} nilai faktorial lengkap untuk n ≤ 30 beserta jumlah digit dan pertandingan round-robin.`;

    el.smallFactorialList.innerHTML = '';
    barisKecil.forEach((row) => {
      const nilaiLengkap = row.faktorialLengkap || faktorialIteratif(row.n).toString();
      const div = document.createElement('div');
      div.className = 'small-factorial-item';
      div.innerHTML = `
        <p class="small-factorial-n">${row.n}! (${formatRibuan(row.jumlahDigit)} digit)</p>
        <p class="small-factorial-val">${nilaiLengkap}</p>
        <p class="small-factorial-meta">${formatRibuan(row.jumlahPertandingan)} pertandingan round-robin</p>
      `;
      el.smallFactorialList.appendChild(div);
    });
  }

  function hitungKemiringanLogLog(pasanganTitik) {
    const titikBesar = pasanganTitik.filter((p) => p.n >= 50 && p.waktu > 0);
    const titikPakai = titikBesar.length >= 2
      ? titikBesar
      : pasanganTitik.filter((p) => p.n > 1 && p.waktu > 0);

    if (titikPakai.length < 2) return null;

    const xs = titikPakai.map((p) => Math.log(p.n));
    const ys = titikPakai.map((p) => Math.log(p.waktu));
    const m = xs.length;
    const meanX = xs.reduce((a, b) => a + b, 0) / m;
    const meanY = ys.reduce((a, b) => a + b, 0) / m;

    let pembilang = 0;
    let penyebut = 0;
    for (let i = 0; i < m; i++) {
      const dx = xs[i] - meanX;
      pembilang += dx * (ys[i] - meanY);
      penyebut += dx * dx;
    }
    return penyebut === 0 ? null : pembilang / penyebut;
  }

  function perbaruiKemiringanLogLog(barisList) {
    const tampilIter = state.algoritma === 'iteratif' || state.algoritma === 'keduanya';
    const tampilRek = state.algoritma === 'rekursif' || state.algoritma === 'keduanya';

    const slopeIter = tampilIter
      ? hitungKemiringanLogLog(barisList.map((r) => ({ n: r.n, waktu: r.waktuIterMs })))
      : null;
    const slopeRek = tampilRek
      ? hitungKemiringanLogLog(barisList.map((r) => ({ n: r.n, waktu: r.waktuRekMs })))
      : null;

    el.slopeIteratif.textContent = slopeIter !== null ? slopeIter.toFixed(2) : '-';
    el.slopeRekursif.textContent = slopeRek !== null ? slopeRek.toFixed(2) : '-';

    if (slopeIter !== null) {
      el.eduSlopeValue.textContent = slopeIter.toFixed(2).replace('.', ',');
    } else if (slopeRek !== null) {
      el.eduSlopeValue.textContent = slopeRek.toFixed(2).replace('.', ',');
    } else {
      el.eduSlopeValue.textContent = '1,5–1,7';
    }
  }

  function renderGrafikTunggal(barisList, labelSumber) {
    if (typeof Chart === 'undefined') return;

    const labels = barisList.map((r) => r.n);
    const datasets = [];

    if (state.algoritma === 'iteratif' || state.algoritma === 'keduanya') {
      datasets.push({
        label: `Iteratif (${labelSumber})`,
        data: barisList.map((r) => (r.waktuIterMs > 0 ? r.waktuIterMs : null)),
        borderColor: '#4d5f2f',
        backgroundColor: 'rgba(77, 95, 47, 0.18)',
        borderWidth: 3,
        pointRadius: 4,
        pointHoverRadius: 6,
        tension: 0.2
      });
    }

    if (state.algoritma === 'rekursif' || state.algoritma === 'keduanya') {
      datasets.push({
        label: `Rekursif (${labelSumber})`,
        data: barisList.map((r) => (r.waktuRekMs !== null && r.waktuRekMs > 0 ? r.waktuRekMs : null)),
        borderColor: '#d02a74',
        backgroundColor: 'rgba(208, 42, 116, 0.18)',
        borderWidth: 3,
        pointRadius: 4,
        pointHoverRadius: 6,
        tension: 0.2,
        spanGaps: false
      });
    }

    gambarChart(labels, datasets);
  }

  function renderGrafikSemuaEdisi(daftarN) {
    if (typeof Chart === 'undefined') return;

    const algo = state.algoGrafikBanding;
    const datasets = DAFTAR_EDISI.map((ed) => {
      const barisEdisi = daftarN.map((n) => DATA_FIFA[ed].find((r) => r.ukuran_masukan_n === n));
      const dataTitik = barisEdisi.map((r) => {
        if (!r) return null;
        if (algo === 'iteratif') {
          return r.waktu_iteratif_rata2_detik * 1000;
        }
        return r.status_rekursif.toLowerCase() === 'berhasil'
          ? r.waktu_rekursif_rata2_detik * 1000
          : null;
      });

      const warna = WARNA_EDISI[ed] || '#4d5f2f';
      return {
        label: `FIFA ${ed} (${algo === 'iteratif' ? 'Iteratif' : 'Rekursif'})`,
        data: dataTitik,
        borderColor: warna,
        backgroundColor: warna,
        borderWidth: 2.5,
        pointRadius: 3,
        pointHoverRadius: 5,
        tension: 0.2
      };
    });

    gambarChart(daftarN, datasets);
  }

  function gambarChart(labels, datasets) {
    if (state.chartInstance) {
      state.chartInstance.destroy();
    }

    const ctx = el.canvasGrafik.getContext('2d');
    state.chartInstance = new Chart(ctx, {
      type: 'line',
      data: {
        labels,
        datasets
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        interaction: {
          mode: 'index',
          intersect: false
        },
        plugins: {
          legend: {
            position: 'top',
            labels: {
              font: {
                family: 'DM Sans, sans-serif',
                size: 12
              },
              color: '#3b2a33'
            }
          },
          tooltip: {
            callbacks: {
              title: (items) => (items.length ? `n = ${items[0].label} tim` : ''),
              label: (ctxItem) => {
                const val = ctxItem.parsed.y;
                if (val === null || val === undefined) {
                  return `${ctxItem.dataset.label}: Stack Overflow / tidak tersedia`;
                }
                return `${ctxItem.dataset.label}: ${val.toFixed(4)} ms`;
              }
            }
          }
        },
        scales: {
          x: {
            title: {
              display: true,
              text: 'Ukuran Masukan (n tim)',
              color: '#3b2a33',
              font: {
                family: 'DM Sans, sans-serif',
                weight: 'bold',
                size: 12
              }
            },
            ticks: {
              color: '#3b2a33'
            }
          },
          y: {
            type: state.skalaY,
            title: {
              display: true,
              text: `Waktu Eksekusi Rata-rata (ms) [${state.skalaY === 'logarithmic' ? 'Skala Log' : 'Skala Linear'}]`,
              color: '#3b2a33',
              font: {
                family: 'DM Sans, sans-serif',
                weight: 'bold',
                size: 12
              }
            },
            ticks: {
              color: '#3b2a33'
            }
          }
        }
      }
    });
  }

  function validasiDaftarN(teks) {
    const potongan = teks
      .split(',')
      .map((s) => s.trim())
      .filter((s) => s.length > 0);

    if (potongan.length === 0) {
      return { valid: false, pesan: 'Daftar ukuran n masih kosong. Masukkan minimal satu bilangan bulat positif (1–5000).' };
    }

    const hasilSet = new Set();
    for (const item of potongan) {
      if (!/^\d+$/.test(item)) {
        return { valid: false, pesan: `Masukan "${item}" tidak valid. Gunakan hanya bilangan bulat positif yang dipisah koma.` };
      }
      const angka = Number(item);
      if (angka < 1 || angka > 5000) {
        return { valid: false, pesan: `Nilai n = ${angka} di luar rentang yang diizinkan (1 sampai 5000).` };
      }
      hasilSet.add(angka);
    }

    const terurut = Array.from(hasilSet).sort((a, b) => a - b);
    return { valid: true, daftarN: terurut };
  }

  async function jalankanModeB() {
    if (state.sedangMengukur) return;
    tampilkanPesan('', false);

    const hasilValidasi = validasiDaftarN(el.inputDaftarN.value);
    if (!hasilValidasi.valid) {
      tampilkanPesan(hasilValidasi.pesan);
      return;
    }

    let repetisiManual = null;
    const teksRep = el.inputRepetisi.value.trim();
    if (teksRep !== '') {
      const repAngka = Number(teksRep);
      if (!Number.isInteger(repAngka) || repAngka < 1 || repAngka > 10000) {
        tampilkanPesan('Jumlah repetisi harus berupa bilangan bulat antara 1 hingga 10000.');
        return;
      }
      repetisiManual = repAngka;
    }

    el.inputDaftarN.value = hasilValidasi.daftarN.join(', ');

    state.sedangMengukur = true;
    state.batalkanPengukuran = false;
    el.btnJalankanB.disabled = true;
    el.btnBatalB.classList.remove('hidden');
    el.progressWrapper.classList.remove('hidden');
    el.progressFill.style.width = '0%';

    const hasil = await jalankanBenchmark({
      daftarN: hasilValidasi.daftarN,
      algoritma: state.algoritma,
      repetisiManual,
      padaProgres: ({ selesai, total, nSaatIni }) => {
        const persen = total > 0 ? Math.round((selesai / total) * 100) : 0;
        el.progressFill.style.width = `${persen}%`;
        el.progressText.textContent = nSaatIni !== null
          ? `Mengukur n = ${nSaatIni} (${selesai + 1} dari ${total})...`
          : `Pengukuran selesai (${total} ukuran).`;
      },
      apakahDibatalkan: () => state.batalkanPengukuran
    });

    state.sedangMengukur = false;
    el.btnJalankanB.disabled = false;
    el.btnBatalB.classList.add('hidden');

    if (hasil.length === 0) {
      tampilkanPesan('Pengukuran dibatalkan sebelum ada ukuran yang selesai.');
      return;
    }

    state.modeTabelSaatIni = 'tunggal';
    state.barisTabelAktif = hasil;
    el.compareChartToggle.classList.add('hidden');

    el.resultsSubtitle.textContent =
      `Hasil pengukuran langsung di browser Anda untuk ${hasil.length} ukuran masukan (bergantung perangkat & browser).`;
    el.sumberAktif.textContent = 'Pengukuran Langsung Browser (performance.now)';

    renderTabelTunggal(hasil);
    renderDetailFaktorialKecil(hasil);
    perbaruiKemiringanLogLog(hasil);
    renderGrafikTunggal(hasil, 'Browser');
  }

  function unduhCsv() {
    if (!state.barisTabelAktif || state.barisTabelAktif.length === 0) {
      tampilkanPesan('Belum ada data pada tabel untuk diunduh.');
      return;
    }

    const barisCsv = [];
    if (state.modeTabelSaatIni === 'banding') {
      barisCsv.push('n,rata2_iteratif_ms,min_iteratif_ms,max_iteratif_ms,rata2_rekursif_ms,min_rekursif_ms,max_rekursif_ms,digit_faktorial,pertandingan_round_robin');
      state.barisTabelAktif.forEach((r) => {
        barisCsv.push([
          r.n,
          formatMs(r.waktuIterMs),
          formatMs(r.minIterMs),
          formatMs(r.maxIterMs),
          r.waktuRekMs !== null ? formatMs(r.waktuRekMs) : 'Stack Overflow',
          r.minRekMs !== null ? formatMs(r.minRekMs) : '-',
          r.maxRekMs !== null ? formatMs(r.maxRekMs) : '-',
          r.jumlahDigit,
          r.jumlahPertandingan
        ].join(','));
      });
    } else {
      barisCsv.push('n,iteratif_ms,rekursif_ms,selisih_ms,rasio_rek_iter,digit_faktorial,pertandingan_round_robin');
      state.barisTabelAktif.forEach((r) => {
        const isSO = r.statusRekursif === 'Stack Overflow';
        const selisih = !isSO && r.waktuIterMs !== null && r.waktuRekMs !== null
          ? formatMs(r.waktuRekMs - r.waktuIterMs)
          : '-';
        const rasio = !isSO && r.waktuIterMs > 0 && r.waktuRekMs !== null
          ? (r.waktuRekMs / r.waktuIterMs).toFixed(4)
          : '-';

        barisCsv.push([
          r.n,
          r.waktuIterMs !== null ? formatMs(r.waktuIterMs) : '-',
          isSO ? 'Stack Overflow' : (r.waktuRekMs !== null ? formatMs(r.waktuRekMs) : '-'),
          selisih,
          rasio,
          r.jumlahDigit,
          r.jumlahPertandingan
        ].join(','));
      });
    }

    const blob = new Blob([barisCsv.join('\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const tautan = document.createElement('a');
    tautan.href = url;
    tautan.download = 'hasil-faktorial-round-robin.csv';
    document.body.appendChild(tautan);
    tautan.click();
    document.body.removeChild(tautan);
    URL.revokeObjectURL(url);
  }

  function unduhPng() {
    if (!state.chartInstance) return;
    const canvasAsli = el.canvasGrafik;
    const canvasEkspor = document.createElement('canvas');
    canvasEkspor.width = canvasAsli.width;
    canvasEkspor.height = canvasAsli.height;

    const ctx = canvasEkspor.getContext('2d');
    ctx.fillStyle = '#fffaf5';
    ctx.fillRect(0, 0, canvasEkspor.width, canvasEkspor.height);
    ctx.drawImage(canvasAsli, 0, 0);

    const tautan = document.createElement('a');
    tautan.href = canvasEkspor.toDataURL('image/png');
    tautan.download = 'grafik-faktorial-round-robin.png';
    document.body.appendChild(tautan);
    tautan.click();
    document.body.removeChild(tautan);
  }

  function perbaruiTombolToggleBanding() {
    const tombolList = el.compareChartToggle.querySelectorAll('[data-compare-algo]');
    tombolList.forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.compareAlgo === state.algoGrafikBanding);
    });
  }

  function pasangEventListeners() {
    el.tabModeA.addEventListener('click', () => setMode('a'));
    el.tabModeB.addEventListener('click', () => setMode('b'));

    document.querySelectorAll('input[name="algoritma"]').forEach((radio) => {
      radio.addEventListener('change', () => {
        state.algoritma = radio.value;
        if (state.mode === 'a') {
          jalankanModeA();
        } else if (state.barisTabelAktif.length > 0 && state.modeTabelSaatIni === 'tunggal') {
          renderTabelTunggal(state.barisTabelAktif);
          perbaruiKemiringanLogLog(state.barisTabelAktif);
          renderGrafikTunggal(state.barisTabelAktif, 'Browser');
        }
      });
    });

    el.btnASemua.addEventListener('click', () => {
      state.nTerpilihA = new Set(DAFTAR_N_BAKU);
      sinkronCheckboxDOM();
      jalankanModeA();
    });

    el.btnALiga.addEventListener('click', () => {
      state.nTerpilihA = new Set(DAFTAR_N_BAKU.filter((n) => n <= 30));
      sinkronCheckboxDOM();
      jalankanModeA();
    });

    el.btnADataset.addEventListener('click', () => {
      state.nTerpilihA = new Set(DAFTAR_N_BAKU.filter((n) => n >= 50));
      sinkronCheckboxDOM();
      jalankanModeA();
    });

    el.btnAKlub.addEventListener('click', () => {
      if (state.edisiAktif === 'semua') {
        const daftarKlub = Array.from(new Set(Object.values(JUMLAH_KLUB_FIFA))).sort((a, b) => a - b);
        setMode('b');
        el.inputDaftarN.value = daftarKlub.join(', ');
      } else {
        const jumlahKlub = JUMLAH_KLUB_FIFA[state.edisiAktif];
        setMode('b');
        el.inputDaftarN.value = String(jumlahKlub);
      }
      jalankanModeB();
    });

    el.btnTampilkanA.addEventListener('click', jalankanModeA);

    el.btnBDefault.addEventListener('click', () => {
      el.inputDaftarN.value = DEFAULT_BENCHMARK_N.join(', ');
      tampilkanPesan('', false);
    });

    el.btnBLiga20.addEventListener('click', () => {
      el.inputDaftarN.value = '20';
      tampilkanPesan('', false);
    });

    el.btnBUcl32.addEventListener('click', () => {
      el.inputDaftarN.value = '32';
      tampilkanPesan('', false);
    });

    el.btnBFifa23.addEventListener('click', () => {
      el.inputDaftarN.value = String(JUMLAH_KLUB_FIFA[23]);
      tampilkanPesan('', false);
    });

    el.btnJalankanB.addEventListener('click', jalankanModeB);
    el.btnBatalB.addEventListener('click', () => {
      state.batalkanPengukuran = true;
    });

    el.btnSkalaLinear.addEventListener('click', () => {
      state.skalaY = 'linear';
      el.btnSkalaLinear.classList.add('active');
      el.btnSkalaLog.classList.remove('active');
      if (state.modeTabelSaatIni === 'banding') {
        const daftarN = state.barisTabelAktif.map((r) => r.n);
        renderGrafikSemuaEdisi(daftarN);
      } else {
        renderGrafikTunggal(
          state.barisTabelAktif,
          state.mode === 'a' ? `FIFA ${state.edisiAktif}` : 'Browser'
        );
      }
    });

    el.btnSkalaLog.addEventListener('click', () => {
      state.skalaY = 'logarithmic';
      el.btnSkalaLog.classList.add('active');
      el.btnSkalaLinear.classList.remove('active');
      if (state.modeTabelSaatIni === 'banding') {
        const daftarN = state.barisTabelAktif.map((r) => r.n);
        renderGrafikSemuaEdisi(daftarN);
      } else {
        renderGrafikTunggal(
          state.barisTabelAktif,
          state.mode === 'a' ? `FIFA ${state.edisiAktif}` : 'Browser'
        );
      }
    });

    el.compareChartToggle.querySelectorAll('[data-compare-algo]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.algoGrafikBanding = btn.dataset.compareAlgo;
        perbaruiTombolToggleBanding();
        const daftarN = state.barisTabelAktif.map((r) => r.n);
        renderGrafikSemuaEdisi(daftarN);
      });
    });

    el.btnUnduhCsv.addEventListener('click', unduhCsv);
    el.btnUnduhPng.addEventListener('click', unduhPng);
  }

  function init() {
    inisialisasiStatistik();
    renderEdisiPills();
    perbaruiInfoKlubEdisi();
    renderCheckboxN();
    pasangEventListeners();
    jalankanModeA();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();