// ==========================================
// AÇIKLAMA: NODE.JS BACKEND SUNUCU KATMANI
// ==========================================
const express = require('express');
const cors = require('cors');
const axios = require('axios');

const app = express();
const PORT = 5000;

// Ön yüz ile arka yüz arasındaki CORS engellerini kaldırmak için [Ödev Md. 1]
app.use(cors());
app.use(express.json());

// Bellekte tutulan dinamik veri havuzumuz (CRUD işlemleri burayı etkileyecek) [Ödev Md. 3]
let makroVeriler = [
    { id: 1, tarih: "2026-05", gsyh: "1.1 Trilyon $", enflasyon: 45.2, kur: 32.45, issizlik: 9.4, faiz: 45.0 },
    { id: 2, tarih: "2026-04", gsyh: "1.08 Trilyon $", enflasyon: 43.1, kur: 32.10, issizlik: 9.6, faiz: 45.0 },
    { id: 3, tarih: "2026-03", gsyh: "1.05 Trilyon $", enflasyon: 39.8, kur: 31.85, issizlik: 9.8, faiz: 42.5 },
    { id: 4, tarih: "2026-02", gsyh: "1.02 Trilyon $", enflasyon: 38.2, kur: 31.20, issizlik: 10.1, faiz: 40.0 }
];

// 1. DİNAMİK API ENDPOINT: İnternetten Canlı Veri Çekme [Ödev Md. 1 & Md. 6]
app.get('/api/ekonomi', async (req, res) => {
    try {
        // Ücretsiz ve açık döviz API'sinden anlık USD/TRY kurunu çekiyoruz
        const kurResponse = await axios.get('https://open.er-api.com/v6/latest/USD');
        const canliUsdTry = kurResponse.data.rates.TRY || 32.45;

        // Canlı çekilen kuru bellekteki en güncel veriye senkronize ediyoruz
        if (makroVeriler.length > 0) {
            makroVeriler[0].kur = parseFloat(canliUsdTry.toFixed(2));
        }

        res.json(makroVeriler);
    } catch (error) {
        console.error("Dinamik API çekme hatası, yerel veriler sunuluyor:", error.message);
        res.json(makroVeriler); // İnternet kesilirse sistemi çökertme, mevcut veriyi ver
    }
});

// 2. CRUD: YENİ VERİ DÖNEMİ EKLEME (Create) [Ödev Md. 3]
app.post('/api/ekonomi', (req, res) => {
    const yeniVeri = {
        id: Date.now(),
        tarih: req.body.tarih,
        gsyh: req.body.gsyh,
        enflasyon: parseFloat(req.body.enflasyon),
        kur: parseFloat(req.body.kur),
        issizlik: parseFloat(req.body.issizlik),
        faiz: parseFloat(req.body.faiz)
    };
    makroVeriler = [yeniVeri, ...makroVeriler];
    res.status(201).json({ message: "Veri başarıyla eklendi", veri: yeniVeri });
});

// 3. CRUD: VERİ GÜNCELLEME (Update) [Ödev Md. 3 & Md. 4]
app.put('/api/ekonomi/:id', (req, res) => {
    const id = parseInt(req.params.id);
    makroVeriler = makroVeriler.map(item => {
        if (item.id === id) {
            return {
                ...item,
                tarih: req.body.tarih,
                gsyh: req.body.gsyh,
                enflasyon: parseFloat(req.body.enflasyon),
                kur: parseFloat(req.body.kur),
                issizlik: parseFloat(req.body.issizlik),
                faiz: parseFloat(req.body.faiz)
            };
        }
        return item;
    });
    res.json({ message: "Veri başarıyla güncellendi" });
});

// 4. CRUD: VERİ SİLME (Delete) [Ödev Md. 3]
app.delete('/api/ekonomi/:id', (req, res) => {
    const id = parseInt(req.params.id);
    makroVeriler = makroVeriler.filter(item => item.id !== id);
    res.json({ message: "Veri başarıyla silindi" });
});

// Sunucuyu başlatıyoruz
app.listen(PORT, () => {
    console.log(`====================================================`);
    console.log(`🚀 Node.js Ekonomi Sunucusu Hazır: http://localhost:${PORT}`);
    console.log(`====================================================`);
});