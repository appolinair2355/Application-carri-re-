const express = require('express');
const path = require('path');
const fs = require('fs');
const cors = require('cors');

const app = express();
const PORT = process.env.PORT || 10000;

app.use(cors());
app.use(express.json());
app.use(express.static(__dirname));

const DB_FILE = 'database.json';

// Initialiser la base de données si elle n'existe pas
function initDB() {
    if (!fs.existsSync(DB_FILE)) {
        const initialData = {
            users: [],
            concasseurs: [],
            paiements: [],
            admins: [{ username: 'admin', password: 'admin123', role: 'admin' }]
        };
        fs.writeFileSync(DB_FILE, JSON.stringify(initialData, null, 2));
    }
}

function readDB() {
    return JSON.parse(fs.readFileSync(DB_FILE, 'utf8'));
}

function writeDB(data) {
    fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2));
}

initDB();

// Routes API

// Inscription
app.post('/api/register', (req, res) => {
    const { nom, prenom, type, proprietaireId, telephone, photo } = req.body;
    const db = readDB();

    const newUser = {
        id: Date.now().toString(),
        nom,
        prenom,
        type,
        proprietaireId: type === 'massier' ? proprietaireId : null,
        telephone,
        photo,
        statut: type === 'massier' ? 'en_attente_proprietaire' : 'en_attente_admin',
        dateInscription: new Date().toISOString()
    };

    db.users.push(newUser);
    writeDB(db);

    res.json({ success: true, user: newUser });
});

// Connexion
app.post('/api/login', (req, res) => {
    const { telephone, type } = req.body;
    const db = readDB();

    if (type === 'admin') {
        const admin = db.admins.find(a => a.username === telephone);
        if (admin) {
            return res.json({ success: true, user: { ...admin, role: 'admin' } });
        }
        return res.json({ success: false, message: 'Admin non trouvé' });
    }

    const user = db.users.find(u => u.telephone === telephone && u.type === type);
    if (user && user.statut === 'valide') {
        return res.json({ success: true, user });
    }

    res.json({ success: false, message: 'Utilisateur non trouvé ou non validé' });
});

// Obtenir tous les propriétaires
app.get('/api/proprietaires', (req, res) => {
    const db = readDB();
    const proprietaires = db.users.filter(u => u.type === 'proprietaire' && u.statut === 'valide');
    res.json(proprietaires);
});

// Obtenir les demandes pour un propriétaire
app.get('/api/demandes/:proprietaireId', (req, res) => {
    const db = readDB();
    const demandes = db.users.filter(u => u.type === 'massier' && u.proprietaireId === req.params.proprietaireId && u.statut === 'en_attente_proprietaire');
    res.json(demandes);
});

// Valider par propriétaire
app.post('/api/valider-proprietaire/:userId', (req, res) => {
    const db = readDB();
    const user = db.users.find(u => u.id === req.params.userId);
    if (user) {
        user.statut = 'en_attente_admin';
        writeDB(db);
        res.json({ success: true });
    } else {
        res.json({ success: false });
    }
});

// Refuser par propriétaire
app.post('/api/refuser-proprietaire/:userId', (req, res) => {
    const db = readDB();
    const index = db.users.findIndex(u => u.id === req.params.userId);
    if (index > -1) {
        db.users.splice(index, 1);
        writeDB(db);
        res.json({ success: true });
    } else {
        res.json({ success: false });
    }
});

// Obtenir toutes les inscriptions en attente (admin)
app.get('/api/inscriptions', (req, res) => {
    const db = readDB();
    const inscriptions = db.users.filter(u => u.statut !== 'valide');
    res.json(inscriptions);
});

// Valider par admin
app.post('/api/valider-admin/:userId', (req, res) => {
    const db = readDB();
    const user = db.users.find(u => u.id === req.params.userId);
    if (user) {
        user.statut = 'valide';
        writeDB(db);
        res.json({ success: true });
    } else {
        res.json({ success: false });
    }
});

// Ajouter concasseur
app.post('/api/concasseur', (req, res) => {
    const { massierId, nom, cinq15, cinq10 } = req.body;
    const db = readDB();

    const concasseur = {
        id: Date.now().toString(),
        massierId,
        nom,
        cinq15: parseInt(cinq15) || 0,
        cinq10: parseInt(cinq10) || 0,
        date: new Date().toLocaleDateString('fr-FR'),
        heure: new Date().toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })
    };

    db.concasseurs.push(concasseur);
    writeDB(db);

    res.json({ success: true, concasseur });
});

// Obtenir concasseurs d'un massier
app.get('/api/concasseurs/:massierId', (req, res) => {
    const db = readDB();
    const concasseurs = db.concasseurs.filter(c => c.massierId === req.params.massierId);
    res.json(concasseurs);
});

// Obtenir tous les massiers d'un propriétaire
app.get('/api/massiers/:proprietaireId', (req, res) => {
    const db = readDB();
    const massiers = db.users.filter(u => u.type === 'massier' && u.proprietaireId === req.params.proprietaireId && u.statut === 'valide');
    res.json(massiers);
});

// Obtenir stock total d'un propriétaire
app.get('/api/stock/:proprietaireId', (req, res) => {
    const db = readDB();
    const massiers = db.users.filter(u => u.type === 'massier' && u.proprietaireId === req.params.proprietaireId && u.statut === 'valide');
    const massierIds = massiers.map(m => m.id);

    const concasseurs = db.concasseurs.filter(c => massierIds.includes(c.massierId));
    const paiements = db.paiements.filter(p => p.proprietaireId === req.params.proprietaireId);

    const total5_15 = concasseurs.reduce((sum, c) => sum + c.cinq15, 0);
    const total5_10 = concasseurs.reduce((sum, c) => sum + c.cinq10, 0);

    const paye5_15 = paiements.reduce((sum, p) => sum + p.cinq15, 0);
    const paye5_10 = paiements.reduce((sum, p) => sum + p.cinq10, 0);

    res.json({
        total5_15,
        total5_10,
        paye5_15,
        paye5_10,
        restant5_15: total5_15 - paye5_15,
        restant5_10: total5_10 - paye5_10
    });
});

// Ajouter paiement
app.post('/api/paiement', (req, res) => {
    const { proprietaireId, cinq15, cinq10 } = req.body;
    const db = readDB();

    const paiement = {
        id: Date.now().toString(),
        proprietaireId,
        cinq15: parseInt(cinq15) || 0,
        cinq10: parseInt(cinq10) || 0,
        date: new Date().toLocaleDateString('fr-FR'),
        heure: new Date().toLocaleTimeString('fr-FR')
    };

    db.paiements.push(paiement);
    writeDB(db);

    res.json({ success: true, paiement });
});

// Servir les pages HTML
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'index.html'));
});

app.get('/dashboard', (req, res) => {
    res.sendFile(path.join(__dirname, 'dashboard.html'));
});

app.listen(PORT, () => {
    console.log(`Serveur démarré sur le port ${PORT}`);
});
