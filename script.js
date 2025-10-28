document.addEventListener('DOMContentLoaded', () => {
    // ----------------------------------------------------
    // 要素の取得
    // ----------------------------------------------------
    const screens = document.querySelectorAll('.screen');
    const interactiveElements = document.querySelectorAll('[data-target-screen]');
    const sliderHandle = document.getElementById('slider-handle');
    const sliderTrack = document.getElementById('slider-track');
    const buzzerSound = document.getElementById('buzzer-sound'); // 👈 新しく追加したオーディオ要素
    const stopBuzzerButton = document.getElementById('stop-buzzer-button'); // 👈 停止ボタン

    let isDragging = false;
    let maxSlide = 0;

    // ----------------------------------------------------
    // 音声操作のロジック
    // ----------------------------------------------------
    function playBuzzer() {
        if (buzzerSound) {
            // ブラウザの自動再生ポリシーにより、ユーザー操作なしには再生できない場合があります
            buzzerSound.play().catch(error => {
                console.error("ブザーの再生に失敗しました:", error);
                alert("🔊 ブザーが鳴るはずですが、ブラウザの制限で自動再生できませんでした。");
            });
            stopBuzzerButton.disabled = false; // 停止ボタンを有効化
        }
    }

    function stopBuzzer() {
        if (buzzerSound) {
            buzzerSound.pause();
            buzzerSound.currentTime = 0; // 再生位置を最初に戻す
            stopBuzzerButton.disabled = true; // 停止ボタンを無効化
        }
    }

    // 停止ボタンにイベントリスナーを設定
    if (stopBuzzerButton) {
        stopBuzzerButton.addEventListener('click', () => {
            stopBuzzer();
            // 🚨 音を止めたらメイン画面に戻るのが自然な動作
            navigateTo('screen-main'); 
        });
    }

    // ----------------------------------------------------
    // 画面遷移のロジック
    // ----------------------------------------------------
    function navigateTo(targetId) {
        // 他の画面に遷移する際はブザーを停止する
        if (targetId !== 'screen-buzzer' || targetId === 'screen-main') {
            stopBuzzer();
        }

        screens.forEach(screen => {
            screen.classList.remove('active');
        });
        const targetScreen = document.getElementById(targetId);
        if (targetScreen) {
            targetScreen.classList.add('active');
            
            // 画面が切り替わった際にスライダーをリセット
            if (targetId === 'screen-buzzer') {
                resetSlider();
            }
        }
    }

    // data-target-screen属性を持つ要素にイベントリスナーを設定
    interactiveElements.forEach(element => {
        element.addEventListener('click', () => {
            const targetScreenId = element.getAttribute('data-target-screen');
            if (targetScreenId) {
                navigateTo(targetScreenId);
            }
        });
    });

    // ----------------------------------------------------
    // スライド操作の実装 (画面3)
    // ----------------------------------------------------
    function resetSlider() {
        sliderHandle.style.left = '0px';
        isDragging = false;
    }

    function calculateMaxSlide() {
        if (sliderTrack && sliderHandle) {
            maxSlide = sliderTrack.offsetWidth - sliderHandle.offsetWidth;
        }
    }
    calculateMaxSlide();
    window.addEventListener('resize', calculateMaxSlide);

    function startDrag(e) {
        if (!sliderTrack.closest('.screen').classList.contains('active')) return;
        isDragging = true;
        
        const clientX = e.clientX || (e.touches ? e.touches[0].clientX : 0);
        sliderHandle.startX = clientX - sliderHandle.offsetLeft;
        
        document.addEventListener('mousemove', drag);
        document.addEventListener('touchmove', drag, { passive: false });
        document.addEventListener('mouseup', stopDrag);
        document.addEventListener('touchend', stopDrag);
        
        sliderHandle.style.transition = 'none';
    }

    function drag(e) {
        if (!isDragging) return;
        e.preventDefault();

        const clientX = e.clientX || (e.touches ? e.touches[0].clientX : 0);
        let newLeft = clientX - sliderHandle.startX;
        
        newLeft = Math.max(0, Math.min(newLeft, maxSlide));
        
        sliderHandle.style.left = newLeft + 'px';
        
        // スライド完了判定
        if (newLeft >= maxSlide - 2) {
            // 🚨 ブザーを再生する！
            playBuzzer();
            
            // スライダーは元の位置に戻すが、画面遷移は行わない (停止ボタンで止めるため)
            stopDrag(); 
        }
    }

    function stopDrag() {
        if (!isDragging) return;
        isDragging = false;
        
        document.removeEventListener('mousemove', drag);
        document.removeEventListener('touchmove', drag);
        document.removeEventListener('mouseup', stopDrag);
        document.removeEventListener('touchend', stopDrag);
        
        // スライドが完了しなかった場合、元の位置に戻す
        sliderHandle.style.transition = 'left 0.2s ease-out';
        const currentLeft = parseInt(sliderHandle.style.left) || 0;
        if (currentLeft < maxSlide) {
            resetSlider();
        }
    }

    if (sliderHandle) {
        sliderHandle.addEventListener('mousedown', startDrag);
        sliderHandle.addEventListener('touchstart', startDrag, { passive: true });
    }
});