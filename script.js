document.addEventListener('DOMContentLoaded', function() {
    // Inisialisasi variabel dan elemen DOM
    let currentQueueNumber = 1;
    let totalCalled = 0;
    let callHistory = [];
    let volume = 0.8;
    
    // Elemen DOM
    const queueNumberInput = document.getElementById('queue-number');
    const operatorSelect = document.getElementById('operator-select');
    const callBtn = document.getElementById('call-btn');
    const resetBtn = document.getElementById('reset-btn');
    const decrementBtn = document.getElementById('decrement-btn');
    const incrementBtn = document.getElementById('increment-btn');
    const currentCallNumber = document.getElementById('current-call-number');
    const currentCallOperator = document.getElementById('current-call-operator');
    const nextCallNumber = document.getElementById('next-call-number');
    const lastCallTime = document.getElementById('last-call-time');
    const totalCalledElement = document.getElementById('total-called');
    const historyBody = document.getElementById('history-body');
    const operatorGrid = document.getElementById('operator-grid');
    const volumeSlider = document.getElementById('volume-slider');
    const volumeValue = document.getElementById('volume-value');
    const testVoiceBtn = document.getElementById('test-voice-btn');
    const callAudio = document.getElementById('call-audio');
    
    // Inisialisasi operator
    const operators = [
        { id: 1, name: "Operator 1", description: "Pendaftaran", active: false },
        { id: 2, name: "Operator 2", description: "Verifikasi Berkas", active: false },
        { id: 3, name: "Operator 3", description: "Wawancara", active: false },
        { id: 4, name: "Operator 4", description: "Tes Akademik", active: false },
        { id: 5, name: "Operator 5", description: "Tes Psikologi", active: false },
        { id: 6, name: "Operator 6", description: "Kesehatan", active: false },
        { id: 7, name: "Operator 7", description: "Administrasi", active: false },
        { id: 8, name: "Operator 8", description: "Informasi", active: false }
    ];
    
    // Fungsi untuk mengupdate waktu
    function updateDateTime() {
        const now = new Date();
        const dateOptions = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
        const timeOptions = { hour: '2-digit', minute: '2-digit', second: '2-digit' };
        
        document.getElementById('current-date').textContent = now.toLocaleDateString('id-ID', dateOptions);
        document.getElementById('current-time').textContent = now.toLocaleTimeString('id-ID', timeOptions);
    }
    
    // Update waktu setiap detik
    setInterval(updateDateTime, 1000);
    updateDateTime(); // Panggil pertama kali
    
    // Fungsi untuk menginisialisasi operator grid
    function initializeOperatorGrid() {
        operatorGrid.innerHTML = '';
        operators.forEach(operator => {
            const operatorCard = document.createElement('div');
            operatorCard.className = `operator-card ${operator.active ? 'active' : ''}`;
            operatorCard.innerHTML = `
                <h5>${operator.name}</h5>
                <p>${operator.description}</p>
                <div>
                    <span class="operator-status-indicator ${operator.active ? 'status-active' : 'status-inactive'}"></span>
                    <span>${operator.active ? 'Aktif' : 'Tidak Aktif'}</span>
                </div>
            `;
            operatorGrid.appendChild(operatorCard);
        });
    }
    
    // Fungsi untuk menghasilkan suara panggilan
    function generateCallAudio(queueNum, operatorName) {
        const text = `Nomor antrian ${queueNum}, silakan menuju ${operatorName}`;
        
        // Gunakan Web Speech API jika tersedia
        if ('speechSynthesis' in window) {
            const utterance = new SpeechSynthesisUtterance(text);
            utterance.lang = 'id-ID';
            utterance.rate = 1.0;
            utterance.pitch = 1.0;
            utterance.volume = volume;
            
            // Pilih suara wanita jika tersedia
            const voices = speechSynthesis.getVoices();
            const femaleVoice = voices.find(voice => 
                voice.lang.includes('id') && voice.name.toLowerCase().includes('female')
            ) || voices.find(voice => voice.lang.includes('id'));
            
            if (femaleVoice) {
                utterance.voice = femaleVoice;
            }
            
            // Bersihkan antrian suara sebelumnya dan ucapkan
            speechSynthesis.cancel();
            speechSynthesis.speak(utterance);
            
            // Juga putar suara backup jika ada
            playBackupAudio();
        } else {
            // Fallback ke audio backup jika Web Speech API tidak tersedia
            playBackupAudio();
        }
    }
    
    // Fungsi untuk memutar audio backup
    function playBackupAudio() {
        // Di implementasi nyata, Anda bisa menambahkan file audio backup
        // Untuk demo, kita akan menggunakan nada bip sederhana
        const audioContext = new (window.AudioContext || window.webkitAudioContext)();
        const oscillator = audioContext.createOscillator();
        const gainNode = audioContext.createGain();
        
        oscillator.connect(gainNode);
        gainNode.connect(audioContext.destination);
        
        oscillator.frequency.value = 800;
        oscillator.type = 'sine';
        
        gainNode.gain.value = volume;
        
        oscillator.start();
        
        // Hentikan setelah 0.5 detik
        setTimeout(() => {
            oscillator.stop();
        }, 500);
    }
    
    // Fungsi untuk memanggil antrian
    function callQueue() {
        const queueNum = parseInt(queueNumberInput.value);
        const operatorId = parseInt(operatorSelect.value);
        const operator = operators.find(op => op.id === operatorId);
        
        if (!operator) {
            alert('Operator tidak valid!');
            return;
        }
        
        // Update tampilan
        currentCallNumber.textContent = queueNum.toString().padStart(3, '0');
        currentCallOperator.textContent = `Silakan menuju ${operator.name} - ${operator.description}`;
        
        // Update operator aktif
        operators.forEach(op => op.active = false);
        operator.active = true;
        initializeOperatorGrid();
        
        // Update nomor berikutnya
        nextCallNumber.textContent = (queueNum + 1).toString().padStart(3, '0');
        
        // Update waktu panggilan terakhir
        const now = new Date();
        const timeString = now.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' });
        lastCallTime.textContent = timeString;
        
        // Update total dipanggil
        totalCalled++;
        totalCalledElement.textContent = totalCalled;
        
        // Tambahkan ke riwayat
        addToHistory(queueNum, operator, timeString);
        
        // Generate dan putar suara panggilan
        generateCallAudio(queueNum, operator.name);
        
        // Auto increment nomor antrian
        currentQueueNumber = queueNum + 1;
        queueNumberInput.value = currentQueueNumber;
    }
    
    // Fungsi untuk menambahkan ke riwayat
    function addToHistory(queueNum, operator, time) {
        const historyItem = {
            number: queueNum,
            operator: operator.name,
            description: operator.description,
            time: time
        };
        
        callHistory.unshift(historyItem); // Tambahkan di awal
        
        // Batasi riwayat menjadi 10 item terakhir
        if (callHistory.length > 10) {
            callHistory = callHistory.slice(0, 10);
        }
        
        // Update tabel riwayat
        updateHistoryTable();
    }
    
    // Fungsi untuk mengupdate tabel riwayat
    function updateHistoryTable() {
        historyBody.innerHTML = '';
        
        callHistory.forEach((item, index) => {
            const row = document.createElement('tr');
            row.innerHTML = `
                <td>${index + 1}</td>
                <td><strong>${item.number.toString().padStart(3, '0')}</strong></td>
                <td>${item.operator} - ${item.description}</td>
                <td>${item.time}</td>
            `;
            historyBody.appendChild(row);
        });
    }
    
    // Fungsi untuk mereset antrian
    function resetQueue() {
        if (confirm('Apakah Anda yakin ingin mereset antrian? Riwayat panggilan akan dihapus.')) {
            currentQueueNumber = 1;
            queueNumberInput.value = currentQueueNumber;
            totalCalled = 0;
            callHistory = [];
            
            currentCallNumber.textContent = '---';
            currentCallOperator.textContent = 'Menunggu panggilan...';
            nextCallNumber.textContent = '---';
            lastCallTime.textContent = '--:--';
            totalCalledElement.textContent = '0';
            
            operators.forEach(op => op.active = false);
            initializeOperatorGrid();
            updateHistoryTable();
            
            // Hentikan suara jika sedang diputar
            if ('speechSynthesis' in window) {
                speechSynthesis.cancel();
            }
            
            alert('Antrian berhasil direset!');
        }
    }
    
    // Fungsi untuk menguji suara
    function testVoice() {
        const testOperator = operators[0]; // Gunakan operator pertama untuk tes
        generateCallAudio(99, testOperator.name);
        
        // Tampilkan pesan di display
        const originalCallNumber = currentCallNumber.textContent;
        const originalCallOperator = currentCallOperator.textContent;
        
        currentCallNumber.textContent = '099';
        currentCallOperator.textContent = `Uji suara - ${testOperator.name}`;
        
        // Kembalikan setelah 3 detik
        setTimeout(() => {
            currentCallNumber.textContent = originalCallNumber;
            currentCallOperator.textContent = originalCallOperator;
        }, 3000);
    }
    
    // Event Listeners
    decrementBtn.addEventListener('click', () => {
        const currentValue = parseInt(queueNumberInput.value);
        if (currentValue > 1) {
            queueNumberInput.value = currentValue - 1;
        }
    });
    
    incrementBtn.addEventListener('click', () => {
        const currentValue = parseInt(queueNumberInput.value);
        queueNumberInput.value = currentValue + 1;
    });
    
    callBtn.addEventListener('click', callQueue);
    
    resetBtn.addEventListener('click', resetQueue);
    
    testVoiceBtn.addEventListener('click', testVoice);
    
    volumeSlider.addEventListener('input', () => {
        volume = volumeSlider.value / 100;
        volumeValue.textContent = `${volumeSlider.value}%`;
        
        // Update volume suara jika sedang diputar
        if ('speechSynthesis' in window) {
            speechSynthesis.cancel();
        }
    });
    
    // Event listener untuk tombol Enter pada input nomor antrian
    queueNumberInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            callQueue();
        }
    });
    
    // Inisialisasi awal
    initializeOperatorGrid();
    updateHistoryTable();
    nextCallNumber.textContent = currentQueueNumber.toString().padStart(3, '0');
    
    // Tambahkan informasi tentang penggunaan Web Speech API
    console.log("Sistem Antrian SPMB SMA Negeri 1 Magetan siap digunakan!");
    console.log("Web Speech API tersedia: " + ('speechSynthesis' in window));
    
    // Jika Web Speech API tersedia, tunggu voices dimuat
    if ('speechSynthesis' in window) {
        speechSynthesis.onvoiceschanged = () => {
            console.log("Voices loaded:", speechSynthesis.getVoices().length);
        };
    }
});