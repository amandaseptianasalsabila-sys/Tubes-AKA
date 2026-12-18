function faktorialIteratif(n) {
  let hasil = 1n;
  for (let i = 2; i <= n; i++) {
    hasil *= BigInt(i);
  }
  return hasil;
}

function faktorialRekursif(n) {
  return n <= 1 ? 1n : BigInt(n) * faktorialRekursif(n - 1);
}

function faktorialRekursifAman(n) {
  try {
    const nilai = faktorialRekursif(n);
    return { berhasil: true, nilai, galat: null };
  } catch (err) {
    if (err instanceof RangeError) {
      return { berhasil: false, nilai: null, galat: 'Stack Overflow' };
    }
    throw err;
  }
}

function hitungPertandinganRoundRobin(n) {
  return (n * (n - 1)) / 2;
}