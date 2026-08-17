// ==========================================
// 🛡️ COUCHE SECURITE & ANTI-PIRATAGE ACTIVEE
// ==========================================

// 1. Bloquer l'ouverture de l'inspecteur d'éléments (F12, Command+Option+I, etc.)
document.addEventListener('keydown', function (e) {
    if (
        e.key === 'F12' || 
        (e.ctrlKey && e.shiftKey && (e.key === 'I' || e.key === 'J' || e.key === 'C')) || 
        (e.ctrlKey && e.key === 'U')
    ) {
        e.preventDefault();
        return false;
    }
});

// 2. Alerte en continu si tentative de scan par injection console
setInterval(function() {
    if (window.console && (console.extname || console.table)) {
        console.clear();
    }
}, 1000);

// ==========================================
// ⚙️ LOGIQUE APPLICATIVE DU BLOG (LIGNELIFE)
// ==========================================

// Modifier la valeur ci-dessous pour mettre votre email secret définitif !
const SECRET_ADMIN_EMAIL = "admin@secret.com";

// Base de données simulée en mémoire locale sécurisée (Stockage PC du navigateur)
let articles = JSON.parse(localStorage.getItem('lignelife_articles')) || [
    {
        title: "Comment surmonter un échec cuisant",
        category: "Motivation",
        content: "L'échec n'est pas le contraire de la réussite, c'est une étape obligatoire pour apprendre. Prenez le temps d'analyser vos erreurs matérielles sans affecter votre valeur humaine fondamentale.",
        image: ""
    }
];

// Navigation dynamique sécurisée
function showPage(pageId) {
    document.querySelectorAll('.page-section').forEach(section => section.style.display = 'none');
    document.querySelectorAll('.nav-links a').forEach(link => link.classList.remove('active'));

    if (pageId === 'public') {
        document.getElementById('public-zone').style.display = 'block';
        document.getElementById('link-public').classList.add('active');
    } else {
        const targetPage = document.getElementById(pageId);
        if (targetPage) targetPage.style.display = 'block';
        
        const activeLink = document.getElementById('link-' + pageId);
        if (activeLink) activeLink.classList.add('active');
    }
    window.scrollTo(0, 0);
}

// Interception et contrôle strict des emails
function checkAdminAccess(source) {
    let emailInput = "";
    if (source === 'newsletter') {
        emailInput = document.getElementById('newsletter-input-field').value.trim();
    } else if (source === 'subscribe') {
        emailInput = prompt("Entrez votre adresse e-mail pour continuer :");
    }

    if (!emailInput) return;

    if (emailInput.toLowerCase() === SECRET_ADMIN_EMAIL.toLowerCase()) {
        document.getElementById('admin-zone').style.display = 'block';
        loadAdminArticles();
        if(document.getElementById('newsletter-input-field')) document.getElementById('newsletter-input-field').value = "";
    } else {
        alert("Merci de nous suivre");
        if(document.getElementById('newsletter-input-field')) document.getElementById('newsletter-input-field').value = "";
    }
}

function closeAdmin() {
    document.getElementById('admin-zone').style.display = 'none';
    renderPublicArticles();
}

// Gestion des images importées depuis le PC de l'utilisateur
function saveArticle() {
    const index = parseInt(document.getElementById('edit-index').value);
    const title = document.getElementById('art-title').value.trim();
    const category = document.getElementById('art-category').value.trim();
    const content = document.getElementById('art-content').value.trim();
    const imageFile = document.getElementById('art-image').files[0];

    if (!title || !category || !content) {
        alert("Veuillez remplir tous les champs obligatoires.");
        return;
    }

    const processSave = (imageDataUrl) => {
        const articleData = { title, category, content, image: imageDataUrl || (index !== -1 ? articles[index].image : "") };

        if (index === -1) {
            articles.unshift(articleData); // Ajouter en premier
        } else {
            articles[index] = articleData; // Mettre à jour l'ancien
        }

        localStorage.setItem('lignelife_articles', JSON.stringify(articles));
        resetAdminForm();
        loadAdminArticles();
        renderPublicArticles();
        alert("Article enregistré avec succès !");
    };

    // Lecture du fichier image local si importé depuis le PC
    if (imageFile) {
        const reader = new FileReader();
        reader.onload = function (e) {
            processSave(e.target.result);
        };
        reader.readAsDataURL(imageFile);
    } else {
        processSave(null);
    }
}

// Affichage dynamique des articles publiés côté public
function renderPublicArticles() {
    const listHome = document.getElementById('articles-display-list');
    const listAllPage = document.getElementById('all-articles-list');

    const htmlContent = articles.map(art => `
        <article class="published-article">
            <span class="art-tag">${art.category}</span>
            <h3>${art.title}</h3>
            ${art.image ? `<img src="${art.image}" alt="Illustration">` : ''}
            <p>${art.content}</p>
        </article>
    `).join('');

    if (listHome) listHome.innerHTML = htmlContent;
    if (listAllPage) listAllPage.innerHTML = htmlContent;
}

// Affichage et gestion de la liste dans le panneau admin
function loadAdminArticles() {
    const container = document.getElementById('admin-articles-list');
    if (!container) return;

    container.innerHTML = articles.map((art, idx) => `
        <div class="admin-item-row">
            <div>
                <strong>[${art.category}]</strong> ${art.title}
            </div>
            <div>
                <button class="btn-edit" onclick="editArticle(${idx})">Modifier</button>
                <button class="btn-delete" onclick="deleteArticle(${idx})">Supprimer</button>
            </div>
        </div>
    `).join('');
}

function editArticle(idx) {
    const art = articles[idx];
    document.getElementById('edit-index').value = idx;
    document.getElementById('art-title').value = art.title;
    document.getElementById('art-category').value = art.category;
    document.getElementById('art-content').value = art.content;
    document.getElementById('form-title').innerText = "Modifier l'article existant";
}

function deleteArticle(idx) {
    if (confirm("Voulez-vous vraiment détruire définitivement cet article ?")) {
        articles.splice(idx, 1);
        localStorage.setItem('lignelife_articles', JSON.stringify(articles));
        loadAdminArticles();
        renderPublicArticles();
    }
}

function resetAdminForm() {
    document.getElementById('edit-index').value = "-1";
    document.getElementById('art-title').value = "";
    document.getElementById('art-category').value = "";
    document.getElementById('art-content').value = "";
    document.getElementById('art-image').value = "";
    document.getElementById('form-title').innerText = "Écrire un nouvel article";
}

// Lancement automatique au chargement
window.onload = function() {
    renderPublicArticles();
};
