const orderHistory = {
  buatKodeTransaksi() {
    const nomorUrut = String(dashboard.riwayat.length + 1).padStart(3, "0");
    return `TRX-${nomorUrut}`;
  },

  hitungRingkasanOrder(items, persenDiskon = 0, bayar = 0) {
    const jumlahItem = items.reduce((total, item) => total + item.jumlah, 0);
    const subtotal = items.reduce((total, item) => total + item.harga * item.jumlah, 0);
    const diskon = Math.floor((subtotal * persenDiskon) / 100);
    const total = Math.max(0, subtotal - diskon);
    const kembalian = Math.max(0, bayar - total);

    return {
      jumlahItem,
      subtotal,
      diskon,
      total,
      bayar,
      kembalian
    };
  },

  createOrderHistory({ items = [], metode = "CASH", persenDiskon = 0, bayar = 0 }) {
    if (!Array.isArray(items) || items.length === 0) {
      console.log("Order gagal dibuat: item transaksi kosong.");
      return null;
    }

    const ringkasan = this.hitungRingkasanOrder(items, persenDiskon, bayar);

    if (ringkasan.bayar < ringkasan.total) {
      console.log("Order gagal dibuat: nominal bayar kurang dari total.");
      return null;
    }

    const transaksiBaru = {
      kode: this.buatKodeTransaksi(),
      tanggal: new Date().toLocaleString("id-ID"),
      metode,
      items,
      ...ringkasan
    };

    dashboard.riwayat.push(transaksiBaru);
    dashboard.totalTransaksi = dashboard.riwayat.length;
    dashboard.totalPendapatan += transaksiBaru.total;

    console.log(`Order ${transaksiBaru.kode} berhasil disimpan ke histori.`);
    return transaksiBaru;
  },

  async formCreateOrder() {
    const items = [];
    let tambahLagi = true;

    console.log("");
    app.garis();
    console.log("            BUAT ORDER BARU");
    app.garis();

    while (tambahLagi) {
      const nama = await app.tanya("Nama item: ");
      const harga = await app.inputAngka("Harga item: ", 0);
      const jumlah = await app.inputAngka("Jumlah item: ", 1);

      items.push({
        nama: nama.trim() || "Item Tanpa Nama",
        harga,
        jumlah
      });

      const jawab = await app.tanya("Tambah item lagi? (y/n): ");
      tambahLagi = jawab.trim().toLowerCase() === "y";
    }

    const metodeInput = await app.tanya("Metode bayar (CASH/QRIS/TRANSFER): ");
    const metode = metodeInput.trim().toUpperCase() || "CASH";
    const persenDiskon = await app.inputAngka("Diskon (%): ", 0);
    const ringkasanSementara = this.hitungRingkasanOrder(items, persenDiskon, 0);

    console.log("Total bayar: " + app.rupiah(ringkasanSementara.total));
    const bayar = await app.inputAngka("Nominal bayar: ", ringkasanSementara.total);

    return this.createOrderHistory({
      items,
      metode,
      persenDiskon,
      bayar
    });
  },

  tampilHistori() {
    console.log("");
    app.garis();
    console.log("            HISTORI TRANSAKSI");
    app.garis();

    if (dashboard.riwayat.length === 0) {
      console.log("Belum ada transaksi.");
    } else {
      dashboard.riwayat.forEach((trx, index) => {
        console.log(
          (index + 1) + ". " + trx.kode + " | " + trx.metode + " | " +
          trx.jumlahItem + " item | " + app.rupiah(trx.total)
        );
      });
      app.garis();
      console.log("Jumlah transaksi : " + dashboard.totalTransaksi);
      console.log("Total pendapatan : " + app.rupiah(dashboard.totalPendapatan));
    }
  },

  detailTransaksi(trx) {
    console.log("");
    app.garis();
    console.log("            DETAIL " + trx.kode);
    app.garis();

    trx.items.forEach((item, index) => {
      let subtotal = item.harga * item.jumlah;
      console.log(
        (index + 1) + ". " + item.nama + " | " + item.jumlah + " x " +
        app.rupiah(item.harga) + " = " + app.rupiah(subtotal)
      );
    });

    app.garis();
    console.log("Metode    : " + trx.metode);
    console.log("Subtotal  : " + app.rupiah(trx.subtotal));
    console.log("Diskon    : " + app.rupiah(trx.diskon));
    console.log("Total     : " + app.rupiah(trx.total));
    console.log("Bayar     : " + app.rupiah(trx.bayar));
    console.log("Kembalian : " + app.rupiah(trx.kembalian));
  },

  async menuHistori() {
    let nomor;

    do {
      app.tampilHistori();

      if (dashboard.riwayat.length === 0) {
        nomor = 0;
      } else {
        console.log("");
        nomor = await app.inputAngka("Nomor transaksi untuk lihat detail (0 = kembali): ", 0);

        if (nomor > dashboard.riwayat.length) {
          console.log("Nomor transaksi tidak valid!");
        } else if (nomor !== 0) {
          app.detailTransaksi(dashboard.riwayat[nomor - 1]);
          await app.tanya("Tekan Enter untuk kembali...");
        }
      }
    } while (nomor !== 0);
  }
};