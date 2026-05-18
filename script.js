document.addEventListener('DOMContentLoaded', () => {
    // --- KHAI BÁO CÁC PHẦN TỬ ---
    const introScreen = document.getElementById('screen-intro');
    const mainScreen = document.getElementById('screen-main');
    const playerModal = document.getElementById('screen-player');
    
    const enterBtn = document.getElementById('enter-btn');
    const openPlayerBtn = document.getElementById('open-player-btn');
    const closePlayerBtn = document.getElementById('close-player-btn');
    
    const vinyl = document.getElementById('vinyl');
    const vinylCover = document.getElementById('vinyl-cover');
    const songTitleEl = document.getElementById('song-title');
    const songItems = document.querySelectorAll('.song-item');
    const playBtn = document.querySelector('.play-btn i');
    const audioPlayer = document.getElementById('audio-player');
    const progressFill = document.querySelector('.progress-fill');
    const timeInfoSpans = document.querySelectorAll('.time-info span');
    
    // Trạng thái phát nhạc
    let isPlaying = true; 

    // ==============================================
    // 1. LOGIC CHUYỂN TỪ INTRO SANG MAIN SCREEN
    // ==============================================
    enterBtn.addEventListener('click', () => {
        // Bật hiển thị màn hình chính ở dưới trước
        mainScreen.classList.add('active');
        
        // Kích hoạt hiệu ứng trượt lên cho introScreen
        introScreen.classList.add('slide-up');

        // Tự động phát nhạc ngay khi click vào trái tim
        if (audioPlayer) {
            audioPlayer.play().catch(err => console.log('Autoplay prevented:', err));
            isPlaying = true;
            playBtn.classList.remove('fa-play');
            playBtn.classList.add('fa-pause');
            vinyl.style.animationPlayState = 'running';
        }
        
        // Đợi 700ms (hoàn tất animation) rồi ẩn hoàn toàn introScreen
        setTimeout(() => {
            introScreen.classList.remove('active');
            introScreen.style.display = 'none';
        }, 700);
    });

    // ==============================================
    // 2. LOGIC ĐÓNG/MỞ MUSIC PLAYER
    // ==============================================
    // Click Avatar mở player
    openPlayerBtn.addEventListener('click', () => {
        playerModal.classList.add('open');
        if (isPlaying) {
            vinyl.style.animationPlayState = 'running';
            if (audioPlayer) audioPlayer.play().catch(err => console.log('Autoplay prevented:', err));
        }
    });

    // Click nút X đóng player
    closePlayerBtn.addEventListener('click', () => {
        playerModal.classList.remove('open');
    });

    // ==============================================
    // 3. LOGIC TRÌNH PHÁT NHẠC (ĐĨA THAN & PLAYLIST & AUDIO)
    // ==============================================
    
    // Nút Play / Pause
    document.querySelector('.play-btn').addEventListener('click', () => {
        isPlaying = !isPlaying;
        if (isPlaying) {
            playBtn.classList.remove('fa-play');
            playBtn.classList.add('fa-pause');
            vinyl.style.animationPlayState = 'running'; // Xoay đĩa
            if (audioPlayer) audioPlayer.play().catch(err => console.log(err));
        } else {
            playBtn.classList.remove('fa-pause');
            playBtn.classList.add('fa-play');
            vinyl.style.animationPlayState = 'paused'; // Dừng xoay
            if (audioPlayer) audioPlayer.pause();
        }
    });

    // Mặc định giao diện ban đầu là nút Pause (tượng trưng đang play)
    playBtn.classList.remove('fa-play');
    playBtn.classList.add('fa-pause');

    // Biến lưu vị trí bài hát hiện tại
    let currentSongIndex = 0;

    // Hàm xử lý phát bài hát theo vị trí (index)
    function playSong(index) {
        currentSongIndex = index;
        const item = songItems[index];

        // Xóa class 'active' ở tất cả bài hát
        songItems.forEach(s => s.classList.remove('active'));
        
        // Thêm class 'active' (viền vàng) cho bài hát vừa chọn
        item.classList.add('active');
        
        // Lấy thông tin Tên bài, Ảnh và file Audio
        const newTitle = item.getAttribute('data-title');
        const newSrc = item.getAttribute('data-src');
        const audioFile = item.getAttribute('data-audio');
        
        // Cập nhật lên UI Player
        songTitleEl.textContent = newTitle;
        vinylCover.src = newSrc;
        
        // Cập nhật audio player và phát nhạc
        if (audioPlayer && audioFile) {
            audioPlayer.src = audioFile;
            if (isPlaying) {
                audioPlayer.play().catch(err => console.log('Autoplay prevented:', err));
            }
        }

        // Đảm bảo bài mới được bật (Play)
        if (!isPlaying) {
            isPlaying = true;
            playBtn.classList.remove('fa-play');
            playBtn.classList.add('fa-pause');
            if (audioPlayer) audioPlayer.play().catch(err => console.log(err));
        }
        // Giữ đĩa than tiếp tục quay
        vinyl.style.animationPlayState = 'running';

        // Tự động cuộn danh sách phát đến bài hát đang chọn
        item.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }

    // Các sự kiện cập nhật tiến trình bài hát
    if (audioPlayer) {
        audioPlayer.addEventListener('timeupdate', () => {
            const currentTime = audioPlayer.currentTime;
            const duration = audioPlayer.duration;
            if (duration) {
                const progressPercent = (currentTime / duration) * 100;
                if (progressFill) progressFill.style.width = `${progressPercent}%`;

                // Format thời gian
                const formatTime = (time) => {
                    const mins = Math.floor(time / 60);
                    const secs = Math.floor(time % 60);
                    return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
                };

                if (timeInfoSpans[0]) timeInfoSpans[0].textContent = formatTime(currentTime);
                if (timeInfoSpans[1]) timeInfoSpans[1].textContent = formatTime(duration);
            }
        });

        // Tự động chuyển bài khi hết bài
        audioPlayer.addEventListener('ended', () => {
            document.getElementById('next-song-btn').click();
        });

        // Click vào thanh tiến trình để tua nhạc
        const progressContainer = document.querySelector('.progress-container');
        if (progressContainer) {
            progressContainer.addEventListener('click', (e) => {
                const width = progressContainer.clientWidth;
                const clickX = e.offsetX;
                const duration = audioPlayer.duration;
                if (duration) {
                    audioPlayer.currentTime = (clickX / width) * duration;
                }
            });
        }
    }

    // Click vào một bài hát trong Playlist
    songItems.forEach((item, index) => {
        item.addEventListener('click', () => {
            playSong(index);
        });
    });

    // Sự kiện click nút Next bài hát
    document.getElementById('next-song-btn').addEventListener('click', () => {
        let nextIndex = currentSongIndex + 1;
        if (nextIndex >= songItems.length) {
            nextIndex = 0; // Quay vòng về bài đầu tiên
        }
        playSong(nextIndex);
    });

    // Sự kiện click nút Prev bài hát
    document.getElementById('prev-song-btn').addEventListener('click', () => {
        let prevIndex = currentSongIndex - 1;
        if (prevIndex < 0) {
            prevIndex = songItems.length - 1; // Quay vòng đến bài cuối cùng
        }
        playSong(prevIndex);
    });
    // ==============================================
    // 4. LOGIC MÀN HÌNH CHI TIẾT ẢNH (IMAGE MODAL)
    // ==============================================
    const imageDetailModal = document.getElementById('screen-image-detail');
    const closeDetailBtn = document.getElementById('close-detail-btn');
    const detailMainImg = document.getElementById('detail-main-img');
    const detailCaptionText = document.getElementById('detail-caption-text');
    const detailPagination = document.getElementById('detail-pagination');
    const gridImages = document.querySelectorAll('.grid-item img');

    // Danh sách các caption ngẫu nhiên hoặc cố định
    const captions = [
        "Amazing view 🌊", "Miss this vibe", "Love this! ✨", 
        "So pretty ❤️", "Good times 🥂", "Chill vibes 🍃", 
        "Hôm nay thật vui!", "My favorite pic 📸"
    ];
    
    let currentImageIndex = 0;

    // 4.1. Khởi tạo các chấm pagination dựa trên số lượng ảnh trên grid
    gridImages.forEach((img, index) => {
        const dot = document.createElement('div');
        dot.classList.add('dot');
        dot.dataset.index = index;
        
        // Sự kiện click vào chấm để chuyển ảnh
        dot.addEventListener('click', () => {
            showImageDetail(index);
        });
        
        detailPagination.appendChild(dot);
    });

    // Lấy tất cả các chấm vừa tạo
    const allDots = document.querySelectorAll('.detail-pagination .dot');

    // Hàm hiển thị ảnh chi tiết theo index
    function showImageDetail(index) {
        currentImageIndex = index;
        
        // Cập nhật ảnh chính trong modal
        detailMainImg.src = gridImages[index].src;
        
        // Cập nhật caption (chọn ngẫu nhiên 1 câu tương ứng với vị trí ảnh)
        const captionIndex = index % captions.length;
        detailCaptionText.textContent = captions[captionIndex];

        // Reset toàn bộ chấm pagination (xóa active, preview-next và background-image)
        allDots.forEach(dot => {
            dot.classList.remove('active', 'preview-next');
            dot.style.backgroundImage = 'none';
        });

        // Đặt active cho chấm hiện tại
        if (allDots[index]) {
            allDots[index].classList.add('active');
        }

        // TÍNH NĂNG 2: THUMBNAIL PREVIEW (Xem trước ảnh tiếp theo trên dải chấm và ở hình tròn góc dưới bên phải)
        // Xác định index của ảnh kế tiếp trong danh sách
        const nextIndex = (index + 1) % gridImages.length;
        if (allDots[nextIndex] && gridImages[nextIndex]) {
            allDots[nextIndex].classList.add('preview-next');
            allDots[nextIndex].style.backgroundImage = `url("${gridImages[nextIndex].src}")`;
        }

        // Cập nhật hình tròn góc dưới bên phải luôn hiển thị hình kế tiếp
        const nextPreviewAvatar = document.getElementById('next-preview-avatar');
        if (nextPreviewAvatar && gridImages[nextIndex]) {
            nextPreviewAvatar.src = gridImages[nextIndex].src;
        }
    }

    // 4.2. Mở modal khi người dùng click vào ảnh trong feed
    gridImages.forEach((img, index) => {
        img.addEventListener('click', () => {
            showImageDetail(index); // Đưa dữ liệu ảnh vào
            imageDetailModal.classList.add('open'); // Mở lớp phủ
        });
    });

    // 4.3. Đóng modal
    closeDetailBtn.addEventListener('click', () => {
        imageDetailModal.classList.remove('open');
        stopAutoPlay(); // Dừng tự động chuyển ảnh khi đóng
        detailToggle.checked = false; // Reset trạng thái công tắc
    });

    // 4.4. Tính năng lướạc ảnh bằng cách click vào hình ảnh lớn
    detailMainImg.addEventListener('click', () => {
        let nextIndex = currentImageIndex + 1;
        // Nếu đã đến ảnh cuối cùng, quay vòng lại ảnh đầu tiên
        if (nextIndex >= gridImages.length) {
            nextIndex = 0; 
        }
        showImageDetail(nextIndex);
    });

    // 4.5. Logic tự động chuyển ảnh (Auto-play Slider) khi bật công tắc
    const detailToggle = document.getElementById('detail-toggle');
    let autoPlayInterval = null;

    function startAutoPlay() {
        if (!autoPlayInterval) {
            autoPlayInterval = setInterval(() => {
                let nextIndex = currentImageIndex + 1;
                if (nextIndex >= gridImages.length) {
                    nextIndex = 0; 
                }
                showImageDetail(nextIndex);
            }, 2000); // 2 giây tự chuyển 1 ảnh
        }
    }

    function stopAutoPlay() {
        if (autoPlayInterval) {
            clearInterval(autoPlayInterval);
            autoPlayInterval = null;
        }
    }

    // Lắng nghe sự kiện gạt công tắc
    detailToggle.addEventListener('change', (e) => {
        if (e.target.checked) {
            startAutoPlay();
        } else {
            stopAutoPlay();
        }
    });

    // 4.6. TÍNH NĂNG 3: THÔNG BÁO TẢI VỀ GIẢ (Mock Download Notification)
    const downloadBtn = document.getElementById('download-btn');
    const mockDownloadToast = document.getElementById('mock-download-toast');
    let downloadToastTimer = null;

    if (downloadBtn && mockDownloadToast) {
        downloadBtn.addEventListener('click', () => {
            // Xóa các class cũ và timer cũ nếu có
            if (downloadToastTimer) clearTimeout(downloadToastTimer);
            mockDownloadToast.classList.remove('hide');
            mockDownloadToast.classList.add('show');

            // Đặt timer 2 giây để mờ đi
            downloadToastTimer = setTimeout(() => {
                mockDownloadToast.classList.remove('show');
                mockDownloadToast.classList.add('hide');
            }, 2000);
        });
    }

    // 4.7. TÍNH NĂNG 1: HIỆU ỨNG NHẤN GIỮ MÁY BAY GIẤY (Long Press Emoji Shower)
    const sendPlaneBtn = document.getElementById('send-plane-btn');
    const emojiShowerContainer = document.getElementById('emoji-shower-container');
    let longPressTimer = null;
    let showerInterval = null;
    let isShowering = false;

    // Danh sách các icon/emoji rơi ngẫu nhiên
    const showerEmojisList = ['❤️', '😂', '👍', '🔥', '😍', '🎉', '✨', '💖', '🌟'];

    function startEmojiShower() {
        if (isShowering) return;
        isShowering = true;
        if (sendPlaneBtn) sendPlaneBtn.classList.add('active-showering');

        // Tạo liên tục các emoji mỗi 80ms
        showerInterval = setInterval(() => {
            if (!emojiShowerContainer) return;
            
            const emojiEl = document.createElement('div');
            emojiEl.classList.add('shower-emoji');
            emojiEl.textContent = showerEmojisList[Math.floor(Math.random() * showerEmojisList.length)];
            
            // Tạo các tham số quỹ đạo bay ngẫu nhiên (CSS variables)
            const moveXPeak = -(Math.random() * 220 + 50); // Bay sang trái (về phía giữa ảnh)
            const moveYPeak = -(Math.random() * 300 + 150); // Bay lên cao
            const moveXEnd = moveXPeak + (Math.random() * 160 - 80); // Rơi xuống quanh vị trí peak
            const moveYEnd = moveYPeak + Math.random() * 450 + 100; // Rơi xuống thấp
            const rotatePeak = Math.random() * 360 - 180;
            const rotateEnd = Math.random() * 720 - 360;

            emojiEl.style.setProperty('--move-x-peak', `${moveXPeak}px`);
            emojiEl.style.setProperty('--move-y-peak', `${moveYPeak}px`);
            emojiEl.style.setProperty('--move-x-end', `${moveXEnd}px`);
            emojiEl.style.setProperty('--move-y-end', `${moveYEnd}px`);
            emojiEl.style.setProperty('--rotate-peak', `${rotatePeak}deg`);
            emojiEl.style.setProperty('--rotate-end', `${rotateEnd}deg`);

            emojiShowerContainer.appendChild(emojiEl);

            // Tự động xóa phần tử DOM sau khi animation kết thúc (2.5s)
            setTimeout(() => {
                if (emojiEl.parentNode === emojiShowerContainer) {
                    emojiShowerContainer.removeChild(emojiEl);
                }
            }, 2500);

        }, 80);
    }

    function stopEmojiShower() {
        if (longPressTimer) {
            clearTimeout(longPressTimer);
            longPressTimer = null;
        }
        if (showerInterval) {
            clearInterval(showerInterval);
            showerInterval = null;
        }
        isShowering = false;
        if (sendPlaneBtn) sendPlaneBtn.classList.remove('active-showering');
    }

    if (sendPlaneBtn) {
        // Sự kiện mousedown / touchstart để bắt đầu tính giờ nhấn giữ (ví dụ 300ms)
        sendPlaneBtn.addEventListener('mousedown', (e) => {
            longPressTimer = setTimeout(() => {
                startEmojiShower();
            }, 300);
        });

        sendPlaneBtn.addEventListener('touchstart', (e) => {
            longPressTimer = setTimeout(() => {
                startEmojiShower();
            }, 300);
        });

        // Sự kiện thả chuột / rời chuột / touchend để dừng hiệu ứng
        window.addEventListener('mouseup', stopEmojiShower);
        sendPlaneBtn.addEventListener('mouseleave', stopEmojiShower);
        sendPlaneBtn.addEventListener('touchend', stopEmojiShower);
    }

    // ==============================================
    // 5. LOGIC MÀN HÌNH LỊCH KỶ NIỆM (CALENDAR MODAL)
    // ==============================================
    const calendarBtn = document.querySelector('.bottom-nav .nav-icon:first-child');
    const calendarModal = document.getElementById('screen-calendar');
    const closeCalendarBtn = document.getElementById('close-calendar-btn');
    const pastDayCells = document.querySelectorAll('.day-cell.past-day');

    // Lưu lại số ngày ban đầu vào thuộc tính data-day cho tất cả các ô past-day
    pastDayCells.forEach(cell => {
        cell.setAttribute('data-day', cell.textContent.trim());
    });

    // Danh sách các icon đa dạng để gắn ngẫu nhiên cho từng ảnh
    const memoryIcons = [
        'fa-solid fa-star',
        'fa-solid fa-heart',
        'fa-solid fa-video',
        'fa-solid fa-circle-play',
        'fa-solid fa-wand-magic-sparkles',
        'fa-solid fa-camera',
        'fa-solid fa-bolt',
        'fa-solid fa-fire',
        'fa-solid fa-gem',
        'fa-solid fa-music',
        'fa-solid fa-clapperboard',
        'fa-solid fa-face-smile-wink'
    ];

    // Hàm tạo ngẫu nhiên ảnh và icon cho các ngày trong quá khứ (trước 18/05)
    function randomizeCalendarMemories() {
        pastDayCells.forEach(cell => {
            const dayNumber = cell.getAttribute('data-day');
            // Tỷ lệ ~35% có ảnh để lịch trông tự nhiên, cân đối và thoáng
            if (Math.random() < 0.35) {
                const randomImgIndex = Math.floor(Math.random() * 20) + 1; // Từ 1 đến 20
                const randomIcon = memoryIcons[Math.floor(Math.random() * memoryIcons.length)];
                
                cell.classList.add('has-photo');
                cell.innerHTML = `
                    <img src="img/1 (${randomImgIndex}).jpg" alt="Memory">
                    <div class="memory-badge"><i class="${randomIcon}"></i></div>
                `;
            } else {
                // Giữ nguyên ngày thường
                cell.classList.remove('has-photo');
                cell.innerHTML = dayNumber;
            }
        });
    }

    // Khởi tạo ngẫu nhiên lần đầu khi tải trang
    randomizeCalendarMemories();

    calendarBtn.addEventListener('click', () => {
        // Tạo sự mới mẻ và bất ngờ mỗi lần mở lịch
        randomizeCalendarMemories();
        calendarModal.classList.add('open');
    });

    closeCalendarBtn.addEventListener('click', () => {
        calendarModal.classList.remove('open');
    });

    // ==============================================
    // 6. LOGIC MÀN HÌNH TIN NHẮN / LỜI CHÚC (MESSAGES MODAL)
    // ==============================================
    const messagesBtn = document.querySelector('.messages-btn');
    const messagesModal = document.getElementById('screen-messages');
    const closeMessagesBtn = document.getElementById('close-messages-btn');
    
    const messagesListView = document.getElementById('messages-list-view');
    const messagesDetailView = document.getElementById('messages-detail-view');
    const openChatDetailBtn = document.getElementById('open-chat-detail-btn');
    const backToListBtn = document.getElementById('back-to-list-btn');
    const chatBubbles = document.querySelectorAll('.chat-bubble');

    // Mở Messages Modal (từ phải trượt sang)
    messagesBtn.addEventListener('click', () => {
        messagesModal.classList.add('open');
        // Reset về màn hình danh sách chat
        messagesListView.classList.remove('hidden');
        messagesDetailView.classList.remove('active');
        // Reset trạng thái bong bóng chat
        chatBubbles.forEach(bubble => bubble.classList.remove('show'));
    });

    // Đóng Messages Modal
    closeMessagesBtn.addEventListener('click', () => {
        messagesModal.classList.remove('open');
    });

    // Chuyển từ List View sang Detail View kèm hiệu ứng đánh máy (Typewriter Effect) trực tiếp trên từng dòng
    let isChatActive = false;

    openChatDetailBtn.addEventListener('click', async () => {
        messagesListView.classList.add('hidden');
        messagesDetailView.classList.add('active');
        isChatActive = true;

        const chatBubbles = document.querySelectorAll('#chat-bubbles-container .chat-bubble');
        const container = document.getElementById('chat-bubbles-container');

        // Reset toàn bộ tin nhắn về rỗng và ẩn đi ban đầu
        chatBubbles.forEach(bubble => {
            bubble.textContent = '';
            bubble.classList.remove('show');
        });

        // Vòng lặp hiển thị tuần tự từng bong bóng và đánh máy từng chữ bên trong
        for (let i = 0; i < chatBubbles.length; i++) {
            if (!isChatActive) break; // Dừng ngay nếu người dùng thoát ra ngoài

            const bubble = chatBubbles[i];
            bubble.classList.add('show');
            container.scrollTop = container.scrollHeight;

            const fullText = bubble.getAttribute('data-text') || '';
            
            // Đánh máy từng ký tự
            for (let j = 0; j < fullText.length; j++) {
                if (!isChatActive) break;
                bubble.textContent += fullText[j];
                container.scrollTop = container.scrollHeight;
                // Tốc độ gõ siêu mượt (30ms mỗi ký tự)
                await new Promise(resolve => setTimeout(resolve, 30));
            }

            // Nghỉ một nhịp ngắn (400ms) sau khi gõ xong một dòng trước khi hiện dòng tiếp theo
            if (isChatActive && i < chatBubbles.length - 1) {
                await new Promise(resolve => setTimeout(resolve, 400));
            }
        }
    });

    // Quay lại List View
    backToListBtn.addEventListener('click', () => {
        isChatActive = false; // Dừng tiến trình đánh máy ngay lập tức
        messagesListView.classList.remove('hidden');
        messagesDetailView.classList.remove('active');
    });

    // ==============================================
    // 7. LOGIC MÀN HÌNH BÁNH SINH NHẬT 3D (CAKE MODAL)
    // ==============================================
    const captureBtn = document.querySelector('.capture-btn');
    const cakeModal = document.getElementById('screen-cake-modal');
    const closeCakeBtn = document.getElementById('close-cake-btn');
    const cake3dWrapper = document.getElementById('cake-3d-wrapper');
    const cakeCanvas = document.getElementById('cake-particles-canvas');
    const cakeCtx = cakeCanvas.getContext('2d');

    let cakeOpen = false;
    let rotX = -15;
    let rotY = 0;
    let isDragging = false;
    let startX = 0;
    let startY = 0;

    // Resize canvas
    function resizeCakeCanvas() {
        if (!cakeCanvas) return;
        cakeCanvas.width = window.innerWidth;
        cakeCanvas.height = window.innerHeight;
    }
    window.addEventListener('resize', resizeCakeCanvas);
    resizeCakeCanvas();

    // Hệ thống hạt tuyết/sao bay và pháo hoa (Particles & Fireworks)
    let particles = [];
    let fireworks = [];

    function initCakeParticles() {
        particles = [];
        for (let i = 0; i < 70; i++) {
            particles.push({
                x: Math.random() * cakeCanvas.width,
                y: Math.random() * cakeCanvas.height,
                radius: Math.random() * 2 + 1,
                vx: (Math.random() - 0.5) * 0.5,
                vy: Math.random() * 1 + 0.5,
                alpha: Math.random() * 0.5 + 0.5
            });
        }
    }

    // Hàm tạo pháo hoa nổ sặc sỡ và hoành tráng
    function createFirework(x, y) {
        const count = 70; // Tăng gấp đôi số lượng hạt pháo hoa
        // Bảng màu neon rực rỡ và vô cùng sặc sỡ
        const colors = [
            '#FFD700', '#FFB800', '#FF5722', '#00BCD4', '#E91E63', 
            '#FFFFFF', '#00FF66', '#FF00FF', '#7B1FA2', '#3F51B5', 
            '#FFEB3B', '#00E676', '#FF1744'
        ];
        for (let i = 0; i < count; i++) {
            const angle = (Math.PI * 2 / count) * i;
            const speed = Math.random() * 5 + 2; // Tốc độ bay mạnh mẽ hơn
            fireworks.push({
                x: x,
                y: y,
                vx: Math.cos(angle) * speed,
                vy: Math.sin(angle) * speed,
                radius: Math.random() * 2.5 + 1.5,
                color: colors[Math.floor(Math.random() * colors.length)],
                alpha: 1,
                decay: Math.random() * 0.018 + 0.012 // Lâu tàn hơn
            });
        }
    }

    // Vòng lặp Animation Canvas và tự động xoay bánh
    function animateCakeScene() {
        if (!cakeOpen) return;
        
        // Tạo hiệu ứng đuôi sáng mờ ảo (trailing tail effect) thay vì xóa trắng toàn bộ
        cakeCtx.fillStyle = 'rgba(17, 24, 39, 0.25)';
        cakeCtx.fillRect(0, 0, cakeCanvas.width, cakeCanvas.height);

        // Cập nhật và vẽ các hạt tuyết/sao
        particles.forEach(p => {
            p.x += p.vx;
            p.y += p.vy;
            if (p.y > cakeCanvas.height) p.y = 0;
            if (p.x > cakeCanvas.width) p.x = 0;
            if (p.x < 0) p.x = cakeCanvas.width;

            cakeCtx.beginPath();
            cakeCtx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
            cakeCtx.fillStyle = `rgba(255, 255, 255, ${p.alpha})`;
            cakeCtx.fill();
        });

        // Cập nhật và vẽ pháo hoa
        for (let i = fireworks.length - 1; i >= 0; i--) {
            const f = fireworks[i];
            f.x += f.vx;
            f.y += f.vy;
            f.vy += 0.04; // Trọng lực nhẹ giúp chùm pháo hoa rũ xuống tự nhiên
            f.alpha -= f.decay;

            if (f.alpha <= 0) {
                fireworks.splice(i, 1);
                continue;
            }

            cakeCtx.beginPath();
            cakeCtx.arc(f.x, f.y, f.radius, 0, Math.PI * 2);
            cakeCtx.fillStyle = f.color;
            cakeCtx.globalAlpha = f.alpha;
            cakeCtx.fill();
            cakeCtx.globalAlpha = 1;
        }

        // Thi thoảng tự động bắn pháo hoa với tần suất cao hơn chút
        if (Math.random() < 0.035) {
            createFirework(Math.random() * cakeCanvas.width, Math.random() * cakeCanvas.height * 0.6);
        }

        // Tự động xoay bánh 3D nhẹ nhàng khi không tương tác kéo
        if (!isDragging) {
            rotY += 0.3;
            updateCakeTransform();
        }

        requestAnimationFrame(animateCakeScene);
    }

    function updateCakeTransform() {
        if (!cake3dWrapper) return;
        cake3dWrapper.style.transform = `rotateX(${rotX}deg) rotateY(${rotY}deg)`;
    }

    // Mở Modal Bánh Sinh Nhật
    captureBtn.addEventListener('click', () => {
        cakeOpen = true;
        cakeModal.classList.add('open');
        resizeCakeCanvas();
        initCakeParticles();
        animateCakeScene();
        // Bắn ngay 4 chùm pháo hoa tưng bừng khắp các góc màn hình
        createFirework(window.innerWidth * 0.2, window.innerHeight * 0.3);
        createFirework(window.innerWidth * 0.5, window.innerHeight * 0.2);
        createFirework(window.innerWidth * 0.8, window.innerHeight * 0.35);
        createFirework(window.innerWidth * 0.35, window.innerHeight * 0.5);
    });

    // Đóng Modal Bánh Sinh Nhật
    closeCakeBtn.addEventListener('click', () => {
        cakeOpen = false;
        cakeModal.classList.remove('open');
    });

    // Sự kiện tương tác xoay bánh (Mouse & Touch)
    const cakeSceneContainer = document.getElementById('cake-scene-container');

    // Desktop Mouse
    cakeSceneContainer.addEventListener('mousedown', (e) => {
        isDragging = true;
        startX = e.clientX;
        startY = e.clientY;
    });
    window.addEventListener('mousemove', (e) => {
        if (!isDragging) return;
        const deltaX = e.clientX - startX;
        const deltaY = e.clientY - startY;
        rotY += deltaX * 0.5;
        rotX -= deltaY * 0.2; // Giới hạn xoay trục X để tránh lật ngược bánh
        if (rotX > 40) rotX = 40;
        if (rotX < -40) rotX = -40;

        startX = e.clientX;
        startY = e.clientY;
        updateCakeTransform();
    });
    window.addEventListener('mouseup', () => {
        isDragging = false;
    });

    // Mobile Touch
    cakeSceneContainer.addEventListener('touchstart', (e) => {
        isDragging = true;
        startX = e.touches[0].clientX;
        startY = e.touches[0].clientY;
    });
    window.addEventListener('touchmove', (e) => {
        if (!isDragging) return;
        const deltaX = e.touches[0].clientX - startX;
        const deltaY = e.touches[0].clientY - startY;
        rotY += deltaX * 0.5;
        rotX -= deltaY * 0.2;
        if (rotX > 40) rotX = 40;
        if (rotX < -40) rotX = -40;

        startX = e.touches[0].clientX;
        startY = e.touches[0].clientY;
        updateCakeTransform();
    });
    window.addEventListener('touchend', () => {
        isDragging = false;
    });
});
