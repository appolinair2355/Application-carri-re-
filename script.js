// Configuration
const API_URL = window.location.origin;

// Stockage local
let currentUser = null;

// ===== EFFETS VISUELS =====

// Créer des particules supplémentaires dynamiquement
function createFloatingParticles() {
    const container = document.querySelector('.particles');
    if (!container) return;

    for (let i = 0; i < 5; i++) {
        const particle = document.createElement('div');
        particle.className = 'particle';
        particle.style.left = Math.random() * 100 + '%';
        particle.style.animationDelay = Math.random() * 10 + 's';
        particle.style.animationDuration = (15 + Math.random() * 10) + 's';
        particle.style.width = (5 + Math.random() * 10) + 'px';
        particle.style.height = particle.style.width;
        container.appendChild(particle);
    }
}

// Effet ripple sur les boutons
document.addEventListener('click', function(e) {
    if (e.target.classList.contains('ripple') || e.target.closest('.ripple')) {
        const btn = e.target.classList.contains('ripple') ? e.target : e.target.closest('.ripple');

        const ripple = document.createElement('span');
        const rect = btn.getBoundingClientRect();
        const size = Math.max(rect.width, rect.height);
        const x = e.clientX - rect.left - size / 2;
        const y = e.clientY - rect.top - size / 2;

        ripple.style.cssText = `
            position: absolute;
            width: ${size}px;
            height: ${size}px;
            left: ${x}px;
            top: ${y}px;
            background: rgba(255,255,255,0.4);
            border-radius: 50%;
            transform: scale(0);
            animation: ripple-effect 0.6s ease-out;
            pointer-events: none;
        `;

        btn.style.position = 'relative';
        btn.style.overflow = 'hidden';
        btn.appendChild(ripple);

        setTimeout(() => ripple.remove(), 600);
    }
});

// Ajouter le style pour l'effet ripple
const style = document.createElement('style');
style.textContent = `
    @keyframes ripple-effect {
        to {
            transform: scale(4);
            opacity: 0;
        }
    }
`;
document.head.appendChild(style);

// ===== INDEX PAGE FUNCTIONS =====

// Gestion des tabs avec animation
function showTab(tabName) {
    const contents = document.querySelectorAll('.tab-content');
    const buttons = document.querySelectorAll('.tab-btn');

    contents.forEach(content => {
        content.classList.remove('active');
    });
    buttons.forEach(btn => btn.classList.remove('active'));

    // Animation de transition
    const targetContent = document.getElementById(tabName);
    targetContent.style.opacity = '0';
    targetContent.style.transform = 'translateY(20px)';

    setTimeout(() => {
        targetContent.classList.add('active');
        targetContent.style.transition = 'all 0.5s cubic-bezier(0.4, 0, 0.2, 1)';
        targetContent.style.opacity = '1';
        targetContent.style.transform = 'translateY(0)';
    }, 50);

    event.target.classList.add('active');
}

// Afficher/masquer sélection propriétaire avec animation
function toggleProprietaire() {
    const type = document.getElementById('regType').value;
    const selectDiv = document.getElementById('proprietaireSelect');

    if (type === 'massier') {
        selectDiv.style.display = 'block';
        selectDiv.style.opacity = '0';
        selectDiv.style.transform = 'translateY(-10px)';

        setTimeout(() => {
            selectDiv.style.transition = 'all 0.3s ease';
            selectDiv.style.opacity = '1';
            selectDiv.style.transform = 'translateY(0)';
        }, 10);

        loadProprietaires();
    } else {
        selectDiv.style.opacity = '0';
        selectDiv.style.transform = 'translateY(-10px)';
        setTimeout(() => {
            selectDiv.style.display = 'none';
        }, 300);
    }
}

// Charger les propriétaires avec animation
async function loadProprietaires() {
    try {
        const response = await fetch(`${API_URL}/api/proprietaires`);
        const proprietaires = await response.json();

        const select = document.getElementById('regProprietaire');
        select.innerHTML = '<option value="">🏢 Choisir un propriétaire...</option>';

        proprietaires.forEach((p, index) => {
            setTimeout(() => {
                select.innerHTML += `<option value="${p.id}">👑 ${p.prenom} ${p.nom}</option>`;
            }, index * 50);
        });
    } catch (error) {
        console.error('Erreur chargement propriétaires:', error);
    }
}

// Prévisualisation photo avec animation améliorée
function previewPhoto(input) {
    const preview = document.getElementById('photoPreview');

    if (input.files && input.files[0]) {
        const reader = new FileReader();
        reader.onload = function(e) {
            preview.style.transform = 'scale(0.8) rotate(180deg)';
            preview.style.opacity = '0';

            setTimeout(() => {
                preview.innerHTML = `<img src="${e.target.result}" alt="Preview">`;
                preview.classList.add('has-image');
                preview.style.transform = 'scale(1) rotate(0deg)';
                preview.style.opacity = '1';
                preview.style.transition = 'all 0.5s cubic-bezier(0.68, -0.55, 0.265, 1.55)';
            }, 300);
        };
        reader.readAsDataURL(input.files[0]);
    }
}

// Inscription avec effets
if (document.getElementById('registerForm')) {
    document.getElementById('registerForm').addEventListener('submit', async (e) => {
        e.preventDefault();

        const btn = e.target.querySelector('button[type="submit"]');
        btn.innerHTML = '<span class="loading"></span> Inscription en cours...';
        btn.disabled = true;

        const photoInput = document.getElementById('regPhoto');
        let photoData = null;

        if (photoInput.files && photoInput.files[0]) {
            const reader = new FileReader();
            photoData = await new Promise(resolve => {
                reader.onload = e => resolve(e.target.result);
                reader.readAsDataURL(photoInput.files[0]);
            });
        }

        const data = {
            nom: document.getElementById('regNom').value,
            prenom: document.getElementById('regPrenom').value,
            type: document.getElementById('regType').value,
            proprietaireId: document.getElementById('regProprietaire').value,
            telephone: document.getElementById('regTelephone').value,
            photo: photoData
        };

        try {
            const response = await fetch(`${API_URL}/api/register`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(data)
            });

            const result = await response.json();

            if (result.success) {
                showNotification('🎉 Inscription réussie ! En attente de validation.', 'success');

                // Animation de succès
                const form = document.getElementById('registerForm');
                form.style.transform = 'scale(0.95)';
                form.style.opacity = '0';

                setTimeout(() => {
                    form.reset();
                    document.getElementById('photoPreview').innerHTML = '<span>📷</span>';
                    document.getElementById('photoPreview').classList.remove('has-image');
                    form.style.transform = 'scale(1)';
                    form.style.opacity = '1';
                    form.style.transition = 'all 0.5s ease';
                }, 500);

                // Confetti effect
                createConfetti();
            } else {
                showNotification('❌ Erreur lors de l'inscription', 'error');
            }
        } catch (error) {
            showNotification('❌ Erreur de connexion', 'error');
        } finally {
            btn.innerHTML = '🚀 S'inscrire maintenant';
            btn.disabled = false;
        }
    });
}

// Connexion avec effets
if (document.getElementById('loginForm')) {
    document.getElementById('loginType').addEventListener('change', (e) => {
        const isAdmin = e.target.value === 'admin';
        const phoneGroup = document.getElementById('loginPhoneGroup');
        const adminGroup = document.getElementById('loginAdminGroup');

        if (isAdmin) {
            phoneGroup.style.opacity = '0';
            phoneGroup.style.transform = 'translateX(-20px)';
            setTimeout(() => {
                phoneGroup.style.display = 'none';
                adminGroup.style.display = 'block';
                setTimeout(() => {
                    adminGroup.style.opacity = '1';
                    adminGroup.style.transform = 'translateX(0)';
                }, 10);
            }, 300);
        } else {
            adminGroup.style.opacity = '0';
            adminGroup.style.transform = 'translateX(20px)';
            setTimeout(() => {
                adminGroup.style.display = 'none';
                phoneGroup.style.display = 'block';
                setTimeout(() => {
                    phoneGroup.style.opacity = '1';
                    phoneGroup.style.transform = 'translateX(0)';
                }, 10);
            }, 300);
        }
    });

    document.getElementById('loginForm').addEventListener('submit', async (e) => {
        e.preventDefault();

        const btn = e.target.querySelector('button[type="submit"]');
        btn.innerHTML = '<span class="loading"></span> Connexion...';
        btn.disabled = true;

        const type = document.getElementById('loginType').value;
        const telephone = type === 'admin' 
            ? document.getElementById('loginAdmin').value 
            : document.getElementById('loginTelephone').value;

        try {
            const response = await fetch(`${API_URL}/api/login`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ telephone, type })
            });

            const result = await response.json();

            if (result.success) {
                showNotification('✅ Connexion réussie ! Redirection...', 'success');

                // Animation de transition
                document.body.style.opacity = '0';
                document.body.style.transform = 'scale(0.95)';
                document.body.style.transition = 'all 0.5s ease';

                setTimeout(() => {
                    localStorage.setItem('user', JSON.stringify(result.user));
                    window.location.href = '/dashboard';
                }, 800);
            } else {
                showNotification(result.message || '❌ Identifiants incorrects', 'error');
                btn.innerHTML = '⚡ Connexion rapide';
                btn.disabled = false;
            }
        } catch (error) {
            showNotification('❌ Erreur de connexion', 'error');
            btn.innerHTML = '⚡ Connexion rapide';
            btn.disabled = false;
        }
    });
}

// ===== EFFET CONFETTI =====
function createConfetti() {
    const colors = ['#667eea', '#764ba2', '#f093fb', '#f5576c', '#4facfe', '#00f2fe'];

    for (let i = 0; i < 50; i++) {
        const confetti = document.createElement('div');
        confetti.style.cssText = `
            position: fixed;
            width: 10px;
            height: 10px;
            background: ${colors[Math.floor(Math.random() * colors.length)]};
            left: ${Math.random() * 100}vw;
            top: -10px;
            border-radius: ${Math.random() > 0.5 ? '50%' : '0'};
            z-index: 9999;
            animation: confetti-fall ${2 + Math.random() * 2}s linear forwards;
        `;
        document.body.appendChild(confetti);

        setTimeout(() => confetti.remove(), 4000);
    }
}

// Ajouter le style pour les confettis
const confettiStyle = document.createElement('style');
confettiStyle.textContent = `
    @keyframes confetti-fall {
        to {
            transform: translateY(100vh) rotate(720deg);
            opacity: 0;
        }
    }
`;
document.head.appendChild(confettiStyle);

// ===== DASHBOARD FUNCTIONS =====

function initDashboard() {
    createFloatingParticles();

    const userData = localStorage.getItem('user');
    if (!userData) {
        window.location.href = '/';
        return;
    }

    currentUser = JSON.parse(userData);
    displayUserInfo();

    if (currentUser.role === 'admin' || currentUser.type === 'admin') {
        showAdminDashboard();
    } else if (currentUser.type === 'massier') {
        showMassierDashboard();
    } else if (currentUser.type === 'proprietaire') {
        showProprietaireDashboard();
    }
}

function displayUserInfo() {
    document.getElementById('userName').textContent = `${currentUser.prenom || currentUser.username} ${currentUser.nom || ''}`;
    document.getElementById('userRole').textContent = (currentUser.type || currentUser.role) === 'massier' ? '👷‍♂️ Massier' : 
                                                       (currentUser.type || currentUser.role) === 'proprietaire' ? '👑 Propriétaire' : 
                                                       '🛠️ Administrateur';
    document.getElementById('userRole').className = `user-role ${currentUser.type || currentUser.role}`;
    document.getElementById('userPhone').textContent = currentUser.telephone ? `📞 +229${currentUser.telephone}` : '';

    if (currentUser.photo) {
        document.getElementById('userAvatar').innerHTML = `<img src="${currentUser.photo}" alt="Avatar">`;
    }
}

function logout() {
    // Animation de déconnexion
    document.body.style.opacity = '0';
    document.body.style.transform = 'scale(0.95)';
    document.body.style.transition = 'all 0.5s ease';

    setTimeout(() => {
        localStorage.removeItem('user');
        window.location.href = '/';
    }, 500);
}

// Dashboard Massier
function showMassierDashboard() {
    document.getElementById('massierDashboard').style.display = 'block';
    loadHistoriqueMassier();

    document.getElementById('addConcasseurForm').addEventListener('submit', async (e) => {
        e.preventDefault();

        const btn = e.target.querySelector('button[type="submit"]');
        const originalText = btn.innerHTML;
        btn.innerHTML = '<span class="loading"></span> Enregistrement...';
        btn.disabled = true;

        const data = {
            massierId: currentUser.id,
            nom: document.getElementById('concasseurNom').value,
            cinq15: document.getElementById('cinq15').value,
            cinq10: document.getElementById('cinq10').value
        };

        try {
            const response = await fetch(`${API_URL}/api/concasseur`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(data)
            });

            const result = await response.json();

            if (result.success) {
                showNotification('✅ Concasseur ajouté avec succès !', 'success');

                // Animation du formulaire
                const form = document.getElementById('addConcasseurForm');
                form.style.transform = 'scale(0.98)';
                setTimeout(() => {
                    form.reset();
                    form.style.transform = 'scale(1)';
                }, 200);

                loadHistoriqueMassier();
            }
        } catch (error) {
            showNotification('❌ Erreur lors de l'ajout', 'error');
        } finally {
            btn.innerHTML = originalText;
            btn.disabled = false;
        }
    });
}

async function loadHistoriqueMassier() {
    try {
        const response = await fetch(`${API_URL}/api/concasseurs/${currentUser.id}`);
        const concasseurs = await response.json();

        const tbody = document.getElementById('historiqueMassier');

        if (concasseurs.length === 0) {
            tbody.innerHTML = '<tr><td colspan="5" class="empty">📭 Aucun enregistrement pour le moment</td></tr>';
            return;
        }

        tbody.innerHTML = concasseurs.map((c, index) => `
            <tr style="animation: slideInRight 0.3s ease-out ${index * 0.1}s both;">
                <td><strong>${c.nom}</strong></td>
                <td><span style="color: #4facfe; font-weight: bold;">${c.cinq15}</span></td>
                <td><span style="color: #00f2fe; font-weight: bold;">${c.cinq10}</span></td>
                <td>${c.date}</td>
                <td>${c.heure}</td>
            </tr>
        `).join('');
    } catch (error) {
        console.error('Erreur chargement historique:', error);
    }
}

// Dashboard Propriétaire
async function showProprietaireDashboard() {
    document.getElementById('proprietaireDashboard').style.display = 'block';

    await loadDemandes();
    await loadStock();
    await loadMassiers();

    document.getElementById('addPaiementForm').addEventListener('submit', async (e) => {
        e.preventDefault();

        const btn = e.target.querySelector('button[type="submit"]');
        const originalText = btn.innerHTML;
        btn.innerHTML = '<span class="loading"></span> Traitement...';
        btn.disabled = true;

        const data = {
            proprietaireId: currentUser.id,
            cinq15: document.getElementById('paye5_15').value,
            cinq10: document.getElementById('paye5_10').value
        };

        try {
            const response = await fetch(`${API_URL}/api/paiement`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(data)
            });

            const result = await response.json();

            if (result.success) {
                showNotification('💰 Paiement enregistré avec succès !', 'success');
                document.getElementById('addPaiementForm').reset();

                // Animation des stocks
                animateStockUpdate();
                setTimeout(() => loadStock(), 300);
            }
        } catch (error) {
            showNotification('❌ Erreur lors du paiement', 'error');
        } finally {
            btn.innerHTML = originalText;
            btn.disabled = false;
        }
    });
}

// Animation de mise à jour des stocks
function animateStockUpdate() {
    const stockItems = document.querySelectorAll('.stock-item');
    stockItems.forEach((item, index) => {
        setTimeout(() => {
            item.style.transform = 'scale(1.1)';
            item.style.boxShadow = '0 0 30px rgba(255,255,255,0.5)';
            setTimeout(() => {
                item.style.transform = 'scale(1)';
                item.style.boxShadow = '';
            }, 300);
        }, index * 100);
    });
}

async function loadDemandes() {
    try {
        const response = await fetch(`${API_URL}/api/demandes/${currentUser.id}`);
        const demandes = await response.json();

        const container = document.getElementById('listeDemandes');

        if (demandes.length === 0) {
            container.innerHTML = '<p class="empty">📭 Aucune demande en attente</p>';
            return;
        }

        container.innerHTML = demandes.map((d, index) => `
            <div class="demande-item" style="animation: slideInRight 0.4s ease-out ${index * 0.1}s both;">
                <div class="demande-info">
                    <h4>👷‍♂️ ${d.prenom} ${d.nom}</h4>
                    <p>📞 +229${d.telephone}</p>
                </div>
                <div>
                    <button class="btn btn-success btn-small ripple" onclick="validerDemande('${d.id}')">✅ Accepter</button>
                    <button class="btn btn-danger btn-small ripple" onclick="refuserDemande('${d.id}')">❌ Refuser</button>
                </div>
            </div>
        `).join('');
    } catch (error) {
        console.error('Erreur chargement demandes:', error);
    }
}

async function validerDemande(userId) {
    try {
        const response = await fetch(`${API_URL}/api/valider-proprietaire/${userId}`, {
            method: 'POST'
        });

        const result = await response.json();

        if (result.success) {
            showNotification('✅ Demande acceptée !', 'success');
            createConfetti();
            loadDemandes();
        }
    } catch (error) {
        showNotification('❌ Erreur', 'error');
    }
}

async function refuserDemande(userId) {
    if (!confirm('Êtes-vous sûr de vouloir refuser cette demande ?')) return;

    try {
        const response = await fetch(`${API_URL}/api/refuser-proprietaire/${userId}`, {
            method: 'POST'
        });

        const result = await response.json();

        if (result.success) {
            showNotification('❌ Demande refusée', 'success');
            loadDemandes();
        }
    } catch (error) {
        showNotification('❌ Erreur', 'error');
    }
}

async function loadStock() {
    try {
        const response = await fetch(`${API_URL}/api/stock/${currentUser.id}`);
        const stock = await response.json();

        animateValue('stockTotal5_15', parseInt(document.getElementById('stockTotal5_15').textContent), stock.total5_15, 1000);
        animateValue('stockTotal5_10', parseInt(document.getElementById('stockTotal5_10').textContent), stock.total5_10, 1000);
        animateValue('stockPaye5_15', parseInt(document.getElementById('stockPaye5_15').textContent), stock.paye5_15, 1000);
        animateValue('stockPaye5_10', parseInt(document.getElementById('stockPaye5_10').textContent), stock.paye5_10, 1000);
        animateValue('stockRestant5_15', parseInt(document.getElementById('stockRestant5_15').textContent), stock.restant5_15, 1000);
        animateValue('stockRestant5_10', parseInt(document.getElementById('stockRestant5_10').textContent), stock.restant5_10, 1000);
    } catch (error) {
        console.error('Erreur chargement stock:', error);
    }
}

// Animation de comptage
function animateValue(id, start, end, duration) {
    const obj = document.getElementById(id);
    if (!obj) return;

    const range = end - start;
    const minTimer = 50;
    let stepTime = Math.abs(Math.floor(duration / range));
    stepTime = Math.max(stepTime, minTimer);

    let startTime = new Date().getTime();
    let endTime = startTime + duration;
    let timer;

    function run() {
        let now = new Date().getTime();
        let remaining = Math.max((endTime - now) / duration, 0);
        let value = Math.round(end - (remaining * range));
        obj.innerHTML = value;
        if (value == end) {
            clearInterval(timer);
        }
    }

    timer = setInterval(run, stepTime);
    run();
}

async function loadMassiers() {
    try {
        const response = await fetch(`${API_URL}/api/massiers/${currentUser.id}`);
        const massiers = await response.json();

        const select = document.getElementById('selectMassier');
        select.innerHTML = '<option value="">🔍 Choisir un massier...</option>';

        massiers.forEach((m, index) => {
            setTimeout(() => {
                select.innerHTML += `<option value="${m.id}">👷‍♂️ ${m.prenom} ${m.nom}</option>`;
            }, index * 50);
        });
    } catch (error) {
        console.error('Erreur chargement massiers:', error);
    }
}

async function loadMassierData() {
    const massierId = document.getElementById('selectMassier').value;
    const card = document.getElementById('massierDataCard');

    if (!massierId) {
        card.style.opacity = '0';
        card.style.transform = 'translateY(-20px)';
        setTimeout(() => {
            card.style.display = 'none';
        }, 300);
        return;
    }

    try {
        const response = await fetch(`${API_URL}/api/concasseurs/${massierId}`);
        const concasseurs = await response.json();

        const tbody = document.getElementById('dataMassier');

        if (concasseurs.length === 0) {
            tbody.innerHTML = '<tr><td colspan="5" class="empty">📭 Aucune donnée disponible</td></tr>';
        } else {
            tbody.innerHTML = concasseurs.map((c, index) => `
                <tr style="animation: fadeIn 0.3s ease-out ${index * 0.05}s both;">
                    <td><strong>${c.nom}</strong></td>
                    <td>${c.cinq15}</td>
                    <td>${c.cinq10}</td>
                    <td>${c.date}</td>
                    <td>${c.heure}</td>
                </tr>
            `).join('');
        }

        card.style.display = 'block';
        setTimeout(() => {
            card.style.opacity = '1';
            card.style.transform = 'translateY(0)';
            card.style.transition = 'all 0.4s ease';
        }, 10);
    } catch (error) {
        console.error('Erreur chargement données massier:', error);
    }
}

// Dashboard Admin
async function showAdminDashboard() {
    document.getElementById('adminDashboard').style.display = 'block';

    await loadInscriptions();
    await loadStats();
}

async function loadInscriptions() {
    try {
        const response = await fetch(`${API_URL}/api/inscriptions`);
        const inscriptions = await response.json();

        const container = document.getElementById('listeInscriptions');

        if (inscriptions.length === 0) {
            container.innerHTML = '<p class="empty">📭 Aucune inscription en attente</p>';
            return;
        }

        container.innerHTML = inscriptions.map((i, index) => {
            const statusClass = `status-${i.statut}`;
            const statusText = i.statut === 'en_attente_proprietaire' ? '⏳ En attente propriétaire' : 
                              i.statut === 'en_attente_admin' ? '⏳ En attente admin' : '✅ Validé';

            return `
                <div class="inscription-item" style="animation: slideInRight 0.4s ease-out ${index * 0.1}s both;">
                    <div class="inscription-info">
                        <h4>${i.type === 'massier' ? '👷‍♂️' : '👑'} ${i.prenom} ${i.nom}</h4>
                        <p>Type: ${i.type} | 📞 +229${i.telephone}</p>
                        <span class="status-badge ${statusClass}">${statusText}</span>
                    </div>
                    ${i.statut === 'en_attente_admin' ? `
                        <button class="btn btn-success btn-small ripple" onclick="validerAdmin('${i.id}')">✅ Valider</button>
                    ` : ''}
                </div>
            `;
        }).join('');
    } catch (error) {
        console.error('Erreur chargement inscriptions:', error);
    }
}

async function validerAdmin(userId) {
    try {
        const response = await fetch(`${API_URL}/api/valider-admin/${userId}`, {
            method: 'POST'
        });

        const result = await response.json();

        if (result.success) {
            showNotification('✅ Utilisateur validé avec succès !', 'success');
            createConfetti();
            loadInscriptions();
            loadStats();
        }
    } catch (error) {
        showNotification('❌ Erreur', 'error');
    }
}

async function loadStats() {
    try {
        const response = await fetch(`${API_URL}/api/inscriptions`);
        const allUsers = await response.json();

        const proprietaires = allUsers.filter(u => u.type === 'proprietaire' && u.statut === 'valide').length;
        const massiers = allUsers.filter(u => u.type === 'massier' && u.statut === 'valide').length;

        // Compter les concasseurs
        let totalConcasseurs = 0;
        const massiersList = allUsers.filter(u => u.type === 'massier' && u.statut === 'valide');
        for (const m of massiersList) {
            try {
                const res = await fetch(`${API_URL}/api/concasseurs/${m.id}`);
                const conc = await res.json();
                totalConcasseurs += conc.length;
            } catch (e) {}
        }

        animateValue('totalProprietaires', 0, proprietaires, 1500);
        animateValue('totalMassiers', 0, massiers, 1500);
        animateValue('totalConcasseurs', 0, totalConcasseurs, 1500);

    } catch (error) {
        console.error('Erreur chargement stats:', error);
    }
}

// Notification améliorée
function showNotification(message, type = 'success') {
    const notif = document.getElementById('notification');
    notif.innerHTML = message;
    notif.className = `notification ${type} show`;

    // Son de notification (optionnel, décommentez si vous voulez du son)
    // const audio = new Audio('data:audio/wav;base64,UklGRnoGAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQoGAACBhYqFbF1fdJivrJBhNjVgodDbq2EcBj+a2/LDciUFLIHO8tiJNwgZaLvt559NEAxQp+PwtmMcBjiR1/LMeSwFJHfH8N2QQAoUXrTp66hVFApGn+DyvmwhBTGH0fPTgjMGHm7A7+OZSA0PVanu87plHQUuh9Dz2YU2Bhxqv+zplkcODVGm5O+4ZSAEMYrO89GFNwYdcfDr4ZdJDQtPp+XysWUeBjiS1/LNfi0GI33R8tOENAcdcO/r4phJDQxPp+XyxGUhBjqT1/PQfS4GI3/R8tSFNwYdcfDr4plHDAtQp+TwxmUgBDeOzvPVhjYGHG3A7+SaSQ0MTKjl8sZmIAU2jc7z1YU1Bhxwv+zmm0gNC1Gn5O/EZSAFNo/M89CEMwYccPDs4ppIDQtRp+TvvWUfBTiOz/PShjUGG3Dw7OKbSA0LUqjl8b1kHwU3jc7z0YU1Bxtw8OzhmUgNC1Ko5fG+ZSAF');
    // audio.play().catch(e => {});

    setTimeout(() => {
        notif.classList.remove('show');
    }, 3000);
}
