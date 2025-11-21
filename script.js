document.addEventListener('DOMContentLoaded', () => {
    
    // --- KONSTANTA & MOCK DATA ---
    const MOCK_USERNAME = "user123";
    const MOCK_PASSWORD = "123";
    
    // Skema Data Pengguna Awal (Database Default)
    const DEFAULT_USER_DATA = {
        points: 100, // Poin awal
        carbonResult: {
            value: 0,
            status: "Belum dihitung.",
            advice: "Hitung jejak karbon Anda untuk mendapatkan saran."
        },
        challengeStatus: {} // Status tantangan harian
    };
    
    // MOCK DATA: Array Data Quiz
    const allQuizData = [
        {
            question: "Apa kategori sampah yang paling tepat untuk botol minuman plastik?",
            options: {
                A: "A. Sampah Organik",
                B: "B. Sampah Anorganik (Plastik)",
                C: "C. Sampah B3 (Bahan Berbahaya & Beracun)"
            },
            answer: "B",
            points: 50
        },
        {
            question: "Aktivitas mana yang memiliki jejak karbon paling rendah?",
            options: {
                A: "A. Mengendarai mobil pribadi sejauh 10 km",
                B: "B. Menggunakan transportasi umum (bus) sejauh 10 km",
                C: "C. Bersepeda atau berjalan kaki sejauh 10 km"
            },
            answer: "C",
            points: 75
        },
        {
            question: "Apa yang harus dilakukan pada botol kaca sebelum diserahkan ke bank sampah?",
            options: {
                A: "A. Memecahkannya menjadi kepingan kecil",
                B: "B. Mencucinya hingga bersih dan kering",
                C: "C. Membuangnya bersama tutupnya"
            },
            answer: "B",
            points: 60
        },
        {
            question: "Gas rumah kaca utama yang dihasilkan dari pembusukan sampah organik di TPA adalah?",
            options: {
                A: "A. Karbon Dioksida ($CO_2$)",
                B: "B. Metana ($CH_4$)", 
                C: "C. Nitrogen Oksida ($N_2O$)"
            },
            answer: "B",
            points: 80
        }
    ];
    
    // MOCK DATA: Data Feed Instagram (Simulasi)
    const mockInstagramPosts = [
        { id: 1, type: 'Kertas', imageUrl: 'https://via.placeholder.com/150/4CAF50?text=Tips+Kertas', link: 'https://www.instagram.com/p/mock1' },
        { id: 2, type: 'Plastik', imageUrl: 'https://via.placeholder.com/150/2196F3?text=Aksi+Plastik', link: 'https://www.instagram.com/p/mock2' },
        { id: 3, type: 'E-Waste', imageUrl: 'https://via.placeholder.com/150/FF9800?text=Limbah+E', link: 'https://www.instagram.com/p/mock3' },
        { id: 4, type: 'Jelantah', imageUrl: 'https://via.placeholder.com/150/9C27B0?text=Minyak+Jelantah', link: 'https://www.instagram.com/p/mock4' },
        { id: 5, type: 'Kompos', imageUrl: 'https://via.placeholder.com/150/8BC34A?text=Kompos+Cepat', link: 'https://www.instagram.com/p/mock5' },
        { id: 6, type: 'Recycle', imageUrl: 'https://via.placeholder.com/150/00BCD4?text=Recycle+Art', link: 'https://www.instagram.com/p/mock6' },
    ];

    // MOCK DATA: Data lokasi
    const locationsWithCoords = [
        { name: "Bank Sampah Sejahtera", type: "bank", tags: ["Plastik", "Kertas", "Kaca"], coord: "40.7128,-74.0060", color: "28A745" }, 
        { name: "Pengepul E-Waste Kota", type: "e-waste", tags: ["Baterai", "Gadget Rusak"], coord: "40.7580,-73.9855", color: "007BFF" }, 
        { name: "Drop Point Minyak A", type: "oil", tags: ["Minyak Jelantah"], coord: "40.7306,-73.9352", color: "FFC107" } 
    ];


    // Variabel state 
    let currentQuizIndex = 0; 
    let currentQuiz = null; 
    let userData = {}; // Objek untuk menyimpan semua data pengguna yang dimuat dari Local Storage

    // Fungsi utilitas untuk mendapatkan jarak acak (simulasi)
    function getRandomDistance(min, max) {
        const distance = (Math.random() * (max - min) + min).toFixed(1);
        return parseFloat(distance); 
    }
    
    // --- FUNGSI DATABASE: LOCAL STORAGE ---
    
    /**
     * Memuat data pengguna dari Local Storage. Jika tidak ada, gunakan default.
     * @returns {object} Data pengguna yang sudah dimuat.
     */
    function loadUserData() {
        const storedData = localStorage.getItem('ecoWebUserData');
        if (storedData) {
            try {
                // Menggabungkan data tersimpan dengan data default untuk memastikan skema lengkap
                userData = { ...DEFAULT_USER_DATA, ...JSON.parse(storedData) };
            } catch (e) {
                console.error("Error parsing user data from Local Storage, loading default.", e);
                userData = DEFAULT_USER_DATA;
            }
        } else {
            userData = DEFAULT_USER_DATA;
        }
        return userData;
    }

    /**
     * Menyimpan data pengguna ke Local Storage.
     */
    function saveUserData() {
        localStorage.setItem('ecoWebUserData', JSON.stringify(userData));
        updateHeaderUI(); // Perbarui tampilan setelah data disimpan
        // updateProfileModalUI(); // Dipanggil saat modal dibuka
    }


    // --- DOM UTAMA ---
    const loginScreen = document.getElementById('login-screen');
    const appWrapper = document.getElementById('app-wrapper');
    const loginFormEntry = document.getElementById('login-form-entry');
    
    // --- LOGIKA UTAMA TAMPILAN (Switching Login/App) ---
    function toggleMainScreen(showApp) {
        if (showApp) {
            loginScreen.classList.add('hidden');
            appWrapper.classList.remove('hidden');
        } else {
            appWrapper.classList.add('hidden');
            loginScreen.classList.remove('hidden');
            // Catatan: Data pengguna dipertahankan di Local Storage kecuali akun dihapus, 
            // tetapi kita bersihkan status login.
            localStorage.removeItem('isLoggedIn');
        }
    }

    // --- CHECK INISIALISASI ---
    let isLoggedIn = localStorage.getItem('isLoggedIn') === 'true';
    let currentUsername = localStorage.getItem('currentUsername') || MOCK_USERNAME;
    
    if (isLoggedIn) {
        loadUserData(); // Muat data pengguna saat login
        toggleMainScreen(true);
        initializeDashboard();
    } else {
        toggleMainScreen(false);
    }
    
    if (loginFormEntry) {
        loginFormEntry.onsubmit = function(e) {
            e.preventDefault();
            const inputUser = document.getElementById('username-entry').value;
            const inputPass = document.getElementById('password-entry').value;
            
            if (inputUser === MOCK_USERNAME && inputPass === MOCK_PASSWORD) {
                localStorage.setItem('isLoggedIn', 'true');
                localStorage.setItem('currentUsername', inputUser);
                currentUsername = inputUser;
                loadUserData(); // Muat data pengguna saat login berhasil
                alert(`Login Berhasil! Selamat datang, ${currentUsername}. (Simulasi)`);
                toggleMainScreen(true);
                initializeDashboard();
            } else {
                alert("Login Gagal: Username atau Password salah. (Contoh: user123/123)");
            }
        };
    }
    
    // ==============================================
    // 2. LOGIKA DASHBOARD
    // ==============================================
    function initializeDashboard() {
        // --- DOM DASHBOARD (diambil dari HTML) ---
        const heroTitle = document.getElementById('hero-title');
        const profileModal = document.getElementById('profile-modal');
        const navLinks = document.querySelectorAll('.nav-link');
        const appPages = document.querySelectorAll('.app-page');
        const carbonForm = document.getElementById('carbon-calculator-form');
        const mapResultsDiv = document.getElementById('map-results');
        const wasteFilter = document.getElementById('waste-filter');
        const ruteSimBtn = document.getElementById('rute-sim-btn');
        const ruteLoadingIndicator = document.getElementById('rute-loading-indicator');
        const newReportForm = document.getElementById('new-report-form');
        const reportFormModal = document.getElementById('report-form-modal');
        const userReportsList = document.getElementById('user-reports-list');
        const quizQuestionText = document.querySelector('#quiz-question .question-text');
        const quizOptionButtons = document.querySelectorAll('.quiz-option-btn');
        const quizResult = document.getElementById('quiz-result');
        const challengeListItems = document.querySelectorAll('#challenge-list li');
        const claimChallengeBtn = document.getElementById('claim-challenge-btn');
        const instagramFeedDiv = document.getElementById('instagram-feed-mock');


        // --- FUNGSI UTILITY & NAVIGASI ---
        function toggleModal(modal, show) {
            modal.style.display = show ? 'flex' : 'none'; 
        }

        // FUNGSI PERBARUI POIN DI HEADER
        function updateHeaderUI() {
            document.getElementById('username-display').innerHTML = `<i class="fas fa-user-circle"></i> ${currentUsername} <i class="fas fa-chevron-down dropdown-arrow"></i>`;
            heroTitle.textContent = `Hai ${currentUsername}! Poin Anda: ${userData.points} Poin.`;
        }
        
        // FUNGSI PERBARUI MODAL PROFIL
        function updateProfileModalUI() {
            const currentPoints = userData.points;
            const targetPoints = 1000; // Target poin untuk badge silver
            const progressPercent = Math.min(100, (currentPoints / targetPoints) * 100);
            
            document.getElementById('user-points').textContent = `${currentPoints} Poin`;
            document.getElementById('badge-progress-bar').style.width = `${progressPercent}%`;
        }


        function navigateToPage(targetId) {
            // Logika transisi (sama seperti versi sebelumnya)
            const currentPage = document.querySelector('.app-page.active');
            const targetPage = document.getElementById(targetId);

            if (currentPage && currentPage !== targetPage) {
                currentPage.classList.remove('active');
                setTimeout(() => {
                    currentPage.classList.add('hidden');
                    if (targetPage) { 
                        targetPage.classList.remove('hidden'); 
                        setTimeout(() => { targetPage.classList.add('active'); }, 40); 
                    }
                }, 300);
            } else if (targetPage) {
                targetPage.classList.remove('hidden');
                setTimeout(() => { targetPage.classList.add('active'); }, 40);
            }

            navLinks.forEach(link => { link.classList.remove('active'); if (link.getAttribute('data-target') === targetId) { link.classList.add('active'); } });
            
            // Logika spesifik saat pindah halaman
            if (targetId === 'community-page') {
                renderUserReports();
                renderInstagramFeed(); 
            }
             if (targetId === 'calculator-page') {
                renderCarbonResult(userData.carbonResult);
            }
        }
        
        // --- FUNGSI EDUKASI: QUIZ ---
        function loadNextQuiz() {
            if (currentQuizIndex >= allQuizData.length) {
                currentQuizIndex = 0; // Loop kuis
            }

            currentQuiz = allQuizData[currentQuizIndex];

            quizQuestionText.innerHTML = `(${currentQuizIndex + 1}/${allQuizData.length}) ${currentQuiz.question}`;
            quizResult.classList.add('hidden');
            quizResult.classList.remove('correct', 'incorrect');
            
            quizOptionButtons.forEach(btn => {
                const answerKey = btn.getAttribute('data-answer');
                btn.innerHTML = currentQuiz.options[answerKey];
                btn.disabled = false;
                btn.classList.remove('selected', 'correct', 'incorrect');
                btn.style.border = ''; 
                btn.style.backgroundColor = '';
            });
        }


        function handleQuizAnswer(e) {
            const selectedButton = e.currentTarget;
            const answer = selectedButton.getAttribute('data-answer');
            
            quizOptionButtons.forEach(btn => {
                btn.disabled = true;
                btn.classList.remove('selected');
            });

            selectedButton.classList.add('selected');
            quizResult.classList.remove('hidden');

            if (answer === currentQuiz.answer) {
                quizResult.textContent = `🥳 Jawaban Benar! Anda mendapatkan +${currentQuiz.points} Poin.`;
                quizResult.classList.add('correct');
                quizResult.classList.remove('incorrect');
                
                // Tambahkan poin dan simpan ke database (Local Storage)
                userData.points += currentQuiz.points;
                saveUserData();

            } else {
                quizResult.textContent = `❌ Jawaban Salah. Jawaban benar adalah ${currentQuiz.answer}.`;
                quizResult.classList.add('incorrect');
                quizResult.classList.remove('correct');
                
                // Highlight jawaban yang benar 
                quizOptionButtons.forEach(btn => {
                    if (btn.getAttribute('data-answer') === currentQuiz.answer) {
                        btn.style.border = '2px solid var(--primary-dark)'; 
                        btn.style.backgroundColor = '#d4edda';
                    }
                });
            }

            currentQuizIndex++;
            setTimeout(loadNextQuiz, 2000); 
        }
        
        // --- FUNGSI KOMUNITAS: RENDER SIMULASI FEED IG ---
        function renderInstagramFeed() {
            if (!instagramFeedDiv) return;

            instagramFeedDiv.innerHTML = ''; 

            mockInstagramPosts.slice(0, 6).forEach(post => {
                const postElement = document.createElement('a');
                postElement.classList.add('ig-post-mock');
                postElement.href = post.link;
                postElement.target = '_blank'; 
                
                postElement.innerHTML = `<img src="${post.imageUrl}" alt="IG Post ${post.id}">`;
                instagramFeedDiv.appendChild(postElement);
            });
            
            if (mockInstagramPosts.length === 0) {
                 instagramFeedDiv.innerHTML = '<p class="text-secondary" style="grid-column: 1 / -1;">Tidak dapat memuat feed. Tautan Langsung di bawah.</p>';
            }
        }
        
        // --- FUNGSI EDUKASI: TANTANGAN HARIAN ---
        function updateChallengeStatus() {
            // Ambil status dari objek userData yang sudah dimuat
            let challengeStatus = userData.challengeStatus || {};
            
            let completedCount = 0;
            challengeListItems.forEach(item => {
                const day = item.getAttribute('data-day');
                const isCompleted = challengeStatus[day] || false;
                
                if (isCompleted) {
                    item.classList.add('completed');
                    item.querySelector('i').classList.replace('fa-square', 'fa-check-square');
                    completedCount++;
                } else {
                    item.classList.remove('completed');
                    item.querySelector('i').classList.replace('fa-check-square', 'fa-square');
                }

                item.onclick = () => {
                    if (!challengeStatus[day]) {
                        challengeStatus[day] = true;
                        userData.challengeStatus = challengeStatus; // Update di userData
                        saveUserData(); // Simpan ke Local Storage
                        updateChallengeStatus(); 
                    } else {
                        alert("Tugas sudah selesai! Hanya bisa diselesaikan sekali.");
                    }
                };
            });

            if (completedCount === challengeListItems.length) {
                claimChallengeBtn.disabled = false;
                claimChallengeBtn.textContent = "🏅 Klaim Badge Tantangan +300 Poin!";
            } else {
                claimChallengeBtn.disabled = true;
                claimChallengeBtn.textContent = `Lanjutkan Aksi: Selesai ${completedCount}/${challengeListItems.length}`;
            }
        }
        
        if (claimChallengeBtn) {
            claimChallengeBtn.onclick = () => {
                alert("Selamat! Anda telah menyelesaikan tantangan 7 hari. Badge dan poin ditambahkan! (Simulasi)");
                
                // Tambahkan poin dan reset status tantangan
                userData.points += 300; 
                userData.challengeStatus = {};
                saveUserData(); 
                
                updateChallengeStatus(); 
            };
        }


        // --- FUNGSI PETA ---
        function renderLocations(filterType) {
            mapResultsDiv.innerHTML = '';
            
            const filtered = locationsWithCoords
                .filter(loc => filterType === 'all' || loc.type === filterType)
                .map(loc => ({
                    ...loc,
                    generatedDistance: getRandomDistance(0.5, 7.0)
                }));
            
            if (filtered.length === 0) {
                 mapResultsDiv.innerHTML = '<p class="text-secondary" style="padding: 15px;">Tidak ada lokasi yang cocok dengan filter ini.</p>';
                 return;
            }
            
            const closestLocation = filtered.reduce((min, loc) => 
                (min.generatedDistance < loc.generatedDistance ? min : loc), filtered[0]);
                
            filtered.forEach(loc => {
                const dynamicDistanceText = `${loc.generatedDistance.toFixed(1)} km`;
                const mapsUrl = `https://www.google.com/maps/search/?api=1&query=$${encodeURIComponent(loc.name)}`;
                const fallbackImageUrl = `https://via.placeholder.com/400x150/${loc.color}?text=PETA+SIMULASI+${dynamicDistanceText}`;

                const card = document.createElement('div');
                card.classList.add('location-card');
                
                if (loc.name === closestLocation.name) {
                    card.classList.add('best-match');
                }
                
                card.innerHTML = `
                    <img src="${fallbackImageUrl}" alt="Peta Lokasi ${loc.name}" class="map-results-image">
                    <div style="padding: 0 15px 10px;">
                        <h4>${loc.name}</h4>
                        <p>Jarak: <strong>${dynamicDistanceText}</strong></p>
                    </div>
                    <div class="btn-container">
                        <a href="${mapsUrl}" target="_blank" class="btn secondary-btn"><i class="fas fa-map-marker-alt"></i> Lihat Lokasi</a>
                    </div>
                `;
                mapResultsDiv.appendChild(card);
            });
        }
        
        // --- FUNGSI AVATAR ---
        function loadAvatar() {
            const savedAvatar = localStorage.getItem('userAvatar');
            if (savedAvatar) {
                document.getElementById('profile-picture-modal').src = savedAvatar;
            } else {
                 document.getElementById('profile-picture-modal').src = "https://via.placeholder.com/150?text=Default+User";
            }
            document.getElementById('username-profile-modal').textContent = currentUsername;
        }

        function handleAvatarUpload(event) {
            const file = event.target.files[0];
            if (file) {
                const reader = new FileReader();
                reader.onload = function(e) {
                    const base64Image = e.target.result;
                    document.getElementById('profile-picture-modal').src = base64Image;
                    localStorage.setItem('userAvatar', base64Image);
                    alert("Foto profil berhasil diganti!");
                };
                reader.readAsDataURL(file);
            }
        }
        
        // --- FUNGSI LAPORAN (Local Storage - Laporan) ---
        function getReports() {
            try {
                const reports = JSON.parse(localStorage.getItem('userReports')) || [];
                return reports;
            } catch (e) {
                console.error("Error parsing reports from localStorage", e);
                return [];
            }
        }

        function saveReports(reports) {
            localStorage.setItem('userReports', JSON.stringify(reports));
        }
        
        window.deleteReport = function(reportId) {
            if (confirm(`Apakah Anda yakin ingin menghapus laporan #${reportId}? Tindakan ini tidak dapat dibatalkan.`)) {
                let reports = getReports();
                reports = reports.filter(report => report.id != reportId);
                saveReports(reports);
                alert(`Laporan #${reportId} berhasil dihapus.`);
                renderUserReports(); 
            }
        };


        function renderUserReports() {
            const reports = getReports();
            userReportsList.innerHTML = '';
            
            if (reports.length === 0) {
                userReportsList.innerHTML = `<p class="text-secondary" id="no-reports-msg">Belum ada laporan yang dibuat.</p>`;
                return;
            }
            
            reports.forEach((report, index) => {
                // Simulasi: Laporan genap dianggap selesai
                const isCompleted = index % 2 === 0; 
                const statusText = isCompleted ? 'Selesai Diproses' : 'Menunggu Verifikasi';
                const statusClass = isCompleted ? 'status-completed' : '';
                
                const card = document.createElement('div');
                card.classList.add('report-item-card');
                
                card.innerHTML = `
                    <h4>${report.title}</h4>
                    <p class="report-meta">Terkirim: ${report.date} | ID: #${report.id}</p>
                    <p>${report.description.substring(0, 70)}...</p>
                    <span class="report-status ${statusClass}"><i class="fas fa-check-circle"></i> ${statusText}</span>
                    <button class="btn danger-btn delete-report-btn" onclick="deleteReport(${report.id})">
                        <i class="fas fa-trash-alt"></i> Hapus
                    </button>
                `;
                userReportsList.appendChild(card);
            });
        }
        
        // --- FUNGSI KARBON: SIMPAN & RENDER HASIL ---
        function renderCarbonResult(result) {
            const resultBox = document.getElementById('carbon-result');
            if (result.value > 0) {
                resultBox.classList.remove('hidden');
                
                const carbonValue = result.value;
                const statusText = result.status;
                const adviceText = result.advice;
                // Skala Progres: 1000 kg CO2e dianggap 100% (High Carbon)
                const progressPercent = Math.min(100, (carbonValue / 1000) * 100); 

                document.getElementById('carbon-value').textContent = `${carbonValue} kg $CO_2e$ / bulan`;
                document.getElementById('carbon-status').textContent = statusText;
                document.getElementById('carbon-advice').textContent = adviceText;
                document.getElementById('carbon-progress').style.width = `${progressPercent}%`;
            } else {
                 resultBox.classList.add('hidden');
            }
        }
        
        // --- EVENT LISTENERS ---
        
        // Navigasi & Quick Access
        document.querySelectorAll('.nav-link, .quick-card, .back-to-lobby').forEach(link => {
            link.addEventListener('click', (e) => {
                e.preventDefault();
                const target = e.currentTarget.getAttribute('data-target') || 'home';
                navigateToPage(target);
            });
        });

        // Event Listener Tombol Dapatkan Simulasi Rute
        if (ruteSimBtn) {
            ruteSimBtn.addEventListener('click', (e) => {
                e.preventDefault();
                ruteSimBtn.classList.add('hidden');
                ruteLoadingIndicator.classList.remove('hidden');

                setTimeout(() => {
                    ruteSimBtn.classList.remove('hidden');
                    ruteLoadingIndicator.classList.add('hidden');
                    
                    const generalMapsUrl = 'https://www.google.com/maps/search/?api=1&query=bank+sampah+terdekat';
                    window.open(generalMapsUrl, '_blank');
                    alert("Simulasi Rute Selesai! Mengarahkan Anda ke Google Maps untuk rute Bank Sampah terdekat.");
                    
                    renderLocations(wasteFilter.value); 
                }, 2000);
            });
        }
        
        // Logout & Modals
        document.getElementById('logout-btn').onclick = (e) => {
            e.preventDefault();
            localStorage.removeItem('isLoggedIn');
            toggleMainScreen(false); 
        };
        
        document.getElementById('view-profile-btn').onclick = (e) => { 
            e.preventDefault(); 
            loadAvatar(); 
            updateProfileModalUI(); // Pastikan poin terbaru dimuat
            toggleModal(profileModal, true); 
        };
        document.querySelectorAll('.close-btn').forEach(btn => { btn.onclick = () => { document.querySelectorAll('.modal').forEach(m => m.style.display = 'none'); }; });
        document.querySelectorAll('[data-modal]').forEach(btn => { btn.addEventListener('click', (e) => { e.preventDefault(); const modalId = e.currentTarget.getAttribute('data-modal'); toggleModal(document.getElementById(`${modalId}-modal`), true); }); });


        // Event Listener: Form Laporan Baru
        if (newReportForm) {
            newReportForm.addEventListener('submit', (e) => {
                e.preventDefault();
                
                const title = document.getElementById('report-title').value;
                const description = document.getElementById('report-description').value;
                const location = document.getElementById('report-location-mock').value;
                
                const newReport = {
                    id: Date.now(), 
                    title: title,
                    description: description,
                    date: new Date().toLocaleDateString('id-ID'),
                    location: location,
                };
                
                const currentReports = getReports();
                currentReports.unshift(newReport); 
                saveReports(currentReports);
                
                // Berikan poin untuk laporan
                userData.points += 20; 
                saveUserData(); 
                
                alert(`Laporan berhasil dikirimkan! Anda mendapatkan +20 Poin. Cek 'Laporan Aktivitas Saya'.`);
                
                toggleModal(reportFormModal, false);
                newReportForm.reset();
                renderUserReports(); 
                navigateToPage('community-page'); 
            });
        }
        
        // Event Listener: Avatar Upload
        document.getElementById('upload-btn-trigger').addEventListener('click', () => { document.getElementById('avatar-uploader').click(); });
        document.getElementById('profile-picture-modal').parentElement.addEventListener('click', () => { document.getElementById('avatar-uploader').click(); });
        document.getElementById('avatar-uploader').addEventListener('change', handleAvatarUpload);

        // Event Listener Quiz Options
        quizOptionButtons.forEach(btn => {
            btn.removeEventListener('click', handleQuizAnswer); 
            btn.addEventListener('click', handleQuizAnswer);
        });

        // Filter Peta
        if(wasteFilter) { wasteFilter.addEventListener('change', (e) => { renderLocations(e.target.value); }); }

        // Kalkulasi Karbon (Simulasi)
        if (carbonForm) {
            carbonForm.addEventListener('submit', (e) => {
                 e.preventDefault();
                 
                 // Ambil input
                 const transportasi = parseFloat(document.getElementById('transportasi').value) || 0;
                 const listrik = parseFloat(document.getElementById('listrik').value) || 0;
                 const meatServings = parseFloat(document.getElementById('meat-servings').value) || 0;
                 
                 // Logika simulasi perhitungan CO2e (nilai fiktif)
                 const carbonCalc = (transportasi * 0.15) + (listrik * 0.4) + (meatServings * 30);
                 const finalCarbonValue = Math.round(carbonCalc + 150); // Basis 150 kg/bulan

                 let status = "Rendah";
                 let advice = "Pertahankan gaya hidup rendah karbon Anda!";
                 
                 if (finalCarbonValue > 700) {
                     status = "Tinggi";
                     advice = "Pertimbangkan mengurangi konsumsi daging dan penggunaan kendaraan pribadi.";
                 } else if (finalCarbonValue > 400) {
                     status = "Sedang";
                     advice = "Anda sudah baik! Coba beralih ke transportasi umum atau sepeda.";
                 }
                 
                 // Data baru yang akan disimpan
                 const newResult = {
                    value: finalCarbonValue,
                    status: `${status}! Jejak Karbon Anda ${status}.`,
                    advice: advice
                 };

                 // Simpan hasil ke Local Storage
                 userData.carbonResult = newResult;
                 saveUserData();
                 
                 // Tampilkan hasil
                 renderCarbonResult(newResult);
                 
                 // Berikan poin untuk hitungan (hanya sekali jika value sebelumnya 0)
                 if (userData.carbonResult.value > 0) {
                      userData.points += 50; 
                      saveUserData();
                      alert("Jejak karbon berhasil dihitung! Anda mendapatkan +50 Poin (Simulasi).");
                 }
            });
        }


        // --- RUN INITIAL STATE ---
        renderLocations('all'); 
        updateHeaderUI(); 
        loadAvatar(); 
        renderUserReports(); 
        updateChallengeStatus(); 
        loadNextQuiz(); 
        renderCarbonResult(userData.carbonResult); // Tampilkan hasil karbon yang tersimpan
        
        // Pastikan hanya home yang aktif saat inisialisasi
        appPages.forEach(page => page.classList.add('hidden'));
        document.getElementById('home').classList.remove('hidden');
        document.getElementById('home').classList.add('active');
    }
});