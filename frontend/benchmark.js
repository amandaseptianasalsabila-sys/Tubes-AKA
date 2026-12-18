function dapatkanRepetisiAdaptif(n) {
  if (n <= 100) return 1000;
  if (n <= 1000) return 100;
  if (n <= 3000) return 20;
  return 5;
}

function ukurIteratif(n, jumlahRepetisi) {
  let nilaiAkhir = 1n;
  let sink = 0;

  for (let w = 0; w < 3; w++) {
    const hasil = faktorialIteratif(n);
    sink ^= hasil.toString().length;
  }

  const mulai = performance.now();
  for (let r = 0; r < jumlahRepetisi; r++) {
    nilaiAkhir = faktorialIteratif(n);
    sink ^= nilaiAkhir.toString().length;
  }
  const selesai = performance.now();

  const panjangString = nilaiAkhir.toString().length + (sink < 0 ? 1 : 0);

  return {
    waktuMs: (selesai - mulai) / jumlahRepetisi,
    nilaiAkhir,
    jumlahDigit: panjangString
  };
}

function ukurRekursif(n, jumlahRepetisi) {
  let nilaiAkhir = 1n;
  let sink = 0;

  try {
    for (let w = 0; w < 3; w++) {
      const hasil = faktorialRekursif(n);
      sink ^= hasil.toString().length;
    }

    const mulai = performance.now();
    for (let r = 0; r < jumlahRepetisi; r++) {
      nilaiAkhir = faktorialRekursif(n);
      sink ^= nilaiAkhir.toString().length;
    }
    const selesai = performance.now();

    const panjangString = nilaiAkhir.toString().length + (sink < 0 ? 1 : 0);

    return {
      waktuMs: (selesai - mulai) / jumlahRepetisi,
      status: 'berhasil',
      nilaiAkhir,
      jumlahDigit: panjangString
    };
  } catch (err) {
    if (err instanceof RangeError) {
      return {
        waktuMs: null,
        status: 'Stack Overflow',
        nilaiAkhir: null,
        jumlahDigit: null
      };
    }
    throw err;
  }
}

async function jalankanBenchmark({ daftarN, algoritma, repetisiManual, padaProgres, apakahDibatalkan }) {
  const hasilSemua = [];
  const total = daftarN.length;

  for (let idx = 0; idx < total; idx++) {
    if (apakahDibatalkan && apakahDibatalkan()) {
      break;
    }

    const n = daftarN[idx];
    const repetisi = repetisiManual && repetisiManual > 0
      ? repetisiManual
      : dapatkanRepetisiAdaptif(n);

    if (padaProgres) {
      padaProgres({ selesai: idx, total, nSaatIni: n });
    }

    await new Promise((resolve) => setTimeout(resolve, 0));

    let hasilIter = null;
    let hasilRek = null;

    if (algoritma === 'iteratif') {
      hasilIter = ukurIteratif(n, repetisi);
    } else if (algoritma === 'rekursif') {
      hasilRek = ukurRekursif(n, repetisi);
    } else {
      if (idx % 2 === 0) {
        hasilIter = ukurIteratif(n, repetisi);
        hasilRek = ukurRekursif(n, repetisi);
      } else {
        hasilRek = ukurRekursif(n, repetisi);
        hasilIter = ukurIteratif(n, repetisi);
      }
    }

    const waktuIterMs = hasilIter ? hasilIter.waktuMs : null;
    const waktuRekMs = hasilRek && hasilRek.status === 'berhasil' ? hasilRek.waktuMs : null;
    const statusRekursif = hasilRek ? hasilRek.status : 'tidak_dijalankan';

    const nilaiBigInt = (hasilIter && hasilIter.nilaiAkhir) || (hasilRek && hasilRek.nilaiAkhir) || null;
    let jumlahDigit = (hasilIter && hasilIter.jumlahDigit) || (hasilRek && hasilRek.jumlahDigit) || null;

    if (jumlahDigit === null) {
      const cadangan = faktorialIteratif(n);
      jumlahDigit = cadangan.toString().length;
    }

    const faktorialLengkap = n <= 30 && nilaiBigInt !== null
      ? nilaiBigInt.toString()
      : (n <= 30 ? faktorialIteratif(n).toString() : null);

    hasilSemua.push({
      n,
      repetisi,
      waktuIterMs,
      waktuRekMs,
      statusRekursif,
      jumlahDigit,
      jumlahPertandingan: hitungPertandinganRoundRobin(n),
      faktorialLengkap
    });
  }

  if (padaProgres) {
    padaProgres({ selesai: total, total, nSaatIni: null });
  }

  return hasilSemua;
}